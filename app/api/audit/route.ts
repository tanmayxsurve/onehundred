import { NextRequest, NextResponse } from 'next/server';
import { getRequestContext } from '@cloudflare/next-on-pages';
import { getSpaceAuditHistory, getPaymentAuditLog, getAuditByDateRange } from '@/lib/audit';
import { rateLimit, getRateLimitKey } from '@/lib/rate-limit';

export const runtime = 'edge';

/**
 * Redact PII from audit log entries
 */
function redactPII(entries: any[]): any[] {
  return entries.map(entry => {
    const redacted = { ...entry };

    // Redact old_values and new_values to remove PII
    if (redacted.old_values) {
      const oldValues = typeof redacted.old_values === 'string'
        ? JSON.parse(redacted.old_values)
        : redacted.old_values;

      if (oldValues.owner_email) oldValues.owner_email = '[REDACTED]';
      if (oldValues.dodo_payment_id) oldValues.dodo_payment_id = '[REDACTED]';

      redacted.old_values = oldValues;
    }

    if (redacted.new_values) {
      const newValues = typeof redacted.new_values === 'string'
        ? JSON.parse(redacted.new_values)
        : redacted.new_values;

      if (newValues.owner_email) newValues.owner_email = '[REDACTED]';
      if (newValues.dodo_payment_id) newValues.dodo_payment_id = '[REDACTED]';

      redacted.new_values = newValues;
    }

    // Redact IP addresses
    if (redacted.ip_address) {
      redacted.ip_address = '[REDACTED]';
    }

    return redacted;
  });
}

/**
 * API endpoint to retrieve audit logs
 * Requires admin authentication via API key
 * Query parameters:
 * - space_id: Get audit history for a specific space
 * - type: 'payment' to get payment audit log, 'range' for date range
 * - start_date: Start date for range queries (ISO format)
 * - end_date: End date for range queries (ISO format)
 * - limit: Max number of records (default 50, max 500)
 */
export async function GET(request: NextRequest) {
  try {
    // Rate limiting: 30 requests per minute
    const key = getRateLimitKey(request);
    const limit = rateLimit(key, { maxRequests: 30, windowMs: 60000 });

    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      );
    }

    // Authentication: Require API key for audit access
    const apiKey = request.headers.get('x-api-key') || request.headers.get('authorization')?.replace('Bearer ', '');
    const expectedKey = process.env.AUDIT_API_KEY;

    if (!expectedKey) {
      return NextResponse.json(
        { error: 'Audit API key not configured' },
        { status: 500 }
      );
    }

    if (!apiKey || apiKey !== expectedKey) {
      return NextResponse.json(
        { error: 'Unauthorized: Valid API key required' },
        { status: 401 }
      );
    }
    const { searchParams } = new URL(request.url);
    const spaceId = searchParams.get('space_id');
    const type = searchParams.get('type');
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    const queryLimit = Math.min(parseInt(searchParams.get('limit') || '50'), 500);

    // Get D1 database binding
    const { env } = getRequestContext();
    const db = env.DB as D1Database;

    if (!db) {
      return NextResponse.json(
        { error: 'Database not configured' },
        { status: 500 }
      );
    }

    // Get audit history for specific space
    if (spaceId) {
      const history = await getSpaceAuditHistory(db, parseInt(spaceId), queryLimit);
      const redactedHistory = redactPII(history);
      return NextResponse.json(
        { data: redactedHistory, spaceId: parseInt(spaceId) },
        {
          headers: {
            'Cache-Control': 'no-store, must-revalidate',
          },
        }
      );
    }

    // Get payment audit log
    if (type === 'payment') {
      const paymentLog = await getPaymentAuditLog(db, queryLimit);
      const redactedLog = redactPII(paymentLog);
      return NextResponse.json(
        { data: redactedLog, type: 'payment' },
        {
          headers: {
            'Cache-Control': 'no-store, must-revalidate',
          },
        }
      );
    }

    // Get audit log for date range
    if (type === 'range' && startDate && endDate) {
      const rangeLog = await getAuditByDateRange(db, startDate, endDate);
      const redactedLog = redactPII(rangeLog);
      return NextResponse.json(
        {
          data: redactedLog,
          type: 'range',
          startDate,
          endDate,
        },
        {
          headers: {
            'Cache-Control': 'no-store, must-revalidate',
          },
        }
      );
    }

    return NextResponse.json(
      {
        error: 'Invalid query parameters. Use space_id, type=payment, or type=range with start_date and end_date',
      },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Audit request failed' },
      { status: 500 }
    );
  }
}
