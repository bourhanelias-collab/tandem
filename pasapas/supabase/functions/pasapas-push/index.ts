// PAS À PAS — envoi des rappels (Web Push)
// Appelée toutes les 5 min par pg_cron (action « tick »), et par l'app
// pour un encouragement (« cheer ») ou une notification d'essai (« test »).
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-cron-key', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const NAMES: Record<string, string> = { alaoui: 'Alaoui', maria: 'Maria' };

let secrets: Record<string, string> | null = null;
async function keys() {
  if (secrets) return secrets;
  const { data } = await db.from('pasapas_secrets').select('name,value');
  secrets = Object.fromEntries((data || []).map((r: { name: string; value: string }) => [r.name, r.value]));
  webpush.setVapidDetails('mailto:rappels@pasapas.app', secrets.vapid_public, secrets.vapid_private);
  return secrets;
}

type Row = { family: string; person: string; data: any; reminders: any; tz: string; sub: any; sent: any; inbox: any[] };

async function send(row: Row, title: string, body: string, tag: string) {
  if (!row.sub) return false;
  try {
    await webpush.sendNotification(row.sub, JSON.stringify({ title, body, tag, url: './' }), { TTL: 3600, urgency: 'normal' });
    return true;
  } catch (e: any) {
    if (e?.statusCode === 404 || e?.statusCode === 410) await db.from('pasapas_members').update({ sub: null }).eq('family', row.family).eq('person', row.person);
    console.warn('push', row.person, e?.statusCode, e?.body);
    return false;
  }
}

// Heure locale de la personne
function local(tz: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  const dow = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday) + 1;
  return { date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute, dow };
}
const toMin = (hhmm: string) => { const [h, m] = (hhmm || '0:0').split(':').map(Number); return h * 60 + m; };
const daysAgo = (a: string | null, b: string) => a ? Math.round((Date.parse(b) - Date.parse(a)) / 864e5) : 99;
const due = (now: number, at: string) => now >= toMin(at) && now < toMin(at) + 45;
const monday = (date: string, dow: number) => { const t = new Date(date + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() - (dow - 1)); return t.toISOString().slice(0, 10); };

async function tick() {
  await keys();
  const { data: rows } = await db.from('pasapas_members').select('*').not('sub', 'is', null);
  let n = 0;
  for (const row of (rows || []) as Row[]) {
    const r = row.reminders || {}, d = row.data || {}, sent = { ...(row.sent || {}) };
    const L = local(row.tz);
    const first = d.name || NAMES[row.person];
    const todo: [string, string, string][] = [];
    const done = (d.doneToday || []).length > 0 && d.lastActive === L.date;

    // Jours libres de cette semaine (sinon les jours habituels ; rien si l'emploi du temps est variable et pas encore donné)
    const ws = monday(L.date, L.dow);
    const free: number[] = r.session?.daysWeek === ws ? (r.session.days || []) : (r.session?.base || []);
    const at = L.dow >= 6 ? (r.session?.timeWe || r.session?.time) : r.session?.time;
    if (r.session?.on && free.includes(L.dow) && due(L.min, at) && sent.session !== L.date && !done)
      todo.push(['session', `C’est l’heure de bouger, ${first} 💪`, `Au programme : ${d.todayTitle || 'votre séance'}. Quelques minutes suffisent !`]);
    if (r.bed?.on && due(L.min, r.bed.time) && sent.bed !== L.date)
      todo.push(['bed', 'Bientôt l’heure de dormir 🌙', 'On pose le téléphone, on éteint la télé… Une bonne nuit, c’est la moitié de la forme.']);
    if (r.weigh?.on && L.dow === (r.weigh.day || 7) && due(L.min, r.weigh.time) && sent.weigh !== L.date && daysAgo(d.lastWeigh, L.date) >= 5)
      todo.push(['weigh', 'Petite pesée de la semaine ⚖️', 'Le matin, avant le petit-déjeuner : un chiffre à noter dans l’app, et c’est tout.']);
    if (r.session?.variable && !d.nextSet && L.dow === 7 && due(L.min, '19:30') && sent.askdays !== L.date)
      todo.push(['askdays', `Votre planning de la semaine, ${first} ?`, 'Dites-moi en un appui quel(s) jour(s) vous serez libre : je prépare les séances.']);
    if (r.nudge?.on !== false && (free.includes(L.dow) || L.dow >= 6) && due(L.min, '11:00') && daysAgo(d.lastActive, L.date) >= 5 && daysAgo(sent.nudge || null, L.date) >= 4)
      todo.push(['nudge', `On reprend en douceur, ${first} ?`, 'Une marche de 10 minutes aujourd’hui, ce serait déjà très bien 🌿']);

    for (const [type, title, body] of todo) { sent[type] = L.date; if (await send(row, title, body, type)) n++; }
    if (todo.length) await db.from('pasapas_members').update({ sent }).eq('family', row.family).eq('person', row.person);
  }
  return n;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const body = await req.json().catch(() => ({}));
    const k = await keys();
    if (body.action === 'tick') {
      if (req.headers.get('x-cron-key') !== k.cron_key) return json({ error: 'forbidden' }, 403);
      return json({ sent: await tick() });
    }
    const family = String(body.family || ''), person = String(body.person || '');
    if (family.length < 6 || !NAMES[person]) return json({ error: 'bad request' }, 400);
    if (body.action === 'test') {
      const { data } = await db.from('pasapas_members').select('*').eq('family', family).eq('person', person).maybeSingle();
      if (!data?.sub) return json({ ok: false, reason: 'no-sub' });
      return json({ ok: await send(data as Row, 'Les rappels fonctionnent ✓', 'Vous recevrez ici vos rappels de séance, de pesée et de coucher.', 'test') });
    }
    if (body.action === 'cheer') {
      const to = person === 'alaoui' ? 'maria' : 'alaoui';
      const { data } = await db.from('pasapas_members').select('*').eq('family', family).eq('person', to).maybeSingle();
      if (!data) return json({ ok: false, reason: 'no-partner' });
      const inbox = [{ from: person, t: Date.now(), text: String(body.text || '').slice(0, 120) }, ...((data as Row).inbox || [])].slice(0, 20);
      await db.from('pasapas_members').update({ inbox }).eq('family', family).eq('person', to);
      const ok = await send(data as Row, `💛 ${NAMES[person]} vous encourage`, body.text ? String(body.text).slice(0, 120) : 'Allez, on bouge ensemble aujourd’hui !', 'cheer');
      return json({ ok });
    }
    return json({ error: 'unknown action' }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: String(e) }, 500);
  }
});
