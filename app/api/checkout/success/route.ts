import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const sessionId = searchParams.get('session_id');
  const paymentId = searchParams.get('payment_id');
  const status = searchParams.get('status');
  const email = searchParams.get('email');

  // Redirect directly to the grid (home page) since webhook handles the space claiming
  // The user can see their claimed space on the grid
  const homeUrl = new URL('/', request.url);

  return NextResponse.redirect(homeUrl, 302);
}
