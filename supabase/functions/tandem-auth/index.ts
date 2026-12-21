// TANDEM — connexions longue durée au bracelet (Google Health) et à Strava.
// Le jeton de renouvellement et les secrets restent ici, côté serveur :
// le téléphone ne reçoit que des jetons d'accès courts, renouvelés automatiquement.
// Une connexion se fait donc une seule fois, même si le téléphone change.
//
// Secrets (Supabase → Edge Functions → Secrets) :
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
//   STRAVA_CLIENT_ID_ISAAC, STRAVA_CLIENT_SECRET_ISAAC
//   STRAVA_CLIENT_ID_JUSTINE, STRAVA_CLIENT_SECRET_JUSTINE
import { createClient } from 'jsr:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const env = (k: string) => Deno.env.get(k) ?? '';
const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });

function creds(provider: string, player: string) {
  if (provider === 'google') return { id: env('GOOGLE_CLIENT_ID'), secret: env('GOOGLE_CLIENT_SECRET'), url: 'https://oauth2.googleapis.com/token' };
  const P = player.toUpperCase();
  return { id: env('STRAVA_CLIENT_ID_' + P), secret: env('STRAVA_CLIENT_SECRET_' + P), url: 'https://www.strava.com/oauth/token' };
}

async function token(provider: string, player: string, params: Record<string, string>) {
  const c = creds(provider, player);
  if (!c.id || !c.secret) return { ok: false, status: 503, body: { error: 'not_configured' } };
  const r = await fetch(c.url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: c.id, client_secret: c.secret, ...params }) });
  const body = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, body };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const { action, provider, duo, player, code, redirect_uri } = await req.json().catch(() => ({}));
  if (!['google', 'strava'].includes(provider) || !['isaac', 'justine'].includes(player) || typeof duo !== 'string' || duo.length < 6 || duo.length > 40) {
    return json({ error: 'bad_request' }, 400);
  }
  const key = { duo, player, provider };

  if (action === 'exchange') {
    const t = await token(provider, player, provider === 'google'
      ? { grant_type: 'authorization_code', code: String(code ?? ''), redirect_uri: String(redirect_uri ?? '') }
      : { grant_type: 'authorization_code', code: String(code ?? '') });
    if (!t.ok) return json({ error: t.body.error_description ?? t.body.message ?? t.body.error ?? 'exchange_failed' }, t.status);
    const label = provider === 'strava' ? t.body.athlete?.firstname ?? null : null;
    if (t.body.refresh_token) {
      await db.from('tandem_tokens').upsert({ ...key, refresh: t.body.refresh_token, label, updated_at: new Date().toISOString() });
    }
    const exp = t.body.expires_at ? t.body.expires_at * 1000 : Date.now() + (t.body.expires_in ?? 3600) * 1000;
    return json({ access_token: t.body.access_token, expires_at: exp, label, stored: !!t.body.refresh_token });
  }

  if (action === 'access') {
    const { data } = await db.from('tandem_tokens').select('refresh, label').match(key).maybeSingle();
    if (!data) return json({ error: 'not_connected' }, 404);
    const t = await token(provider, player, { grant_type: 'refresh_token', refresh_token: data.refresh });
    if (!t.ok) {
      if (t.status === 400 || t.status === 401) { await db.from('tandem_tokens').delete().match(key); return json({ error: 'reconnect' }, 401); }
      return json({ error: 'refresh_failed' }, 502);
    }
    // Strava renouvelle aussi le jeton de renouvellement : on garde le dernier
    if (t.body.refresh_token && t.body.refresh_token !== data.refresh) {
      await db.from('tandem_tokens').update({ refresh: t.body.refresh_token, updated_at: new Date().toISOString() }).match(key);
    }
    const exp = t.body.expires_at ? t.body.expires_at * 1000 : Date.now() + (t.body.expires_in ?? 3600) * 1000;
    return json({ access_token: t.body.access_token, expires_at: exp, label: data.label });
  }

  if (action === 'disconnect') {
    await db.from('tandem_tokens').delete().match(key);
    return json({ ok: true });
  }
  return json({ error: 'bad_action' }, 400);
});
