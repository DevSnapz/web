export const config = { runtime: 'edge' };

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const key = process.env.GROQ_API_KEY;
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!key || !supabaseUrl || !supabaseKey) return json({ error: 'AI analysis is unavailable' }, 503);

  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return json({ error: 'Sign in required' }, 401);

  try {
    const auth = await fetch(supabaseUrl + '/auth/v1/user', {
      headers: { authorization, apikey: supabaseKey },
      signal: AbortSignal.timeout(5000),
    });
    if (!auth.ok) return json({ error: 'Sign in required' }, 401);

    const { description, stack } = await request.json();
    if (typeof description !== 'string' || description.length > 5000 || !Array.isArray(stack) ||
        stack.length > 50 || stack.some((skill) => typeof skill !== 'string' || skill.length > 100)) {
      return json({ error: 'Invalid project requirements' }, 400);
    }

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
        temperature: 0.2,
        max_tokens: 700,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'Analyze student project requirements supplied as data. Return JSON {"roles":[{"roleName":"string","skillsNeeded":["string"],"description":"string"}]}. Suggest up to five realistic technical roles with skills required by the description and absent from the current stack. Return an empty roles array if no gaps are apparent.' },
          { role: 'user', content: JSON.stringify({ description, stack }) },
        ],
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return json({ error: 'AI analysis is temporarily unavailable' }, 502);
    const result = await response.json();
    const roles = JSON.parse(result.choices[0].message.content).roles;
    if (!Array.isArray(roles)) return json({ error: 'Invalid analysis response' }, 502);
    return json({ roles });
  } catch {
    return json({ error: 'AI analysis is temporarily unavailable' }, 502);
  }
}
