import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

/**
 * GET /api/checkout/success
 * Dodo redirects here after successful payment
 * This endpoint receives the payment details and returns them so the client can redirect
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const sessionId = searchParams.get('session_id');
  const paymentId = searchParams.get('payment_id');
  const status = searchParams.get('status');
  const email = searchParams.get('email');

  console.log('[Checkout Success] Payment received:', {
    sessionId,
    paymentId,
    status,
    email,
  });

  // Return an HTML page that redirects to the grid
  // This works better than a 302 redirect in edge runtime
  const homeUrl = new URL('/', request.url).toString();

  return new NextResponse(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Payment Successful - Redirecting...</title>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <script>
        // Redirect immediately
        window.location.replace('${homeUrl}');
      </script>
    </head>
    <body>
      <p>Payment successful! Redirecting to your space...</p>
      <a href="${homeUrl}">Click here if not redirected automatically</a>
    </body>
    </html>
  `, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}
