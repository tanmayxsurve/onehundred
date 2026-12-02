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

    // Get Dodo client
    const dodoClient = getDodoClient();

    // Get site URL for redirect - use production URL in production
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ||
                    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://onehundred.dev');

    console.log('[Checkout] Site URL determination:', {
      NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
      VERCEL_URL: process.env.VERCEL_URL,
      finalSiteUrl: siteUrl,
      successUrl: `${siteUrl}/api/checkout/success`,
      cancelUrl: `${siteUrl}/`,
    });

    // Get product ID from environment
    const productId = process.env.DODO_PRODUCT_ID;
    if (!productId) {
      return NextResponse.json(
        { error: 'DODO_PRODUCT_ID not configured' },
        { status: 500 }
      );
    }

    // Create Dodo checkout session with the product ID
    const { sessionId, checkoutUrl } = await dodoClient.createCheckoutSession({
      productId: productId,
      spaceNumber: body.space,
      price: body.price,
      successUrl: `${siteUrl}/api/checkout/success`,
      cancelUrl: `${siteUrl}/`,
      metadata: {
        space: body.space,
        name: body.name,
        url: body.url,
        description: body.description || '',
      },
    });

    return NextResponse.json({
      success: true,
      sessionId,
      checkoutUrl,
      message: 'Checkout session created'
    });

  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
