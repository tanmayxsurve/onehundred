export async function onRequest(context: any) {
  const { request, env } = context;

  // Handle CORS preflight
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }

  try {
    const body = await request.json();

    // Validate input
    if (!body.space || !body.url || !body.name) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    // Get the Cloudflare D1 database binding
    const db = env.DB;

    if (!db) {
      console.error('Database not available');
      return new Response(JSON.stringify({ error: 'Database not configured' }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    // Check if space is already claimed
    const existing = await db.prepare('SELECT * FROM spaces WHERE id = ?').bind(body.space).first();

    if (existing && existing.status === 'claimed') {
      return new Response(JSON.stringify({ error: 'Space already claimed' }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    // Update the space with owner information
    await db
      .prepare(
        `
      UPDATE spaces
      SET status = ?,
          owner_name = ?,
          owner_link = ?,
          owner_description = ?,
          owner_icon = ?,
          claimed_at = datetime('now')
      WHERE id = ?
    `
      )
      .bind('claimed', body.name, body.url, body.description, body.icon, body.space)
      .run();

    return new Response(
      JSON.stringify({
        success: true,
        space: body.space,
        message: 'Space claimed successfully',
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
    console.error('Checkout error:', error);
    return new Response(JSON.stringify({ error: 'Failed to process checkout', details: String(error) }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  }
}
