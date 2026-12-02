import { NextRequest, NextResponse } from 'next/server';
import DodoPayments from 'dodopayments';

export const runtime = 'edge';

/**
 * POST /api/webhook/dodo
 * Official Dodo Payments webhook handler using the Dodo SDK
 * Follows: https://docs.dodopayments.com/developer-resources/webhooks
 */
export async function POST(request: NextRequest) {
  console.log('[Webhook] ============================================');
  console.log('[Webhook] New webhook received at:', new Date().toISOString());

  try {
    // Initialize Dodo Payments client with webhook key
    const webhookKey = process.env.DODO_WEBHOOK_SECRET;
    const secretKey = process.env.DODO_SECRET_KEY;

    if (!webhookKey) {
      console.error('[Webhook] ❌ DODO_WEBHOOK_SECRET not configured');
      return NextResponse.json(
        { received: true, error: 'Webhook secret not configured' },
        { status: 200 }
      );
    }

    if (!secretKey) {
      console.error('[Webhook] ❌ DODO_SECRET_KEY not configured');
      return NextResponse.json(
        { received: true, error: 'API key not configured' },
        { status: 200 }
      );
    }

    const client = new DodoPayments({
      bearerToken: secretKey,
      webhookKey: webhookKey,
    });

    // Get raw body and headers
    const rawBody = await request.text();
    const headers: Record<string, string> = {
      'webhook-id': request.headers.get('webhook-id') || '',
      'webhook-signature': request.headers.get('webhook-signature') || '',
      'webhook-timestamp': request.headers.get('webhook-timestamp') || '',
    };

    console.log('[Webhook] Headers:', {
      id: headers['webhook-id'].substring(0, 15),
      timestamp: headers['webhook-timestamp'],
      hasSignature: !!headers['webhook-signature'],
      bodyLength: rawBody.length,
    });

    // Verify and unwrap webhook using official SDK
    let event: any;
    try {
      event = client.webhooks.unwrap(rawBody, { headers });
      console.log('[Webhook] ✅ Signature verified successfully');
    } catch (err) {
      console.error('[Webhook] ❌ Signature verification failed');
      console.error('[Webhook] Error:', err instanceof Error ? err.message : String(err));
      return NextResponse.json(
        { received: true, error: 'Invalid signature' },
        { status: 200 }
      );
    }

    const eventType = event?.type;
    const eventData = event?.data || event;

    console.log('[Webhook] Event type:', eventType);
    console.log('[Webhook] Event data keys:', Object.keys(eventData || {}));

    // Handle only payment.succeeded events
    if (eventType !== 'payment.succeeded') {
      console.log('[Webhook] ℹ️  Skipping event type:', eventType);
      return NextResponse.json({ received: true });
    }

    // Extract payment details from the event
    // The structure depends on what Dodo sends - log it all first
    console.log('[Webhook] Full event data:', JSON.stringify(eventData, null, 2));

    const email = eventData?.customer?.email || eventData?.email;
    const paymentId = eventData?.payment_id || eventData?.id;
    const sessionId = eventData?.session_id || eventData?.checkout_session_id;

    // Metadata contains our custom fields
    const metadata = eventData?.metadata || {};
    const spaceId = metadata?.space;
    const name = metadata?.name || 'Unknown';
    const url = metadata?.url || '';
    const description = metadata?.description || '';

    console.log('[Webhook] Extracted fields:', {
      email,
      paymentId,
      sessionId,
      spaceId,
      name,
      url,
    });

    if (!spaceId) {
      console.error('[Webhook] ❌ Missing space ID in metadata');
      return NextResponse.json({
        received: true,
        error: 'Missing space ID in metadata'
      });
    }

    if (!email) {
      console.error('[Webhook] ⚠️  Missing email - continuing anyway');
    }

    console.log(`[Webhook] 📝 Claiming space ${spaceId} for ${email || 'unknown email'}`);

    // Update database via internal API
    try {
      const baseUrl = request.url.split('/api/webhook')[0];
      const updateResponse = await fetch(`${baseUrl}/api/db/update-space`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Secret': webhookKey,
        },
        body: JSON.stringify({
          spaceId: parseInt(spaceId),
          status: 'claimed',
          owner_name: name,
          owner_link: url,
          owner_description: description,
          dodo_payment_id: paymentId,
          dodo_session_id: sessionId,
          owner_email: email || null,
        }),
      });

      const updateResult = await updateResponse.json();

      if (updateResult.success) {
        console.log(`[Webhook] ✅ Space ${spaceId} claimed successfully`);
      } else {
        console.error('[Webhook] ❌ Database update failed:', updateResult.error);
      }
    } catch (dbError) {
      console.error('[Webhook] ❌ Failed to update database:', dbError);
    }

    console.log('[Webhook] ✅ Webhook processed successfully');
    return NextResponse.json({ received: true, success: true });

  } catch (error) {
    console.error('[Webhook] ❌ Fatal error:', error);
    console.error('[Webhook] Error details:', error instanceof Error ? error.message : String(error));

    return NextResponse.json(
      {
        received: true,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 200 }
    );
  }
}
