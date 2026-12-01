export async function onRequest(context: any) {
  const { request } = context;

  // Handle CORS preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  if (request.method !== 'GET') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }

  const url = new URL(request.url);
  const targetUrl = url.searchParams.get('url');

  if (!targetUrl) {
    return new Response(JSON.stringify({ error: 'URL parameter is required' }), {
      status: 400,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }

  try {
    // Validate URL
    const parsedUrl = new URL(targetUrl);

    // Fetch the website
    const response = await fetch(parsedUrl.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; onehundred/1.0; +https://onehundred.dev)',
      },
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status}`);
    }

    const html = await response.text();

    // Simple regex-based metadata extraction (cheerio is not available in Cloudflare Workers)
    const getMetaContent = (pattern: RegExp): string => {
      const match = html.match(pattern);
      return match ? match[1] : '';
    };

    // Extract name
    let name =
      getMetaContent(/<meta\s+property="og:site_name"\s+content="([^"]+)"/i) ||
      getMetaContent(/<meta\s+property="og:title"\s+content="([^"]+)"/i) ||
      getMetaContent(/<meta\s+name="twitter:title"\s+content="([^"]+)"/i) ||
      getMetaContent(/<title>([^<]+)<\/title>/i);

    // Fallback to domain name
    if (!name) {
      const host = parsedUrl.hostname.replace(/^www\./, '');
      name = host.split('.')[0].replace(/^./, (c) => c.toUpperCase());
    }

    // Extract description
    const description =
      getMetaContent(/<meta\s+property="og:description"\s+content="([^"]+)"/i) ||
      getMetaContent(/<meta\s+name="twitter:description"\s+content="([^"]+)"/i) ||
      getMetaContent(/<meta\s+name="description"\s+content="([^"]+)"/i);

    // Extract icon
    let icon =
      getMetaContent(/<link\s+rel="icon"\s+href="([^"]+)"/i) ||
      getMetaContent(/<link\s+rel="shortcut icon"\s+href="([^"]+)"/i) ||
      getMetaContent(/<link\s+rel="apple-touch-icon"\s+href="([^"]+)"/i) ||
      getMetaContent(/<meta\s+property="og:image"\s+content="([^"]+)"/i) ||
      getMetaContent(/<meta\s+name="twitter:image"\s+content="([^"]+)"/i);

    // Convert relative URLs to absolute
    if (icon && !icon.startsWith('http')) {
      icon = new URL(icon, parsedUrl.origin).toString();
    }

    // Fallback to /favicon.ico
    if (!icon) {
      icon = `${parsedUrl.origin}/favicon.ico`;
    }

    return new Response(
      JSON.stringify({
        url: parsedUrl.origin,
        name: name.substring(0, 100).trim(),
        description: description.substring(0, 200).trim(),
        icon,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  } catch (error) {
    console.error('Preview error:', error);

    // Return fallback data on error
    try {
      const fallbackUrl = new URL(targetUrl);
      const host = fallbackUrl.hostname.replace(/^www\./, '');

      return new Response(
        JSON.stringify({
          url: fallbackUrl.origin,
          name: host.split('.')[0].replace(/^./, (c) => c.toUpperCase()),
          description: '',
          icon: `${fallbackUrl.origin}/favicon.ico`,
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        }
      );
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid URL provided' }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }
  }
}
