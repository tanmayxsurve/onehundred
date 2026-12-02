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
      console.error('[DB API] Unauthorized: Invalid internal secret');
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

    console.log(`[DB API] Update request:`, {
      spaceId,
      paymentId,
      status,
      owner_name,
      owner_email,
    });

    // Get D1 database binding
    const { env } = getRequestContext();
    const db = env.DB as D1Database;

    if (!db) {
      console.error('[DB API] D1 database binding not available');
      return NextResponse.json(
        { success: false, error: 'Database not configured' },
        { status: 500 }
      );
    }

    // Handle space update by ID or by payment ID (for refunds)
    if (spaceId) {
      // Update by space ID (for new claims)
      const result = await db.prepare(`
        UPDATE spaces
        SET status = ?,
            owner_name = ?,
            owner_link = ?,
            owner_description = ?,
            owner_icon = ?,
            claimed_at = datetime('now'),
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

      console.log(`[DB API] ✅ Space ${spaceId} updated. Changes: ${result.meta.changes}`);

      return NextResponse.json({
        success: true,
        changes: result.meta.changes,
        spaceId,
      });
    } else if (paymentId) {
      // Update by payment ID (for refunds)
      const result = await db.prepare(`
        UPDATE spaces
        SET status = 'available',
            owner_name = NULL,
            owner_link = NULL,
            owner_description = NULL,
            owner_icon = NULL,
            owner_email = NULL,
            claimed_at = NULL
        WHERE dodo_payment_id = ?
      `).bind(paymentId).run();

      console.log(`[DB API] ✅ Refund processed for payment ${paymentId}. Changes: ${result.meta.changes}`);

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
    console.error('[DB API] Error:', error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
