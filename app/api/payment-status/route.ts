import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, getRateLimitKey } from '@/lib/rate-limit';

export const runtime = 'edge';

/**
 * GET /api/payment-status?session_id=xxx
 * Check if a payment session has completed and the space has been claimed
 */
export async function GET(request: NextRequest) {
  // Rate limiting: 60 requests per minute per IP
  const key = getRateLimitKey(request);
  const limit = rateLimit(key, { maxRequests: 60, windowMs: 60000 });

  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded', status: 'pending' },
      { status: 429 }
    );
  }

  const searchParams = request.nextUrl.searchParams;
  const sessionId = searchParams.get('session_id');

  if (!sessionId) {
    return NextResponse.json({ error: 'Missing session_id' }, { status: 400 });
  }

  try {
    // Check if the space has been claimed by looking at the database
    // We use the spaces API endpoint to check status
    const baseUrl = new URL(request.url).origin;
    const spacesResponse = await fetch(`${baseUrl}/api/spaces`, {
      headers: {
        'Cache-Control': 'no-cache',
      },
    });

    if (!spacesResponse.ok) {
      return NextResponse.json({ status: 'pending' });
    }

    const spaces = await spacesResponse.json();

    // Check if any space has this session_id and is claimed
    const claimedSpace = spaces.find((space: any) =>
      space.dodo_session_id === sessionId && space.status === 'claimed'
    );

    if (claimedSpace) {
      return NextResponse.json({
        status: 'completed',
        space: claimedSpace.id,
      });
    }

    return NextResponse.json({ status: 'pending' });

  } catch (error) {
    // Log errors only in development
    if (process.env.NODE_ENV === 'development') {
      console.error('[Payment Status] Error:', error);
    }
    return NextResponse.json({ status: 'pending' });
  }
}
