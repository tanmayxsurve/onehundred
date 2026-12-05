import { NextRequest, NextResponse } from 'next/server';
import { getRequestContext } from '@cloudflare/next-on-pages';

export const runtime = 'edge';

/**
 * Internal API to update space status in D1 database
 * Called by webhook handlers
 */
export async function POST(req: NextRequest) {
  try {
    // Simple authentication check - must be from webhook
    const internalSecret = req.headers.get('X-Internal-Secret');
    const expectedSecret = process.env.DODO_WEBHOOK_SECRET;

    if (!internalSecret || internalSecret !== expectedSecret) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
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
        owner_name,
        owner_link,
        owner_description,
        owner_icon,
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
