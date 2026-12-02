/**
 * Backfill missing owner icons for claimed spaces
 * GET /api/backfill-icons
 */

import { NextRequest, NextResponse } from 'next/server';
import { getRequestContext } from '@cloudflare/next-on-pages';

export const runtime = 'edge';

async function fetchFavicon(url: string): Promise<string | null> {
  try {
    // Normalize URL
    const normalizedUrl = url.startsWith('http') ? url : `https://${url}`;
    const origin = new URL(normalizedUrl).origin;

    // Try multiple favicon patterns
    const patterns = [
      `${origin}/favicon.ico`,
      `${origin}/favicon.png`,
      `${origin}/apple-touch-icon.png`,
      `${origin}/icon.png`,
    ];

    for (const iconUrl of patterns) {
      try {
        const response = await fetch(iconUrl, {
          method: 'HEAD',
          signal: AbortSignal.timeout(3000)
        });

        if (response.ok) {
          console.log(`✓ Found icon for ${url}: ${iconUrl}`);
          return iconUrl;
        }
      } catch {
        continue;
      }
    }

    // Default to favicon.ico
    return `${origin}/favicon.ico`;
  } catch (error) {
    console.error(`Failed to fetch favicon for ${url}:`, error);
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    console.log('[Backfill] Starting icon backfill...');

    // Get D1 database binding
    const { env } = getRequestContext();
    const db = env.DB as D1Database;

    if (!db) {
      return NextResponse.json(
        { error: 'Database not configured' },
        { status: 500 }
      );
    }

    // Find all claimed spaces without icons
    const spaces = await db.prepare(`
      SELECT id, number, owner_name, owner_link, owner_icon
      FROM spaces
      WHERE status = 'claimed'
      AND (owner_icon IS NULL OR owner_icon = '')
      AND owner_link IS NOT NULL
    `).all();

    console.log(`[Backfill] Found ${spaces.results?.length || 0} spaces without icons`);

    if (!spaces.results || spaces.results.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No spaces need icon backfill',
        updated: 0
      });
    }

    const updates: any[] = [];

    // Fetch icons for each space
    for (const space of spaces.results) {
      const iconUrl = await fetchFavicon(space.owner_link as string);

      if (iconUrl) {
        await db.prepare(`
          UPDATE spaces
          SET owner_icon = ?
          WHERE id = ?
        `).bind(iconUrl, space.id).run();

        updates.push({
          id: space.id,
          number: space.number,
          name: space.owner_name,
          icon: iconUrl
        });

        console.log(`[Backfill] ✅ Updated space ${space.number} with icon: ${iconUrl}`);
      }
    }

    console.log(`[Backfill] ✅ Complete! Updated ${updates.length} spaces`);

    return NextResponse.json({
      success: true,
      message: `Successfully backfilled ${updates.length} icons`,
      updated: updates.length,
      spaces: updates
    });

  } catch (error) {
    console.error('[Backfill] Error:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Unknown error',
        success: false
      },
      { status: 500 }
    );
  }
}
