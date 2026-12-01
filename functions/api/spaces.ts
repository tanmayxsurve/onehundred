export async function onRequest(context: any) {
  const { request, env } = context;

  if (request.method !== 'GET') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    // Get the Cloudflare D1 database binding
    const db = env.DB;

    if (!db) {
      console.error('Database not available');
      return new Response(JSON.stringify({ error: 'Database not configured' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Fetch all spaces from the database
    const result = await db.prepare('SELECT * FROM spaces ORDER BY id ASC').all();
    const spaces = result.results || [];

    return new Response(JSON.stringify(spaces), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, must-revalidate',
      },
    });
  } catch (error) {
    console.error('Error fetching spaces:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch spaces', details: String(error) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
