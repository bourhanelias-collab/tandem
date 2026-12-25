// ─────────────────────────────────────────────────────────────
// TANDEM — connexions : Fitbit (OAuth PKCE), Strava, synchro duo
// ─────────────────────────────────────────────────────────────
import { CONFIG } from '../config.js';
import * as store from './store.js';
import { other } from './data.js';

const REDIRECT = location.origin + location.pathname.replace(/index\.html$/, ''); // toujours …/tandem/
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const stravaId = () => (CONFIG.STRAVA_CLIENT_IDS || {})[store.get().me] || '';
export const configured = {
  fitbit: () => !!CONFIG.GOOGLE_CLIENT_ID && !!CONFIG.SUPABASE_URL,
  strava: () => !!stravaId() && !!CONFIG.SUPABASE_URL,
  sync: () => !!CONFIG.SUPABASE_URL && !!CONFIG.SUPABASE_ANON_KEY,
};

// ═══ BRACELET GOOGLE FITBIT AIR → API Google Health ══════════
// Le bracelet se synchronise avec l'app Google Health ; TANDEM lit les
// données dans le cloud via l'API Google Health (OAuth Google, côté
// navigateur, sans secret). Doc : developers.google.com/health
const HEALTH = 'https://health.googleapis.com/v4/users/me/dataTypes/';
const SCOPES = [
  'https://www.googleapis.com/auth/googlehealth.activity_and_fitness.readonly',
  'https://www.googleapis.com/auth/googlehealth.sleep.readonly',
  'https://www.googleapis.com/auth/googlehealth.health_metrics_and_measurements.readonly',
].join(' ');

// ═══ Connexions longue durée ═════════════════════════════════
// On se connecte UNE fois : le serveur (fonction Supabase tandem-auth)
// garde le jeton de renouvellement et fournit des jetons d'accès frais.
// Rien à refaire ensuite, même après une réinstallation de l'app.
async function auth(body) {
  const s = store.get();
  const r = await fetch(CONFIG.SUPABASE_URL + '/functions/v1/tandem-auth', {
    method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CONFIG.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + CONFIG.SUPABASE_ANON_KEY },
    body: JSON.stringify({ duo: s.sync.duoCode, player: s.me, ...body }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || 'Connexion ' + r.status); e.code = j.error; e.reauth = j.error === 'reconnect' || j.error === 'not_connected'; throw e; }
  return j;
}
const CONN = { google: 'fitbit', strava: 'strava' };
const live = {};
export async function accessToken(provider) {
  const c = live[provider];
  if (c && Date.now() < c.exp - 60000) return c.token;
  let j;
  try { j = await auth({ action: 'access', provider }); }
  catch (e) { if (e.reauth) store.update((st) => (st.connections[CONN[provider]] = null)); throw e; }
  live[provider] = { token: j.access_token, exp: j.expires_at };
  store.update((st) => (st.connections[CONN[provider]] = { on: true, athlete: j.label || st.connections[CONN[provider]]?.athlete }));
  return j.access_token;
}
// Au démarrage : si une connexion existe déjà sur le serveur (autre téléphone, réinstallation), on la récupère
export async function restoreConnections() {
  const s = store.get();
  if (!s.sync.duoCode || !s.me || !configured.sync()) return;
  for (const p of ['google', 'strava']) {
    if (!s.connections[CONN[p]] && (p === 'google' ? configured.fitbit() : configured.strava())) await accessToken(p).catch(() => {});
  }
}
export const needsDuo = () => !store.get().sync.duoCode;

export function fitbitConnect() {
  const q = new URLSearchParams({
    client_id: CONFIG.GOOGLE_CLIENT_ID, redirect_uri: REDIRECT, response_type: 'code',
    scope: SCOPES, access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true', state: 'google',
  });
  location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + q;
}

async function healthList(type, filter, pageSize = 10000) {
  const access = await accessToken('google');
  const out = [];
  let token = '';
  do {
    const q = new URLSearchParams({ filter, pageSize: String(pageSize) });
    if (token) q.set('pageToken', token);
    const r = await fetch(HEALTH + type + '/dataPoints?' + q, { headers: { Authorization: 'Bearer ' + access, Accept: 'application/json' } });
    if (r.status === 401) { live.google = null; throw new Error('Google Health : accès refusé'); }
    if (!r.ok) throw new Error(`Google Health (${type}) : ${r.status}`);
    const j = await r.json();
    out.push(...(j.dataPoints || []));
    token = j.nextPageToken || '';
  } while (token && out.length < 50000);
  return out;
}

