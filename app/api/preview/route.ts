import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import { rateLimit, getRateLimitKey } from '@/lib/rate-limit';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  // Rate limiting: 20 requests per minute per IP (more lenient for preview)
  const key = getRateLimitKey(request);
  const limit = rateLimit(key, { maxRequests: 20, windowMs: 60000 });

  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: 429,
        headers: {
          'Retry-After': Math.ceil((limit.resetTime - Date.now()) / 1000).toString(),
        }
      }
    );
  }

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

    // SSRF Protection: Block internal/private IPs and non-HTTPS
    if (targetUrl.protocol !== 'https:') {
      return NextResponse.json(
        { error: 'Only HTTPS URLs are allowed' },
        { status: 400 }
      );
    }

    let hostname = targetUrl.hostname.toLowerCase();

    // Handle IPv4-mapped IPv6 addresses (e.g., ::ffff:127.0.0.1)
    if (hostname.startsWith('::ffff:')) {
      hostname = hostname.substring(7); // Extract IPv4 part
    }

    // Block localhost and private IP ranges
    const blockedHosts = [
      'localhost',
      '127.0.0.1',
      '0.0.0.0',
      '::1',
      '169.254.169.254', // AWS metadata endpoint
      '2600:1700:0:0:0:0:0:0',  // AWS IPv6 metadata
      'metadata.google.internal', // GCP metadata endpoint
      'instance-data.c.internal', // GCP alternative metadata
      'cloud.google.internal',    // GCP alternative metadata
    ];

    const blockedPrefixes = [
      '10.',           // Private network 10.0.0.0/8
      '172.16.',       // Private network 172.16.0.0/12
      '172.17.',
      '172.18.',
      '172.19.',
      '172.20.',
      '172.21.',
      '172.22.',
      '172.23.',
      '172.24.',
      '172.25.',
      '172.26.',
      '172.27.',
      '172.28.',
      '172.29.',
      '172.30.',
      '172.31.',
      '192.168.',      // Private network 192.168.0.0/16
      'fc00:',         // IPv6 private
      'fd00:',         // IPv6 private
      'fe80:',         // IPv6 link-local
      '100.64.',       // Carrier Grade NAT
    ];

    if (blockedHosts.includes(hostname) ||
        blockedPrefixes.some(prefix => hostname.startsWith(prefix))) {
      return NextResponse.json(
        { error: 'Access to internal/private networks is not allowed' },
        { status: 400 }
      );
    }

    // Fetch the website with timeout and size limit
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    const response = await fetch(targetUrl.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; onehundred/1.0; +https://one100.space)',
      },
      redirect: 'follow',
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // Verify response URL hasn't been redirected to a blocked IP (DNS rebinding prevention)
    const finalUrl = new URL(response.url);
    let finalHostname = finalUrl.hostname.toLowerCase();

    // Handle IPv4-mapped IPv6 addresses in final URL
    if (finalHostname.startsWith('::ffff:')) {
      finalHostname = finalHostname.substring(7);
    }

    if (blockedHosts.includes(finalHostname) ||
        blockedPrefixes.some(prefix => finalHostname.startsWith(prefix))) {
      return NextResponse.json(
        { error: 'Access to internal/private networks is not allowed' },
        { status: 400 }
      );
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status}`);
    }

    // Limit response size to 1MB to prevent DoS
    const contentLength = response.headers.get('content-length');
    if (contentLength && parseInt(contentLength) > 1024 * 1024) {
      throw new Error('Response too large');
    }

    const html = await response.text();

    // Additional size check after reading
    if (html.length > 1024 * 1024) {
      throw new Error('Response too large');
    }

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
