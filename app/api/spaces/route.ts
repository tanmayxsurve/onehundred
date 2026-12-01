import { NextResponse } from 'next/server';
import { getMockSpaces } from '@/lib/db';

export async function GET() {
  try {
    // Get base mock spaces
    const spaces = getMockSpaces();

    return NextResponse.json(spaces, {
      headers: {
        'Cache-Control': 'no-store, must-revalidate',
      },
    });
  } catch (error) {
    console.error('Error fetching spaces:', error);
    return NextResponse.json(
      { error: 'Failed to fetch spaces' },
      { status: 500 }
    );
  }
}
