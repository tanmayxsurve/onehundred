import { NextRequest, NextResponse } from 'next/server';
import { getRequestContext } from '@cloudflare/next-on-pages';
import { rateLimit, getRateLimitKey } from '@/lib/rate-limit';
import { sanitizeString, sanitizeURL } from '@/lib/security';

export const runtime = 'edge';

/**
 * Internal API to update space status in D1 database
 * Called by webhook handlers
 */
export async function POST(req: NextRequest) {
  try {
    // Rate limiting: 100 requests per minute per IP for internal operations
    const key = getRateLimitKey(req);
    const limit = rateLimit(key, { maxRequests: 100, windowMs: 60000 });

    if (!limit.allowed) {
      return NextResponse.json(
        { success: false, error: 'Rate limit exceeded' },
        { status: 429 }
      );
    }

    // Validate internal API authentication with timestamp check to prevent replay attacks
    const internalSecret = req.headers.get('X-Internal-Secret');
    const requestTimestamp = req.headers.get('X-Request-Timestamp');
    const expectedSecret = process.env.DODO_WEBHOOK_SECRET;

    if (!internalSecret || internalSecret !== expectedSecret) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Verify request timestamp is within last 5 minutes to prevent replay attacks
    if (requestTimestamp) {
      const timestamp = parseInt(requestTimestamp, 10);
      const now = Date.now();
      const maxAge = 5 * 60 * 1000; // 5 minutes

      if (isNaN(timestamp) || Math.abs(now - timestamp) > maxAge) {
        return NextResponse.json(
          { success: false, error: 'Request expired' },
          { status: 401 }
        );
      }
    }

    const body = await req.json();
    const {
      spaceId,
      paymentId,
      status,
      owner_name,
      owner_link,
      owner_description,
      owner_icon,
      dodo_payment_id,
      dodo_session_id,
      owner_email
    } = body;

    // Validate spaceId if provided
    if (spaceId !== undefined) {
      const parsedSpaceId = parseInt(spaceId, 10);
      if (!Number.isInteger(parsedSpaceId) || parsedSpaceId < 1 || parsedSpaceId > 100) {
        return NextResponse.json(
          { success: false, error: 'Invalid space ID' },
          { status: 400 }
        );
      }
    }

    // Validate input lengths to prevent large payloads
    const maxLengths = {
      owner_name: 100,
      owner_link: 2048,
      owner_description: 500,
      owner_icon: 2048,
      dodo_payment_id: 100,
    };

    if (owner_name && owner_name.length > maxLengths.owner_name) {
      return NextResponse.json(
        { success: false, error: 'Owner name too long' },
        { status: 400 }
      );
    }

    if (owner_link && owner_link.length > maxLengths.owner_link) {
      return NextResponse.json(
        { success: false, error: 'Owner link too long' },
        { status: 400 }
      );
    }

    if (owner_description && owner_description.length > maxLengths.owner_description) {
      return NextResponse.json(
        { success: false, error: 'Owner description too long' },
        { status: 400 }
      );
    }

    if (dodo_payment_id && dodo_payment_id.length > maxLengths.dodo_payment_id) {
      return NextResponse.json(
        { success: false, error: 'Invalid payment ID' },
        { status: 400 }
      );
    }

    // Sanitize inputs
    const sanitizedName = owner_name ? sanitizeString(owner_name, maxLengths.owner_name) : null;
    const sanitizedLink = owner_link ? sanitizeURL(owner_link) : null;
    const sanitizedDescription = owner_description ? sanitizeString(owner_description, maxLengths.owner_description) : null;
    const sanitizedIcon = owner_icon ? sanitizeURL(owner_icon) : null;

    // Get D1 database binding
    const { env } = getRequestContext();
    const db = env.DB as D1Database;

    if (!db) {
      return NextResponse.json(
        { success: false, error: 'Database not configured' },
        { status: 500 }
      );
    }

    // Handle space update by ID or by payment ID (for refunds)
    if (spaceId) {
      // Get old values for audit log
      const oldSpace = await db.prepare(`
        SELECT * FROM spaces WHERE id = ?
      `).bind(parseInt(spaceId)).first();

      // Update by space ID (for new claims)
      const result = await db.prepare(`
        UPDATE spaces
        SET status = ?,
            owner_name = ?,
            owner_link = ?,
            owner_description = ?,
            owner_icon = ?,
            claimed_at = datetime('now'),
            updated_at = datetime('now'),
            dodo_payment_id = ?,
            dodo_session_id = ?,
            owner_email = ?
        WHERE id = ?
      `).bind(
        status || 'claimed',
        sanitizedName,
        sanitizedLink,
        sanitizedDescription,
        sanitizedIcon,
        dodo_payment_id,
        dodo_session_id,
        owner_email,
        parseInt(spaceId)
      ).run();

      // Log to audit table (without sensitive data in JSON)
      const ipAddress = req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || 'unknown';
      await db.prepare(`
        INSERT INTO spaces_audit_log
        (space_id, action, old_values, new_values, changed_by, ip_address, changed_at)
        VALUES (?, 'claimed', ?, ?, 'webhook', ?, datetime('now'))
      `).bind(
        parseInt(spaceId),
        JSON.stringify({ status: oldSpace?.status }),
        JSON.stringify({ status: status || 'claimed' }),
        ipAddress
      ).run();

      return NextResponse.json({
        success: true,
        changes: result.meta.changes,
        spaceId,
      });
    } else if (paymentId) {
      // Get space details for audit log before refund
      const oldSpace = await db.prepare(`
        SELECT * FROM spaces WHERE dodo_payment_id = ?
      `).bind(paymentId).first();

      // Update by payment ID (for refunds) - use soft delete
      const result = await db.prepare(`
        UPDATE spaces
        SET status = 'available',
            owner_name = NULL,
            owner_link = NULL,
            owner_description = NULL,
            owner_icon = NULL,
            owner_email = NULL,
            claimed_at = NULL,
            updated_at = datetime('now'),
            deleted_at = datetime('now')
        WHERE dodo_payment_id = ?
      `).bind(paymentId).run();

      // Log refund to audit table
      const ipAddress = req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || 'unknown';
      if (oldSpace) {
        await db.prepare(`
          INSERT INTO spaces_audit_log
          (space_id, action, old_values, new_values, changed_by, ip_address, changed_at)
          VALUES (?, 'refunded', ?, ?, 'webhook', ?, datetime('now'))
        `).bind(
          oldSpace.id,
          JSON.stringify({ status: oldSpace.status }),
          JSON.stringify({ status: 'available' }),
          ipAddress
        ).run();
      }

      return NextResponse.json({
        success: true,
        changes: result.meta.changes,
        paymentId,
      });
    } else {
      return NextResponse.json(
        { success: false, error: 'Missing spaceId or paymentId' },
        { status: 400 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Database operation failed' },
      { status: 500 }
    );
  }
}
