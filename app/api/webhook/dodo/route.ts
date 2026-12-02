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

    if (!webhookKey) {
      console.error('[Webhook] ❌ DODO_WEBHOOK_SECRET not configured');
      return NextResponse.json(
        { received: true, error: 'Webhook secret not configured' },
        { status: 200 }
      );
    }

    const client = new DodoPayments({
      bearerToken: process.env.DODO_SECRET_KEY || '',
      webhookKey: webhookKey,
    });

    // Get raw body and headers
    const rawBody = await request.text();
    const headers = {
      'webhook-id': request.headers.get('webhook-id') || '',
      'webhook-signature': request.headers.get('webhook-signature') || '',
      'webhook-timestamp': request.headers.get('webhook-timestamp') || '',
    };

    console.log('[Webhook] Headers:', {
      id: headers['webhook-id'].substring(0, 15),
      timestamp: headers['webhook-timestamp'],
      signature: headers['webhook-signature'].substring(0, 20) + '...',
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
    console.log('[Webhook] Event data:', {
      payment_id: eventData?.payment_id,
      session_id: eventData?.session_id,
      email: eventData?.customer?.email,
      metadata: eventData?.metadata,
    });

    // Handle only payment.succeeded events
    if (eventType !== 'payment.succeeded') {
      console.log('[Webhook] ℹ️  Skipping event type:', eventType);
      return NextResponse.json({ received: true });
    }

    // Extract payment details
    const email = eventData?.customer?.email || eventData?.email;
    const sessionId = eventData?.session_id || eventData?.payment_id;
    const paymentId = eventData?.payment_id;

    let spaceId = eventData?.metadata?.space;
    const name = eventData?.metadata?.name || 'Unknown';
    const url = eventData?.metadata?.url || '';
    const description = eventData?.metadata?.description || '';

    console.log('[Webhook] Extracted:', {
      email,
      sessionId,
      paymentId,
      spaceId,
      name,
      url,
    });

    if (!email || !sessionId || !spaceId) {
      console.error('[Webhook] ❌ Missing required fields');
      return NextResponse.json({ received: true });
    }

    console.log(`[Webhook] 📝 Claiming space ${spaceId} for ${email}`);

    // Update database
    try {
      const baseUrl = request.url.split('/api/webhook')[0];
      const updateResponse = await fetch(`${baseUrl}/api/db/update-space`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Secret': webhookKey,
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
