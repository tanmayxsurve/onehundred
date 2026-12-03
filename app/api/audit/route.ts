import { NextRequest, NextResponse } from 'next/server';
import { getRequestContext } from '@cloudflare/next-on-pages';
import { getSpaceAuditHistory, getPaymentAuditLog, getAuditByDateRange } from '@/lib/audit';

export const runtime = 'edge';

/**
 * API endpoint to retrieve audit logs
 * Query parameters:
 * - space_id: Get audit history for a specific space
 * - type: 'payment' to get payment audit log, 'range' for date range
 * - start_date: Start date for range queries (ISO format)
 * - end_date: End date for range queries (ISO format)
 * - limit: Max number of records (default 50, max 500)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const spaceId = searchParams.get('space_id');
    const type = searchParams.get('type');
    const startDate = searchParams.get('start_date');
    const endDate = searchParams.get('end_date');
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 500);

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
      const history = await getSpaceAuditHistory(db, parseInt(spaceId), limit);
      return NextResponse.json(
        { data: history, spaceId: parseInt(spaceId) },
        {
          headers: {
            'Cache-Control': 'no-store, must-revalidate',
          },
        }
      );
    }

    // Get payment audit log
    if (type === 'payment') {
      const paymentLog = await getPaymentAuditLog(db, limit);
      return NextResponse.json(
        { data: paymentLog, type: 'payment' },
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
      return NextResponse.json(
        {
          data: rangeLog,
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
    console.error('[Audit API] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
