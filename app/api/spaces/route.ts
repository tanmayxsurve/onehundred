import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

interface CloudflareEnv {
  DB: D1Database;
}

interface D1Database {
  prepare(query: string): {
    all(): Promise<{ results: unknown[] }>;
  };
}

export async function GET(request: NextRequest) {
  try {
    // Get the Cloudflare D1 database binding
    const db = (request as unknown as { env: CloudflareEnv }).env?.DB;

    if (!db) {
      console.error('Database not available');
      return NextResponse.json(
        { error: 'Database not configured' },
        { status: 500 }
      );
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
    return NextResponse.json(
      { error: 'Failed to fetch spaces' },
      { status: 500 }
    );
  }
}
