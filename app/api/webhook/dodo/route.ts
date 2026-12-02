import { NextRequest, NextResponse } from 'next/server';
import { Webhook } from 'svix';

export const runtime = 'edge';

/**
 * POST /api/webhook/dodo
 * Handles Dodo Payments webhooks using Svix verification
 * Runs as Next.js edge route for proper environment variable access
 */
export async function POST(request: NextRequest) {
  try {
    const payload = await request.text();
    const svixId = request.headers.get('webhook-id');
    const svixTimestamp = request.headers.get('webhook-timestamp');
    const svixSignature = request.headers.get('webhook-signature');

    console.log('[Dodo Webhook] Received webhook request');
    console.log('[Dodo Webhook] Headers present:', {
      hasId: !!svixId,
      hasTimestamp: !!svixTimestamp,
      hasSignature: !!svixSignature,
    });

    if (!svixId || !svixTimestamp || !svixSignature) {
      console.error('[Dodo Webhook] Missing required Svix headers');
      return NextResponse.json(
        { received: true, error: 'Missing webhook headers' },
        { status: 200 }
      );
    }

    const webhookSecret = process.env.DODO_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error('[Dodo Webhook] DODO_WEBHOOK_SECRET not configured');
      return NextResponse.json(
        { received: true, error: 'Webhook secret not configured' },
        { status: 200 }
      );
    }

    console.log('[Dodo Webhook] Secret check:', {
      exists: !!webhookSecret,
      length: webhookSecret.length,
      prefix: webhookSecret.substring(0, 7),
    });

    // Verify webhook signature using Svix
    let event: any;
    try {
      const wh = new Webhook(webhookSecret);
      event = wh.verify(payload, {
        'webhook-id': svixId,
        'webhook-timestamp': svixTimestamp,
        'webhook-signature': svixSignature,
      }) as any;
      console.log('[Dodo Webhook] ✅ Signature verified successfully');
    } catch (err) {
      console.error('[Dodo Webhook] ❌ Signature verification failed:', err);
      console.error('[Dodo Webhook] Error details:',
        err instanceof Error ? err.message : String(err)
      );
      return NextResponse.json(
        { received: true, error: 'Invalid signature' },
        { status: 200 }
      );
    }

    const eventType = event?.type;
    const eventData = event?.data || event;

    console.log(`[Dodo Webhook] Event type: ${eventType}`);
    console.log(`[Dodo Webhook] Event data keys:`,
      Object.keys(eventData || {}).slice(0, 10).join(', ')
    );

    // Log what we're extracting
    console.log('[Dodo Webhook] Extracting fields:', {
      email: eventData?.customer?.email || eventData?.customer_email || eventData?.email,
      sessionId: eventData?.session_id || eventData?.checkout_session_id || eventData?.payment_id,
      paymentId: eventData?.payment_id,
      spaceId: eventData?.metadata?.space,
      metadataKeys: Object.keys(eventData?.metadata || {}).join(', '),
      productCart: eventData?.product_cart ? 'yes' : 'no',
    });

    // Handle different event types
    switch (eventType) {
      case 'payment.succeeded':
      case 'payment.completed':
        {
          const email = eventData?.customer?.email || eventData?.customer_email || eventData?.email;
          const sessionId = eventData?.session_id || eventData?.checkout_session_id || eventData?.payment_id;
          const paymentId = eventData?.payment_id;

          let spaceId = eventData?.metadata?.space;
          if (!spaceId && eventData?.product_cart?.[0]) {
            const productId = eventData.product_cart[0].product_id;
            spaceId = productId.replace('space-', '');
          }

          const name = eventData?.metadata?.name || 'Unknown';
          const url = eventData?.metadata?.url || '';
          const description = eventData?.metadata?.description || '';

          console.log('[Dodo Webhook] Payment succeeded details:', {
            email,
            sessionId,
            paymentId,
            spaceId,
            name,
            url,
          });

          if (!email || !sessionId || !spaceId) {
            console.error('[Dodo Webhook] ❌ Missing required fields:', {
              email: !!email,
              sessionId: !!sessionId,
              spaceId: !!spaceId,
            });
            break;
          }

          console.log(`[Dodo Webhook] 📝 Claiming space ${spaceId} for ${email}`);

          // We can't access D1 from Next.js edge runtime
          // So we'll make a database update via an internal API route
          try {
            const updateResponse = await fetch(
              `${request.url.split('/api/webhook')[0]}/api/db/update-space`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'X-Webhook-Secret': webhookSecret, // Simple auth
                },
                body: JSON.stringify({
                  spaceId: parseInt(spaceId),
                  status: 'claimed',
                  owner_name: name,
                  owner_link: url,
                  owner_description: description,
                  dodo_payment_id: paymentId,
                  dodo_session_id: sessionId,
                  owner_email: email,
                }),
              }
            );

            const updateResult = await updateResponse.json();
            if (updateResult.success) {
              console.log(`[Dodo Webhook] ✅ Space ${spaceId} claimed successfully`);
            } else {
              console.error('[Dodo Webhook] ❌ Database update failed:', updateResult.error);
            }
          } catch (dbError) {
            console.error('[Dodo Webhook] ❌ Failed to update database:', dbError);
          }
        }
        break;

      case 'refund.succeeded':
      case 'refund.completed':
        {
          const paymentId = eventData?.payment_id;

          if (paymentId) {
            console.log(`[Dodo Webhook] 🔄 Processing refund for payment ${paymentId}`);
            try {
              const updateResponse = await fetch(
                `${request.url.split('/api/webhook')[0]}/api/db/update-space`,
                {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'X-Webhook-Secret': webhookSecret,
                  },
                  body: JSON.stringify({
                    paymentId: paymentId,
                    status: 'available',
                    owner_name: null,
                    owner_link: null,
                    owner_description: null,
                    owner_email: null,
                  }),
                }
              );

              const updateResult = await updateResponse.json();
              if (updateResult.success) {
                console.log(`[Dodo Webhook] ✅ Refund processed for payment ${paymentId}`);
              } else {
                console.error('[Dodo Webhook] ❌ Refund update failed:', updateResult.error);
              }
            } catch (dbError) {
              console.error('[Dodo Webhook] ❌ Failed to process refund:', dbError);
            }
          }
        }
        break;

      default:
        console.log(`[Dodo Webhook] ℹ️  Unhandled event type: ${eventType}`);
    }

    return NextResponse.json({ received: true, success: true });
  } catch (error) {
    console.error('[Dodo Webhook] ❌ Fatal error:', error);
    console.error('[Dodo Webhook] Error message:',
      error instanceof Error ? error.message : String(error)
    );

    return NextResponse.json(
      {
        received: true,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 200 }
    );
  }
}
