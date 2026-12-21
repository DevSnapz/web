import assert from 'node:assert/strict';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const publicKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const site = process.env.PRODUCTION_URL;
assert(supabaseUrl && publicKey, 'Set the Supabase URL and publishable key');

const headers = { apikey: publicKey, 'content-type': 'application/json' };
const request = (url, options = {}) => fetch(url, { ...options, signal: AbortSignal.timeout(15000) });
const api = (path, options = {}) => request(new URL(path, supabaseUrl), { headers, ...options });

const profile = await api('/rest/v1/profiles?select=id,handle,username_set,github_username,gitlab_username,show_github_contributions,show_gitlab_contributions&limit=0');
assert.equal(profile.status, 200, 'Profile schema is unavailable');
const projects = await api('/rest/v1/projects?select=*,open_roles(*),contribute_issues(*),guidance_topics(*,guidance_replies(*)),sponsorship_tiers(*),sponsors(*),project_stars(user_id)&limit=0');
assert.equal(projects.status, 200, 'Project relationships are unavailable');
const applications = await api('/rest/v1/collaborator_applications?select=id&limit=1');
assert([200, 401, 403].includes(applications.status), 'Application endpoint is unavailable');
if (applications.ok) assert.equal((await applications.json()).length, 0, 'Anonymous applications must remain private');
console.log('PASS: database tables, profile columns, project relationships and private application access');

// Anonymous RPC calls must be rejected before any mutation can occur.
const rpcBodies = {
  publish_project: { project_data: {}, roles_data: [], issues_data: [], tiers_data: [] },
  review_application: { application_id: 'nonexistent-readiness-probe', decision: 'declined' },
  claim_starter_task: { issue_id: 'nonexistent-readiness-probe' },
};
for (const [name, body] of Object.entries(rpcBodies)) {
  const response = await api(`/rest/v1/rpc/${name}`, { method: 'POST', body: JSON.stringify(body) });
  assert([401, 403].includes(response.status), `${name} must reject anonymous callers`);
  assert.equal((await response.json()).code, '42501', `${name} must restrict function execution`);
}
console.log('PASS: transactional collaboration RPCs reject anonymous callers');

const hosts = { github: 'github.com', gitlab: 'gitlab.com', bitbucket: 'bitbucket.org' };
const settings = await api('/auth/v1/settings');
assert.equal(settings.status, 200, 'Auth settings unavailable');
const providers = (await settings.json()).external;
for (const [provider, host] of Object.entries(hosts)) {
  assert.equal(providers[provider], true, `${provider} OAuth is disabled`);
  const query = new URLSearchParams({ provider, ...(site ? { redirect_to: new URL('/', site).href } : {}) });
  const response = await api(`/auth/v1/authorize?${query}`, { redirect: 'manual' });
  assert.equal(response.status, 302, `${provider} OAuth redirect unavailable`);
  assert.equal(new URL(response.headers.get('location')).hostname, host, `${provider} OAuth redirected to an unexpected host`);
  console.log(`PASS: ${provider} OAuth authorization redirect`);
}

if (site) {
  for (const path of ['/', '/explore', '/profile']) {
    const response = await request(new URL(path, site));
    assert.equal(response.status, 200, `Site route ${path} failed`);
    assert.match(response.headers.get('content-type') || '', /text\/html/, `Site route ${path} did not serve the SPA`);
  }
  console.log('PASS: production SPA routes');
  const response = await request(new URL('/api/skill-analysis', site), {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}',
  });
  assert.equal(response.status, 401, 'AI endpoint must be configured and require authentication');
  console.log('PASS: configured AI endpoint requires authentication');
} else {
  console.log('Set PRODUCTION_URL to include deployed site and AI endpoint checks.');
}
