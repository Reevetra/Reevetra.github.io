/**
 * OAuth Worker for the journal app: ONLY exchanges a GitHub OAuth "code" for an access token.
 * It stores nothing and never sees your journal. All data goes browser <-> api.github.com.
 *
 *   POST /token   body: { code }   ->  { access_token, scope } | { error }
 *   GET  /health
 *
 * Bindings (set in wrangler.toml / dashboard):
 *   GITHUB_CLIENT_ID      (var)
 *   GITHUB_CLIENT_SECRET  (secret)
 *   ALLOWED_ORIGIN        (var)  e.g. https://YOUR-USERNAME.github.io  (comma-separate to add http://localhost:8000)
 */
const CODE_RE = /^[A-Za-z0-9_-]{10,64}$/;

function cors(env, req) {
  const list = String(env.ALLOWED_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
  const o = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': list.includes(o) ? o : (list[0] || ''),
    'Vary': 'Origin',
    'Access-Control-Allow-Methods': 'POST,GET,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
}
const reply = (env, req, obj, status = 200) => new Response(JSON.stringify(obj), {
  status,
  headers: { ...cors(env, req), 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env, req) });
    if (url.pathname === '/health') return reply(env, req, { ok: true, configured: !!(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET), has_client_id: !!env.GITHUB_CLIENT_ID, has_secret: !!env.GITHUB_CLIENT_SECRET, has_origin: !!env.ALLOWED_ORIGIN, client_id: env.GITHUB_CLIENT_ID || '' });

    if (url.pathname === '/token' && req.method === 'POST') {
      const list = String(env.ALLOWED_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
      if (!list.includes(req.headers.get('Origin') || '')) return reply(env, req, { error: 'Origin not allowed' }, 403);
      if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return reply(env, req, { error: 'Worker is not configured' }, 500);

      let body; try { body = await req.json(); } catch (e) { return reply(env, req, { error: 'Bad JSON' }, 400); }
      const code = String((body && body.code) || '');
      if (!CODE_RE.test(code)) return reply(env, req, { error: 'Invalid code' }, 400);

      const r = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'journal-oauth-worker' },
        body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code }),
      });
      const j = await r.json().catch(() => ({}));
      if (!j.access_token) return reply(env, req, { error: j.error_description || j.error || 'GitHub refused the code' }, 400);
      return reply(env, req, { access_token: j.access_token, scope: j.scope || '' });
    }
    return reply(env, req, { error: 'Not found' }, 404);
  },
};
