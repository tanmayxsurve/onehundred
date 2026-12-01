import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

interface CheckoutRequest {
  space: number;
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
    if (!body.space || !body.url || !body.name) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get the Cloudflare D1 database binding
    const db = (request as any).env?.DB;

    if (!db) {
      console.log('Database not available, using mock checkout for development');
      // Return success for local development (mock)
      return NextResponse.json({
        success: true,
        space: body.space,
        message: 'Space claimed successfully (mock)'
      });
    }

    // Check if space is already claimed
    const existing = await db.prepare(
      'SELECT * FROM spaces WHERE id = ?'
    ).bind(body.space).first();

    if (existing && existing.status === 'claimed') {
      return NextResponse.json(
        { error: 'Space already claimed' },
        { status: 400 }
      );
    }

    // Update the space with owner information
    await db.prepare(`
      UPDATE spaces
      SET status = ?,
          owner_name = ?,
          owner_link = ?,
          owner_description = ?,
          owner_icon = ?,
          claimed_at = datetime('now')
      WHERE id = ?
    `).bind(
      'claimed',
      body.name,
      body.url,
      body.description,
      body.icon,
      body.space
    ).run();

    return NextResponse.json({
      success: true,
      space: body.space,
      message: 'Space claimed successfully'
    });

  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: 'Failed to process checkout' },
      { status: 500 }
    );
  }
}
