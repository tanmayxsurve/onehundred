import { NextRequest, NextResponse } from 'next/server';
import { getDodoClient } from '@/lib/dodo-payments';
import { rateLimit, getRateLimitKey } from '@/lib/rate-limit';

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
    // Rate limiting: 10 requests per minute per IP
    const key = getRateLimitKey(request);
    const limit = rateLimit(key, { maxRequests: 10, windowMs: 60000 });

    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': Math.ceil((limit.resetTime - Date.now()) / 1000).toString(),
          }
        }
      );
    }

    const body: CheckoutRequest = await request.json();

    // Validate space number
    const spaceNum = parseInt(body.space, 10);
    if (!Number.isInteger(spaceNum) || spaceNum < 1 || spaceNum > 100) {
      return NextResponse.json(
        { error: 'Invalid space number' },
        { status: 400 }
      );
    }

    // Validate price matches expected sequential pricing (5 + (n-1) * 5)
    const expectedPrice = 5 + (spaceNum - 1) * 5;
    if (body.price !== expectedPrice) {
      return NextResponse.json(
        { error: 'Invalid price for this space' },
        { status: 400 }
      );
    }

    // Validate required fields
    if (!body.url || !body.name) {
      return NextResponse.json(
        { error: 'Missing required fields: url, name' },
        { status: 400 }
      );
    }

    // Validate input lengths
    if (body.name.length > 100) {
      return NextResponse.json(
        { error: 'Name must be 100 characters or less' },
        { status: 400 }
      );
    }

    if (body.description && body.description.length > 500) {
      return NextResponse.json(
        { error: 'Description must be 500 characters or less' },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      const urlObj = new URL(body.url);
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        throw new Error('Invalid protocol');
      }
    } catch {
      return NextResponse.json(
        { error: 'Invalid URL format' },
        { status: 400 }
      );
    }

    // Validate environment variables
    const productId = process.env.DODO_PRODUCT_ID;
    if (!productId) {
      return NextResponse.json(
        { error: 'Product configuration error' },
        { status: 500 }
      );
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (!siteUrl) {
      return NextResponse.json(
        { error: 'Site configuration error' },
        { status: 500 }
      );
    }

    // Get Dodo client
    const dodoClient = getDodoClient();

    // Create checkout session with custom amount override
    // Dodo's amount parameter allows us to override the product price per checkout
    // amount is in minor units (cents), so $45 = 4500
    const response = await dodoClient.checkoutSessions.create({
      product_cart: [
        {
          product_id: productId,
          quantity: 1,
          amount: body.price * 100, // Convert to minor units (cents)
        }
      ],
      return_url: `${siteUrl}/success`,
      cancel_url: `${siteUrl}/claim`,
      metadata: {
        space: body.space,
        name: body.name,
        url: body.url,
        description: body.description || '',
        icon: body.icon || '',
      },
    });

    return NextResponse.json({
      success: true,
      sessionId: response.session_id,
      checkoutUrl: response.checkout_url,
      message: 'Checkout session created'
    });

  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
