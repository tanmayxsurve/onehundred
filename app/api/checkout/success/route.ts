import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

/**
 * GET /api/checkout/success
 * Dodo redirects here after successful payment
 * This endpoint returns an HTML page that redirects the user to the grid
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

  // Get the home URL (grid page)
  const homeUrl = new URL('/', request.url).toString();

  console.log('[Checkout Success] ✅ Redirecting to:', homeUrl);

  // Return an HTML page that redirects to the grid
  // This works better than a 302 redirect in edge runtime
  return new NextResponse(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Payment Successful - Redirecting...</title>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body {
          font-family: system-ui, -apple-system, sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          margin: 0;
          background: #E8ECE6;
          color: #101A14;
        }
        .container {
          text-align: center;
          padding: 2rem;
        }
        .spinner {
          width: 50px;
          height: 50px;
          border: 4px solid rgba(30, 123, 77, 0.2);
          border-top-color: #1E7B4D;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 1.5rem;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        h1 {
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0 0 0.5rem;
        }
        p {
          color: #56645A;
          margin: 0 0 1.5rem;
        }
        a {
          color: #1E7B4D;
          text-decoration: none;
          font-weight: 500;
        }
        a:hover {
          text-decoration: underline;
        }
      </style>
      <script>
        // Redirect immediately to the grid page
        setTimeout(function() {
          window.location.replace('${homeUrl}');
        }, 500);
      </script>
    </head>
    <body>
      <div class="container">
        <div class="spinner"></div>
        <h1>Payment Successful!</h1>
        <p>Redirecting you to the grid...</p>
        <p><a href="${homeUrl}">Click here if not redirected automatically</a></p>
      </div>
    </body>
    </html>
  `, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
    },
  });
}
