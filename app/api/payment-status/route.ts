import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

/**
 * GET /api/payment-status?session_id=xxx
 * Check if a payment session has completed and the space has been claimed
 */
export async function GET(request: NextRequest) {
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
    console.error('[Payment Status] Error:', error);
    return NextResponse.json({ status: 'pending' });
  }
}
