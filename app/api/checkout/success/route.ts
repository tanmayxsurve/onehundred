import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

/**
 * GET /api/checkout/success
 * Dodo redirects here after successful payment
 * This endpoint returns an immediate server-side redirect to the grid
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const sessionId = searchParams.get('session_id');
  const paymentId = searchParams.get('payment_id');
  const status = searchParams.get('status');
  const email = searchParams.get('email');

  console.log('[Checkout Success] ============================================');
  console.log('[Checkout Success] Payment redirect received:', {
    sessionId,
    paymentId,
    status,
    email,
    timestamp: new Date().toISOString(),
    fullUrl: request.url,
  });

  // Redirect to home page (grid)
  const homeUrl = new URL(request.url).origin;
  const redirectUrl = new URL(`${homeUrl}/`);

  console.log('[Checkout Success] ✅ Redirecting to home:', redirectUrl.toString());

  // Use server-side redirect instead of HTML meta refresh
  // This is more reliable than client-side JavaScript redirect
  return NextResponse.redirect(redirectUrl.toString(), {
    status: 302,
  });
}
