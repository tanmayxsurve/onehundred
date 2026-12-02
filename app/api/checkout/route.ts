import { NextRequest, NextResponse } from 'next/server';
import { getDodoClient } from '@/lib/dodo-payments';

export const runtime = 'edge';

interface CheckoutRequest {
  space: string;
  url: string;
  name: string;
  description: string;
  icon: string;
  price: number;
}

export async function POST(request: NextRequest) {
  try {
    const body: CheckoutRequest = await request.json();

    // Validate input
    if (!body.space || !body.url || !body.name || !body.price) {
      return NextResponse.json(
        { error: 'Missing required fields: space, url, name, price' },
        { status: 400 }
      );
    }

    // Validate environment variables
    const productId = process.env.DODO_PRODUCT_ID;
    if (!productId) {
      console.error('[Checkout] ❌ DODO_PRODUCT_ID not configured');
      return NextResponse.json(
        { error: 'DODO_PRODUCT_ID not configured' },
        { status: 500 }
      );
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (!siteUrl) {
      console.error('[Checkout] ❌ NEXT_PUBLIC_SITE_URL not configured');
      return NextResponse.json(
        { error: 'Site URL not configured' },
        { status: 500 }
      );
    }

    console.log('[Checkout] Creating session for space:', body.space);
    console.log('[Checkout] Site URL:', siteUrl);
    console.log('[Checkout] Success URL:', `${siteUrl}/api/checkout/success`);

    // Get Dodo client
    const dodoClient = getDodoClient();

    // Calculate quantity based on price (Dodo product is $5, so quantity = price / 5)
    // This is a workaround since Dodo doesn't support dynamic pricing
    const quantity = Math.ceil(body.price / 5);

    console.log('[Checkout] Price:', body.price, 'Quantity:', quantity);

    // Create checkout session using official SDK
    const response = await dodoClient.checkoutSessions.create({
      product_cart: [
        {
          product_id: productId,
          quantity: quantity,
        }
      ],
      success_url: `${siteUrl}/api/checkout/success`,
      cancel_url: `${siteUrl}/claim`,
      metadata: {
        space: body.space,
        name: body.name,
        url: body.url,
        description: body.description || '',
        icon: body.icon || '',
        price: body.price.toString(), // Store actual price in metadata
      },
    });

    console.log('[Checkout] ✅ Session created:', response.session_id);

    return NextResponse.json({
      success: true,
      sessionId: response.session_id,
      checkoutUrl: response.checkout_url,
      message: 'Checkout session created'
    });

  } catch (error) {
    console.error('[Checkout] ❌ Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
