/**
 * Cloudflare Pages Function for Dodo Payments webhook
 * This runs as a native Cloudflare Worker and has direct access to D1
 */

import { Webhook } from 'svix';

interface Env {
  DB: D1Database;
  DODO_WEBHOOK_SECRET: string;
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  console.log('[Dodo Webhook] Received webhook request via Pages Function');

  try {
    // Only accept POST requests
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const payload = await request.text();
    const svixId = request.headers.get('webhook-id');
    const svixTimestamp = request.headers.get('webhook-timestamp');
    const svixSignature = request.headers.get('webhook-signature');

    console.log('[Dodo Webhook] Headers:', {
      hasId: !!svixId,
      hasTimestamp: !!svixTimestamp,
      hasSignature: !!svixSignature,
      payloadLength: payload.length
    });

    if (!svixId || !svixTimestamp || !svixSignature) {
      console.error('[Dodo Webhook] Missing required Svix headers');
      return new Response(
        JSON.stringify({ received: true, error: 'Missing webhook headers' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const webhookSecret = env.DODO_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error('[Dodo Webhook] DODO_WEBHOOK_SECRET not configured');
      return new Response(
        JSON.stringify({ received: true, error: 'Webhook secret not configured' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    console.log('[Dodo Webhook] Starting signature verification');
    console.log('[Dodo Webhook] Secret check:', {
      exists: !!webhookSecret,
      length: webhookSecret.length,
      prefix: webhookSecret.substring(0, 7),
      suffix: webhookSecret.substring(webhookSecret.length - 5)
    });

    // Verify webhook signature using Svix
    let wh;
    try {
      wh = new Webhook(webhookSecret);
      console.log('[Dodo Webhook] Webhook instance created successfully');
    } catch (constructErr) {
      console.error('[Dodo Webhook] Failed to create Webhook instance:', constructErr);
      return new Response(
        JSON.stringify({ received: true, error: 'Webhook configuration error' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    let event: any;
    try {
      event = wh.verify(payload, {
        'webhook-id': svixId,
        'webhook-timestamp': svixTimestamp,
        'webhook-signature': svixSignature,
      });
      console.log('[Dodo Webhook] Signature verified successfully');
    } catch (err) {
      console.error('[Dodo Webhook] Signature verification failed:', err);
      console.error('[Dodo Webhook] Error type:', err instanceof Error ? err.constructor.name : typeof err);
      console.error('[Dodo Webhook] Error message:', err instanceof Error ? err.message : String(err));
      console.error('[Dodo Webhook] Webhook secret format check:', {
        exists: !!webhookSecret,
        startsWithWhsec: webhookSecret?.startsWith('whsec_'),
        length: webhookSecret?.length
      });
      console.error('[Dodo Webhook] Headers received:', {
        svixId: svixId?.substring(0, 10),
        svixTimestamp,
        svixSignature: svixSignature?.substring(0, 20)
      });
      return new Response(
        JSON.stringify({ received: true, error: 'Invalid signature' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const eventType = event?.type;
    const eventData = event?.data || event;

    console.log(`[Dodo Webhook] Received event: ${eventType}`);
    console.log(`[Dodo Webhook] DB available: ${!!env.DB}`);

    if (!env.DB) {
      console.error('[Dodo Webhook] D1 Database binding not available');
      return new Response(
        JSON.stringify({ received: true, error: 'Database not configured' }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Handle different event types
    switch (eventType) {
      case 'payment.succeeded':
      case 'payment.completed':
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

          console.log(`[Dodo Webhook] Claiming space ${spaceId} for ${email}`);

          try {
            // Update space to claimed
            const result = await env.DB.prepare(`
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

            console.log(`[Dodo Webhook] Space ${spaceId} claimed successfully. Changes: ${result.meta.changes}`);
          } catch (dbError) {
            console.error('[Dodo Webhook] Database error updating space:', dbError);
            throw dbError;
          }
        }
        break;

      case 'refund.succeeded':
      case 'refund.completed':
        {
          const paymentId = eventData.payment_id;

          if (paymentId) {
            try {
              const result = await env.DB.prepare(`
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

              console.log(`[Dodo Webhook] Space refunded for payment ${paymentId}. Changes: ${result.meta.changes}`);
            } catch (dbError) {
              console.error('[Dodo Webhook] Database error processing refund:', dbError);
            }
          }
        }
        break;

      default:
        console.log(`[Dodo Webhook] Unhandled event type: ${eventType}`);
    }

    return new Response(
      JSON.stringify({ received: true, success: true }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[Dodo Webhook] Fatal error:', error);
    console.error('[Dodo Webhook] Error details:', error instanceof Error ? error.message : 'Unknown');

    return new Response(
      JSON.stringify({
        received: true,
        error: error instanceof Error ? error.message : 'Unknown error'
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
