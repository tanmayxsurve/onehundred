import { NextRequest, NextResponse } from 'next/server';
import DodoPayments from 'dodopayments';

export const runtime = 'edge';

/**
 * POST /api/webhook/dodo
 * Official Dodo Payments webhook handler using the Dodo SDK
 * Webhook structure for payment.succeeded:
 * {
 *   business_id: string,
 *   type: 'payment.succeeded',
 *   timestamp: string,
 *   data: {
 *     payment_id: string,
 *     customer: { email: string, ... },
 *     metadata: { space, name, url, description },
 *     ...
 *   }
 * }
 */
export async function POST(request: NextRequest) {
  console.log('[Webhook] ============================================');
  console.log('[Webhook] New webhook received at:', new Date().toISOString());

  try {
    const webhookKey = process.env.DODO_WEBHOOK_SECRET;

    if (!webhookKey) {
      console.error('[Webhook] ❌ DODO_WEBHOOK_SECRET not configured');
      return NextResponse.json(
        { received: true, error: 'Webhook secret not configured' },
        { status: 200 }
      );
    }

    // Get raw body and headers
    const rawBody = await request.text();
    const headers: Record<string, string> = {
      'webhook-id': request.headers.get('webhook-id') || '',
      'webhook-signature': request.headers.get('webhook-signature') || '',
      'webhook-timestamp': request.headers.get('webhook-timestamp') || '',
    };

    console.log('[Webhook] Headers received:', {
      hasId: !!headers['webhook-id'],
      hasSignature: !!headers['webhook-signature'],
      hasTimestamp: !!headers['webhook-timestamp'],
      bodyLength: rawBody.length,
    });

    // Initialize client for webhook verification ONLY
    // The SDK needs bearerToken to initialize, even though we only use webhookKey
    const bearerToken = process.env.DODO_PAYMENTS_API_KEY || process.env.DODO_SECRET_KEY;

    if (!bearerToken) {
      console.error('[Webhook] ❌ DODO_PAYMENTS_API_KEY or DODO_SECRET_KEY not configured');
      return NextResponse.json(
        { received: true, error: 'API key not configured' },
        { status: 200 }
      );
    }

    const client = new DodoPayments({
      bearerToken: bearerToken,
      webhookKey: webhookKey,
    });

    // Verify and unwrap webhook using official SDK
    let event: any;
    try {
      event = client.webhooks.unwrap(rawBody, {
        headers,
        key: webhookKey
      });
      console.log('[Webhook] ✅ Signature verified successfully');
    } catch (err) {
      console.error('[Webhook] ❌ Signature verification failed');
      console.error('[Webhook] Error:', err instanceof Error ? err.message : String(err));

      // Log raw body for debugging
      console.error('[Webhook] Raw body preview:', rawBody.substring(0, 300));

      return NextResponse.json(
        { received: true, error: 'Invalid signature' },
        { status: 200 }
      );
    }

    console.log('[Webhook] ============ FULL EVENT STRUCTURE ============');
    console.log('[Webhook]', JSON.stringify(event, null, 2));
    console.log('[Webhook] ================================================');

    const eventType = event?.type;
    const paymentData = event?.data; // This is the Payment object

    console.log('[Webhook] Event type:', eventType);

    // Handle only payment.succeeded events
    if (eventType !== 'payment.succeeded') {
      console.log('[Webhook] ℹ️  Skipping event type (not payment.succeeded):', eventType);
      return NextResponse.json({ received: true });
    }

    // Extract payment details - paymentData is the Payment object
    const paymentId = paymentData?.payment_id;
    const email = paymentData?.customer?.email;
    const metadata = paymentData?.metadata || {};

    // Our custom metadata fields
    const spaceId = metadata?.space;
    const name = metadata?.name || 'Unknown';
    const url = metadata?.url || '';
    const description = metadata?.description || '';
    const icon = metadata?.icon || null;

    console.log('[Webhook] Extracted data:', {
      paymentId,
      email,
      spaceId,
      name,
      url,
      description,
      icon,
    });

    // Validate required fields
    if (!paymentId) {
      console.error('[Webhook] ❌ Missing payment_id');
      return NextResponse.json({
        received: true,
        error: 'Missing payment_id'
      });
    }

    if (!spaceId) {
      console.error('[Webhook] ❌ Missing space ID in metadata');
      console.error('[Webhook] Metadata received:', metadata);
      return NextResponse.json({
        received: true,
        error: 'Missing space ID in metadata'
      });
    }

    console.log(`[Webhook] 📝 Processing payment ${paymentId} for space ${spaceId}`);

    // Update database via internal API
    try {
      const baseUrl = request.url.split('/api/webhook')[0];
      const dbUrl = `${baseUrl}/api/db/update-space`;

      console.log('[Webhook] Calling DB update:', dbUrl);

      const updateResponse = await fetch(dbUrl, {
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
          owner_icon: icon,
          dodo_payment_id: paymentId,
          dodo_session_id: null, // We don't have session_id in webhook
          owner_email: email || null,
        }),
      });

      console.log('[Webhook] DB response status:', updateResponse.status);

      if (!updateResponse.ok) {
        const errorText = await updateResponse.text();
        console.error('[Webhook] ❌ Database update request failed:', updateResponse.status);
        console.error('[Webhook] Response:', errorText.substring(0, 500));
        throw new Error(`Database update failed with status ${updateResponse.status}: ${errorText}`);
      }

      const updateResult = await updateResponse.json();

      if (updateResult.success) {
        console.log(`[Webhook] ✅ Space ${spaceId} claimed successfully`);
        console.log(`[Webhook] Database changes:`, updateResult.changes);
      } else {
        console.error('[Webhook] ❌ Database update API returned error:', updateResult.error);
        throw new Error(updateResult.error);
      }
    } catch (dbError) {
      console.error('[Webhook] ❌ Failed to update database:', dbError instanceof Error ? dbError.message : String(dbError));
      // Still return success to Dodo to avoid retries, but log the error
      return NextResponse.json({
        received: true,
        error: 'Database update failed',
        details: dbError instanceof Error ? dbError.message : String(dbError)
      });
    }

    console.log('[Webhook] ✅ Webhook processed successfully');
    return NextResponse.json({ received: true, success: true });

  } catch (error) {
    console.error('[Webhook] ❌ Fatal error:', error instanceof Error ? error.message : String(error));

    return NextResponse.json(
      {
        received: true,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 200 }
    );
  }
}
