import { NextRequest, NextResponse } from 'next/server';
import { Webhook } from 'svix';
import { getRequestContext } from '@cloudflare/next-on-pages';

export const runtime = 'edge';

/**
 * POST /api/webhook/dodo
 * Handles Dodo Payments webhooks using Svix verification
 *
 * IMPORTANT: Always returns 200 to prevent Dodo from retrying.
 * Logs errors but acknowledges receipt.
 */
export async function POST(req: NextRequest) {
  console.log('[Dodo Webhook] Received webhook request');

  try {
    const payload = await req.text();
    const svixId = req.headers.get('webhook-id');
    const svixTimestamp = req.headers.get('webhook-timestamp');
    const svixSignature = req.headers.get('webhook-signature');

    console.log('[Dodo Webhook] Headers:', {
      hasId: !!svixId,
      hasTimestamp: !!svixTimestamp,
      hasSignature: !!svixSignature,
      payloadLength: payload.length
    });

    if (!svixId || !svixTimestamp || !svixSignature) {
      console.error('[Dodo Webhook] Missing required Svix headers');
      // Return 200 to prevent Dodo from retrying - this is a configuration issue
      return NextResponse.json(
        { received: true, error: 'Missing webhook headers' },
        { status: 200 }
      );
    }

    const webhookSecret = process.env.DODO_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error('[Dodo Webhook] DODO_WEBHOOK_SECRET not configured in environment');
      // Return 200 to prevent Dodo from retrying - this is a configuration issue
      return NextResponse.json(
        { received: true, error: 'Webhook secret not configured' },
        { status: 200 }
      );
    }

    console.log('[Dodo Webhook] Starting signature verification');

    // Verify webhook signature using Svix
    const wh = new Webhook(webhookSecret);

    let event;
    try {
      event = wh.verify(payload, {
        'webhook-id': svixId,
        'webhook-timestamp': svixTimestamp,
        'webhook-signature': svixSignature,
      }) as any;
      console.log('[Dodo Webhook] Signature verified successfully');
    } catch (err) {
      console.error('[Dodo Webhook] Signature verification failed:', err);
      console.error('[Dodo Webhook] Error message:', err instanceof Error ? err.message : 'Unknown');
      // Return 200 even on signature failure to prevent retries
      // Log the payload for debugging
      console.error('[Dodo Webhook] Failed payload preview:', payload.substring(0, 200));
      return NextResponse.json(
        { received: true, error: 'Invalid signature' },
        { status: 200 }
      );
    }

    const eventType = event?.type;
    const eventData = event?.data || event;

    console.log(`[Dodo Webhook] Received event: ${eventType}`);

    // Get the database binding using the correct Cloudflare next-on-pages method
    let db;
    try {
      const { env } = getRequestContext();
      db = env.DB;
      console.log('[Dodo Webhook] Database binding acquired successfully');
    } catch (err) {
      console.error('[Dodo Webhook] Failed to get request context:', err);
      console.error('[Dodo Webhook] Event details:', { eventType, email: eventData?.customer?.email, sessionId: eventData?.session_id });
      // Return 200 to acknowledge receipt - Dodo will not retry
      return NextResponse.json({ received: true, warning: 'Database context unavailable - event logged only' }, { status: 200 });
    }

    if (!db) {
      console.error('[Dodo Webhook] Database binding not available - webhook event will be logged but not processed');
      console.error('[Dodo Webhook] Event details:', { eventType, email: eventData?.customer?.email, sessionId: eventData?.session_id });
      // Return 200 to acknowledge receipt - Dodo will not retry
      return NextResponse.json({ received: true, warning: 'Database unavailable - event logged only' }, { status: 200 });
    }

    // Handle different event types
    switch (true) {
      // ==================== PAYMENT SUCCESS ====================
      case eventType === 'payment.succeeded' ||
        eventType === 'payment.completed' ||
        (eventType === 'checkout.completed' && eventData?.status === 'completed'):
        {
          const email = eventData.customer?.email || eventData.customer_email || eventData.email;
          const sessionId = eventData.session_id || eventData.checkout_session_id || eventData.payment_id;
          const paymentId = eventData.payment_id;
          const amount = eventData.settlement_amount || eventData.amount || 0;

          let spaceId = eventData.metadata?.space;
          if (!spaceId && eventData.product_cart?.[0]) {
            const productId = eventData.product_cart[0].product_id;
            spaceId = productId.replace('space-', '');
          }

          const name = eventData.metadata?.name || 'Unknown';
          const url = eventData.metadata?.url || '';
          const description = eventData.metadata?.description || '';

          if (!email || !sessionId || !spaceId) {
            console.error('[Dodo Webhook] Missing required fields:', { email, sessionId, spaceId });
            break;
          }

          try {
            // Update space to claimed
            await db.prepare(`
              UPDATE spaces
              SET status = ?,
                  owner_name = ?,
                  owner_link = ?,
                  owner_description = ?,
                  claimed_at = datetime('now'),
                  dodo_payment_id = ?,
                  dodo_session_id = ?,
                  owner_email = ?
              WHERE id = ?
            `).bind(
              'claimed',
              name,
              url,
              description,
              paymentId,
              sessionId,
              email,
              parseInt(spaceId)
            ).run();

            console.log(`[Dodo Webhook] Space ${spaceId} claimed successfully`);
          } catch (dbError) {
            console.error('[Dodo Webhook] Database error updating space:', dbError);
            throw dbError;
          }
        }
        break;

      // ==================== PAYMENT FAILED ====================
      case eventType?.startsWith('payment.failed') ||
        eventType === 'checkout.failed' ||
        (eventType === 'checkout.completed' && eventData?.status === 'failed'):
        {
          const sessionId = eventData.session_id || eventData.checkout_session_id || eventData.payment_id;
          const failureReason = eventData.failure_reason || eventData.error_message || 'Unknown';

          console.log(`[Dodo Webhook] Payment failed for session ${sessionId}: ${failureReason}`);
        }
        break;

      // ==================== REFUND ====================
      case eventType?.startsWith('refund.') && !eventType?.startsWith('refund.failed'):
        {
          const paymentId = eventData.payment_id;

          if (paymentId) {
            try {
              // Mark space as available again
              await db.prepare(`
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

              console.log(`[Dodo Webhook] Space refunded for payment ${paymentId}`);
            } catch (dbError) {
              console.error('[Dodo Webhook] Database error processing refund:', dbError);
            }
          }
        }
        break;

      default:
        console.log(`[Dodo Webhook] Unhandled event type: ${eventType}`);
    }

    return NextResponse.json({ received: true, success: true });
  } catch (error) {
    console.error('[Dodo Webhook] Fatal error:', error);
    console.error('[Dodo Webhook] Error details:', error instanceof Error ? error.message : 'Unknown error');

    // Return 200 to prevent Dodo from retrying on our internal errors
    return NextResponse.json(
      {
        received: true,
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 200 }
    );
  }
}
