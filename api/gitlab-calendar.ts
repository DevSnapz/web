export const config = {
  runtime: 'edge',
};

/** Proxy GitLab's public annual contribution calendar JSON so browser CORS never blocks it. */
export default async function handler(req: Request): Promise<Response> {
  const { searchParams } = new URL(req.url);
  const rawUsername = (searchParams.get('username') || '').trim();
  const cleanUsername = rawUsername.replace(/[^a-zA-Z0-9._-]/g, '');

  if (!cleanUsername) {
    return new Response(JSON.stringify({ error: 'Missing GitLab username' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
  }

  try {
    const upstream = await fetch(
      `https://gitlab.com/users/${encodeURIComponent(cleanUsername)}/calendar.json`,
      {
        headers: {
          accept: 'application/json',
          'user-agent': 'PatchClub-Web/1.0',
        },
      }
    );

    if (!upstream.ok) {
      if (upstream.status >= 500 || upstream.status === 429) {
        console.error(JSON.stringify({ service: 'gitlab-calendar', reason: 'upstream_error', upstreamStatus: upstream.status }));
      }
      return new Response(
        JSON.stringify({ error: `GitLab returned ${upstream.status}` }),
        {
          status: upstream.status,
          headers: { 'content-type': 'application/json' },
        }
      );
    }

    const body = await upstream.text();
    return new Response(body, {
      status: 200,
      headers: {
        'content-type': 'application/json',
        'cache-control': 'public, s-maxage=900, stale-while-revalidate=3600',
      },
    });
  } catch {
    console.error(JSON.stringify({ service: 'gitlab-calendar', reason: 'request_failed' }));
    return new Response(JSON.stringify({ error: 'Failed to reach GitLab calendar' }), {
      status: 502,
      headers: { 'content-type': 'application/json' },
    });
  }
}
