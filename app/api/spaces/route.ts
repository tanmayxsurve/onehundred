import { NextRequest, NextResponse } from 'next/server';
import { getRequestContext } from '@cloudflare/next-on-pages';

export const runtime = 'edge';

// Mock data for local development
const mockSpaces = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  number: String(i + 1).padStart(3, '0'),
  price: 5 + i * 5,
  status: 'available',
  owner_name: null,
  owner_link: null,
  owner_description: null,
  owner_icon: null,
  claimed_at: null,
}));

export async function GET(request: NextRequest) {
  try {
    // Get D1 database binding using getRequestContext
    const { env } = getRequestContext();
    const db = env.DB as D1Database;

    if (!db) {
      console.log('Database not available, using mock data for development');
      // Return mock data for local development
      return NextResponse.json(mockSpaces, {
        headers: {
          'Cache-Control': 'no-store, must-revalidate',
        },
      });
    }

    // Fetch all spaces from the database
    const { results } = await db.prepare(
      'SELECT * FROM spaces ORDER BY id ASC'
    ).all();

    return NextResponse.json(results, {
      headers: {
        'Cache-Control': 'no-store, must-revalidate',
      },
    });
  } catch (error) {
    console.error('Error fetching spaces:', error);
    // Return mock data as fallback
    return NextResponse.json(mockSpaces, {
      headers: {
        'Cache-Control': 'no-store, must-revalidate',
      },
    });
  }
}
