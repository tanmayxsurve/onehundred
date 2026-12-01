import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const sessionId = searchParams.get('session_id');
  const paymentId = searchParams.get('payment_id');
  const status = searchParams.get('status');
  const email = searchParams.get('email');

  // Redirect to success page with all parameters
  const successUrl = new URL('/success', request.url);

  if (sessionId) successUrl.searchParams.set('session_id', sessionId);
  if (paymentId) successUrl.searchParams.set('payment_id', paymentId);
  if (status) successUrl.searchParams.set('status', status);
  if (email) successUrl.searchParams.set('email', email);

  return NextResponse.redirect(successUrl, 302);
}
