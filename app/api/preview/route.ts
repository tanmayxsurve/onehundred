import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json(
      { error: 'URL parameter is required' },
      { status: 400 }
    );
  }

  try {
    // Validate URL
    const targetUrl = new URL(url);

    // Fetch the website
    const response = await fetch(targetUrl.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; onehundred/1.0; +https://onehundred.dev)',
      },
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Extract metadata
    const getMetaContent = (selectors: string[]) => {
      for (const selector of selectors) {
        const content = $(selector).attr('content');
        if (content) return content;
      }
      return '';
    };

    // Name: Try Open Graph, Twitter, then title tag
    let name = getMetaContent([
      'meta[property="og:site_name"]',
      'meta[property="og:title"]',
      'meta[name="twitter:title"]',
    ]);

    if (!name) {
      name = $('title').text().trim();
    }

    // Fallback to domain name
    if (!name) {
      const host = targetUrl.hostname.replace(/^www\./, '');
      name = host.split('.')[0].replace(/^./, (c) => c.toUpperCase());
    }

    // Description: Try Open Graph, Twitter, then meta description
    const description = getMetaContent([
      'meta[property="og:description"]',
      'meta[name="twitter:description"]',
      'meta[name="description"]',
    ]);

    // Icon: Try various favicon locations
    let icon = '';

    // Check for icon in meta tags
    const iconSelectors = [
      'link[rel="icon"]',
      'link[rel="shortcut icon"]',
      'link[rel="apple-touch-icon"]',
      'meta[property="og:image"]',
      'meta[name="twitter:image"]',
    ];

    for (const selector of iconSelectors) {
      const href = $(selector).attr('href') || $(selector).attr('content');
      if (href) {
        // Convert relative URLs to absolute
        icon = new URL(href, targetUrl.origin).toString();
        break;
      }
    }

    // Fallback to /favicon.ico
    if (!icon) {
      icon = `${targetUrl.origin}/favicon.ico`;
    }

    return NextResponse.json({
      url: targetUrl.origin,
      name: name.substring(0, 100), // Limit length
      description: description.substring(0, 200), // Limit length
      icon,
    });

  } catch (error) {
    console.error('Preview error:', error);

    // Return fallback data on error
    try {
      const fallbackUrl = new URL(url);
      const host = fallbackUrl.hostname.replace(/^www\./, '');

      return NextResponse.json({
        url: fallbackUrl.origin,
        name: host.split('.')[0].replace(/^./, (c) => c.toUpperCase()),
        description: '',
        icon: `${fallbackUrl.origin}/favicon.ico`,
      });
    } catch {
      return NextResponse.json(
        { error: 'Invalid URL provided' },
        { status: 400 }
      );
    }
  }
}
