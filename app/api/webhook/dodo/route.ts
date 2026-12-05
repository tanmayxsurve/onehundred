import { NextRequest, NextResponse } from 'next/server';
import DodoPayments from 'dodopayments';
import { rateLimit, getRateLimitKey } from '@/lib/rate-limit';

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
  // Rate limiting: 50 webhooks per minute per IP (webhooks should be infrequent)
  const key = getRateLimitKey(request);
  const limit = rateLimit(key, { maxRequests: 50, windowMs: 60000 });

  if (!limit.allowed) {
    return NextResponse.json(
      { received: true, error: 'Rate limit exceeded' },
      { status: 429 }
    );
  }

  try {
    const webhookKey = process.env.DODO_WEBHOOK_SECRET;

    if (!webhookKey) {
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

    // Initialize client for webhook verification ONLY
    // The SDK needs bearerToken to initialize, even though we only use webhookKey
    const bearerToken = process.env.DODO_PAYMENTS_API_KEY || process.env.DODO_SECRET_KEY;

    if (!bearerToken) {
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
    } catch (err) {
      return NextResponse.json(
        { received: true, error: 'Invalid signature' },
        { status: 200 }
      );
    }

    const eventType = event?.type;
    const paymentData = event?.data; // This is the Payment object

    // Handle only payment.succeeded events
    if (eventType !== 'payment.succeeded') {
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

    // Validate required fields
    if (!paymentId) {
      return NextResponse.json({
        received: true,
        error: 'Missing payment_id'
      });
    }

    if (!spaceId) {
      return NextResponse.json({
        received: true,
        error: 'Missing space ID in metadata'
      });
    }

    // Update database via internal API with replay attack prevention
    try {
      const baseUrl = request.url.split('/api/webhook')[0];
      const dbUrl = `${baseUrl}/api/db/update-space`;
      const requestTimestamp = Date.now().toString();

      const updateResponse = await fetch(dbUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Internal-Secret': webhookKey,
          'X-Request-Timestamp': requestTimestamp,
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
        signal: AbortSignal.timeout(10000), // 10 second timeout
      });

      if (!updateResponse.ok) {
        const errorText = await updateResponse.text();
        throw new Error(`Database update failed with status ${updateResponse.status}`);
      }

      const updateResult = await updateResponse.json();

      if (!updateResult.success) {
        throw new Error('Database update API returned error');
      }
    } catch (dbError) {
      // Return error to trigger Dodo retry instead of silently failing
      // This ensures payment is retried if database update fails
      throw new Error(`Failed to update database: ${dbError instanceof Error ? dbError.message : String(dbError)}`);
    }

    return NextResponse.json({ received: true, success: true });

  } catch (error) {
    return NextResponse.json(
      {
        received: true,
        error: 'Webhook processing failed',
      },
      { status: 200 }
    );
  }
}