const civil = (c) => c?.date ? `${c.date.year}-${String(c.date.month).padStart(2, '0')}-${String(c.date.day).padStart(2, '0')}` : null;
const ymd = (d) => d ? `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}` : null;

// Dernière mesure de fréquence cardiaque envoyée par le bracelet (2 dernières heures, sinon 24 h)
async function latestHeartRate() {
  for (const h of [2, 24]) {
    const since = new Date(Date.now() - h * 36e5).toISOString();
    const pts = await healthList('heart-rate', `heart_rate.sample_time.physical_time >= "${since}"`);
    let last = null;
    pts.forEach((x) => {
      const t = Date.parse(x.heartRate?.sampleTime?.physicalTime), bpm = +x.heartRate?.beatsPerMinute;
      if (t && bpm && (!last || t > last.t)) last = { t, bpm };
    });
    if (last) return last;
  }
  return null;
}

// Récupère les N derniers jours : pas, minutes en zone active, FC repos, sommeil, courses
export async function fitbitSync(days = 7) {
  const s = store.get();
  const who = s.me;
  const start = store.addDays(store.today(), -(days - 1));
  const startZ = new Date(start + 'T00:00:00').toISOString();
  const failed = []; // une donnée en erreur n'empêche pas les autres, mais on le signale
  const settle = (label, p) => p.catch((e) => { if (e.reauth) throw e; console.warn(e); failed.push(label); return []; });
  const [steps, azm, rhr, sleep, exo, hr] = await Promise.all([
    settle('pas', healthList('steps', `steps.interval.civil_start_time >= "${start}"`)),
    settle('minutes actives', healthList('active-zone-minutes', `active_zone_minutes.interval.civil_start_time >= "${start}"`)),
    settle('cardio au repos', healthList('daily-resting-heart-rate', `daily_resting_heart_rate.date >= "${start}"`)),
    settle('sommeil', healthList('sleep', `sleep.interval.end_time >= "${startZ}"`, 25)),
    settle('courses', healthList('exercise', `exercise.interval.civil_start_time >= "${start}"`, 25)),
    settle('fréquence cardiaque', latestHeartRate()),
  ]);
  if (failed.length === 6) throw new Error('Google Health ne répond pas, réessaie plus tard');
  if (store.get().demo) store.clearDemo();
  store.update((st) => {
    const p = st.players[who];
    const day = (d) => (p.days[d] ||= {});
    const stepSum = {}, azmSum = {}, hourly = {};
    steps.forEach((x) => {
      const cs = x.steps?.interval?.civilStartTime, d = civil(cs);
      if (!d) return;
      stepSum[d] = (stepSum[d] || 0) + +x.steps.count;
      const hr = cs.time?.hours;
      if (hr != null) (hourly[d] ||= Array(24).fill(0))[hr] += +x.steps.count;
    });
    Object.entries(hourly).forEach(([d, v]) => (day(d).stepsH = v));
    azm.forEach((x) => { const d = civil(x.activeZoneMinutes?.interval?.civilStartTime); if (d) azmSum[d] = (azmSum[d] || 0) + +x.activeZoneMinutes.activeZoneMinutes; });
    Object.entries(stepSum).forEach(([d, v]) => (day(d).steps = v));
    Object.entries(azmSum).forEach(([d, v]) => (day(d).azm = v));
    rhr.forEach((x) => { const d = ymd(x.dailyRestingHeartRate?.date); if (d) day(d).rhr = +x.dailyRestingHeartRate.beatsPerMinute; });
    sleep.filter((x) => x.sleep?.metadata?.mainSleep !== false).forEach((x) => {
      const it = x.sleep.interval;
      const d = civil(it.civilEndTime) || it.endTime?.slice(0, 10);
      if (!d) return;
      const sm = x.sleep.summary || {};
      day(d).sleepMin = +(sm.minutesAsleep || 0);
      const st0 = new Date(it.startTime), en = new Date(it.endTime);
      let m = st0.getHours() * 60 + st0.getMinutes();
      if (m < 12 * 60) m += 24 * 60; // coucher après minuit
      day(d).bedtime = m;
      day(d).wake = en.getHours() * 60 + en.getMinutes();
      day(d).awakeMin = +(sm.minutesAwake || 0);
      day(d).fallAsleep = +(sm.minutesToFallAsleep || 0);
      // phases : profond / léger / paradoxal / éveillé (si le bracelet les fournit)
      const stg = {};
      (sm.stagesSummary || []).forEach((g) => { const k = { DEEP: 'deep', LIGHT: 'light', REM: 'rem', AWAKE: 'awake' }[g.type]; if (k) stg[k] = +g.minutes || 0; });
      if (Object.keys(stg).length) day(d).stages = stg;
      else delete day(d).stages;
    });
    exo.filter((x) => /RUN/i.test(x.exercise?.exerciseType || '')).forEach((x) => {
      const id = 'gh' + x.name.split('/').pop();
      if (p.runs.some((r) => r.id === id)) return;
      const km = (+x.exercise.metricsSummary?.distanceMillimeters || 0) / 1e6;
      if (km < 0.5) return;
      const startT = new Date(x.exercise.interval.startTime).getTime();
      p.runs.push({ id, date: civil(x.exercise.interval.civilStartTime) || store.today(new Date(startT)), start: startT, km, sec: parseInt(x.exercise.activeDuration) || 0, routeId: null, source: 'fitbit' });
      p.xp += Math.round(km * 25);
    });
    p.runs.sort((a, b) => b.start - a.start);
    if (hr?.t) p.hr = hr; // reste sur ce téléphone (non envoyé à la synchro duo)
    p.lastHealthSync = Date.now();
  });
  await pushSync().catch(() => {});
  return failed;
}

