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

// Mock data for local development
const mockSpaces = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  number: String(i + 1).padStart(3, '0'),
  price: 5 + i * 5,
  status: i < 3 ? 'claimed' : 'available',
  owner_name: i === 0 ? 'Acme Corp' : i === 4 ? 'TechStartup' : i === 12 ? 'Creative Studio' : null,
  owner_link: i === 0 ? 'https://acme.example.com' : i === 4 ? 'https://techstartup.example.com' : i === 12 ? 'https://creative.example.com' : null,
  owner_description: i === 0 ? 'Building the future of work' : i === 4 ? 'AI-powered productivity tools' : i === 12 ? 'Design and branding agency' : null,
  owner_icon: null,
  claimed_at: i < 3 ? '2026-11-30 06:11:54' : null,
}));

export async function GET(request: NextRequest) {
  try {
    // Get the Cloudflare D1 database binding
    const db = (request as unknown as { env: CloudflareEnv }).env?.DB;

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
