import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import handler from '../../api/skill-analysis';

const url = 'https://patchclub.example/api/skill-analysis';
const request = (body: string, signedIn = true) => new Request(url, {
  method: 'POST',
  headers: signedIn ? { authorization: 'Bearer test-token', 'content-type': 'application/json' } : {},
  body,
});

describe('production skill analysis function', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'test-publishable-key');
    vi.stubEnv('GROQ_API_KEY', 'test-groq-key');
    vi.stubEnv('GROQ_MODEL', '');
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('requires configuration and a signed-in caller', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect((await handler(request('{}', false))).status).toBe(401);
    vi.stubEnv('GROQ_API_KEY', '');
    expect((await handler(request('{}'))).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('checks the session and forwards valid requirements to Groq', async () => {
    const roles = [{ roleName: 'Backend developer', skillsNeeded: ['PostgreSQL'], description: 'Design the database' }];
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: 'user' }))
      .mockResolvedValueOnce(Response.json({ choices: [{ message: { content: JSON.stringify({ roles }) } }] }));
    vi.stubGlobal('fetch', fetchMock);
    const response = await handler(request(JSON.stringify({ description: 'A database-backed app', stack: ['React'] })));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ roles });
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(fetchMock.mock.calls[0][0]).toBe('https://example.supabase.co/auth/v1/user');
    expect(fetchMock.mock.calls[1][0]).toBe('https://api.groq.com/openai/v1/chat/completions');
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toMatchObject({ model: 'openai/gpt-oss-20b', reasoning_effort: 'low', max_completion_tokens: 1200 });
  });

  it('rejects malformed requests and reports upstream failure without leaking response contents', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: 'user' }))
      .mockResolvedValueOnce(Response.json({ id: 'user' }))
      .mockResolvedValueOnce(new Response('private upstream payload', { status: 429 }));
    vi.stubGlobal('fetch', fetchMock);
    expect((await handler(request('invalid json'))).status).toBe(400);
    const response = await handler(request(JSON.stringify({ description: 'A project', stack: [] })));
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: 'AI analysis is temporarily unavailable' });
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining('groq_upstream_error'));
    expect(console.error).not.toHaveBeenCalledWith(expect.stringContaining('private upstream payload'));
  });
});