// ═══ STRAVA ══════════════════════════════════════════════════
// Chacun a sa propre « application API » Strava (Strava limite chaque
// application à un seul athlète tant qu'elle n'est pas validée).
export function stravaConnect() {
  const q = new URLSearchParams({
    client_id: stravaId(), response_type: 'code', redirect_uri: REDIRECT,
    approval_prompt: 'auto', scope: 'read,activity:read_all,activity:write', state: 'strava',
  });
  location.href = 'https://www.strava.com/oauth/mobile/authorize?' + q;
}
const stravaAuth = async () => 'Bearer ' + (await accessToken('strava'));

// Envoie une course enregistrée dans TANDEM vers Strava (fichier GPX)
export async function stravaUpload(run) {
  const auth = await stravaAuth();
  const fd = new FormData();
  fd.append('data_type', 'gpx');
  fd.append('activity_type', 'run');
  fd.append('name', run.routeName ? `${run.routeName} · TANDEM` : 'Footing TANDEM');
  fd.append('description', 'Enregistré avec TANDEM 🏃');
  fd.append('external_id', 'tandem-' + run.id);
  fd.append('file', new Blob([toGPX(run)], { type: 'application/gpx+xml' }), run.id + '.gpx');
  const r = await fetch('https://www.strava.com/api/v3/uploads', { method: 'POST', headers: { Authorization: auth }, body: fd });
  if (!r.ok) throw new Error('Envoi Strava : ' + r.status);
  return r.json();
}

// Importe les courses Strava récentes (ex. celles enregistrées par la montre)
export async function stravaImport(days = 14) {
  const auth = await stravaAuth();
  const after = Math.floor((Date.now() - days * 864e5) / 1000);
  const r = await fetch(`https://www.strava.com/api/v3/athlete/activities?after=${after}&per_page=50`, { headers: { Authorization: auth } });
  if (!r.ok) throw new Error('Strava ' + r.status);
  const list = await r.json();
  const s = store.get();
  if (s.demo) store.clearDemo();
  let added = 0;
  store.update((st) => {
    const p = st.players[st.me];
    list.filter((a) => a.type === 'Run' || a.sport_type === 'Run' || a.sport_type === 'TrailRun').forEach((a) => {
      if (a.external_id?.startsWith('tandem-')) return; // déjà dans TANDEM
      const id = 'st' + a.id;
      if (p.runs.some((x) => x.id === id)) return;
      p.runs.push({ id, date: a.start_date_local.slice(0, 10), start: new Date(a.start_date).getTime(), km: a.distance / 1000, sec: a.moving_time, routeId: null, source: 'strava' });
      p.xp += Math.round((a.distance / 1000) * 25);
      added++;
    });
    p.runs.sort((a, b) => b.start - a.start);
  });
  await pushSync();
  return added;
}

function toGPX(run) {
  const pts = (run.path || []).map((p) => `<trkpt lat="${p.lat}" lon="${p.lng}"><time>${new Date(p.t).toISOString()}</time></trkpt>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="TANDEM" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>TANDEM</name><type>running</type><trkseg>${pts}</trkseg></trk></gpx>`;
}

// ═══ Retour OAuth (Fitbit ou Strava) ═════════════════════════
export async function handleRedirect() {
  const q = new URLSearchParams(location.search);
  const code = q.get('code'), state = q.get('state'), err = q.get('error');
  if (!state || !(code || err)) return null;
  history.replaceState(null, '', REDIRECT);
  if (err) throw new Error(state === 'google' ? 'Connexion Google annulée' : 'Connexion Strava annulée');
  const provider = state === 'google' ? 'google' : state === 'strava' ? 'strava' : null;
  if (!provider) return null;
  const j = await auth({ action: 'exchange', provider, code, redirect_uri: REDIRECT });
  live[provider] = { token: j.access_token, exp: j.expires_at };
  store.update((s) => (s.connections[CONN[provider]] = { on: true, athlete: j.label || undefined }));
  if (provider === 'google') { await fitbitSync(14); return 'fitbit'; }
  await stravaImport(30).catch(() => {});
  return 'strava';
}

export async function disconnect(conn) {
  const provider = conn === 'fitbit' ? 'google' : 'strava';
  await auth({ action: 'disconnect', provider }).catch(() => {});
  live[provider] = null;
  store.update((s) => (s.connections[conn] = null));
}

// ═══ SYNCHRO DUO (Supabase REST) ═════════════════════════════
// Chaque téléphone publie le profil de son joueur + les défis ;
// il récupère celui de l'autre. Les deux partagent un « code duo ».
const sb = (path, opts = {}) => fetch(CONFIG.SUPABASE_URL + '/rest/v1/' + path, {
  ...opts,
  headers: { apikey: CONFIG.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + CONFIG.SUPABASE_ANON_KEY, 'Content-Type': 'application/json', ...(opts.headers || {}) },
});

export async function pushSync() {
  const s = store.get();
  if (!configured.sync() || !s.sync.duoCode || !s.me || s.demo) return;
  const p = s.players[s.me];
  const payload = { days: p.days, runs: p.runs.map(({ path, ...r }) => r), xp: p.xp, bonusXp: p.bonusXp || 0, goalsDone: p.goalsDone || {}, badges: p.badges, skin: p.skin, claimed: p.claimed };
  await sb('rpc/tandem_push', {
    method: 'POST',
    body: JSON.stringify({ p_duo: s.sync.duoCode, p_player: s.me, p_data: payload, p_challenges: s.challenges.filter((c) => c.from === s.me), p_feed: s.feed.filter((f) => f.who === s.me).slice(0, 20) }),
  });
}

export async function pullSync() {
  const s = store.get();
  if (!configured.sync() || !s.sync.duoCode || !s.me) return false;
  const r = await sb('rpc/tandem_pull', { method: 'POST', body: JSON.stringify({ p_duo: s.sync.duoCode, p_player: other(s.me) }) });
  if (!r.ok) return false;
  const [row] = await r.json();
  if (!row) return false;
  store.update((st) => {
    if (st.demo) return;
    const o = other(st.me);
    st.sync.lastBonus = store.applyTeamBonus(st, row.data);
    Object.assign(st.players[o], row.data);
    // défis : ceux lancés par l'autre viennent de son téléphone, en gardant nos statuts locaux
    const mine = st.challenges.filter((c) => c.from === st.me);
    st.challenges = [...mine, ...(row.challenges || [])].sort((a, b) => (a.created < b.created ? 1 : -1));
    const ownFeed = st.feed.filter((f) => f.who === st.me);
    st.feed = [...ownFeed, ...(row.feed || [])].sort((a, b) => b.t - a.t).slice(0, 40);
    st.sync.last = Date.now();
  });
  return true;
}

export async function syncNow() {
  await pushSync().catch(() => {});
  return pullSync().catch(() => false);
}
