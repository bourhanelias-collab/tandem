// ─────────────────────────────────────────────────────────────
// PAS À PAS — synchro entre les deux téléphones + notifications
// ─────────────────────────────────────────────────────────────
import { CONFIG } from '../config.js';
import * as store from './store.js';
import { other } from './data.js';

const rpc = async (fn, body) => {
  const r = await fetch(`${CONFIG.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST', body: JSON.stringify(body),
    headers: { apikey: CONFIG.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + CONFIG.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
  });
  if (!r.ok) throw new Error('Synchro : ' + r.status);
  return r.status === 204 ? null : r.json().catch(() => null);
};
const fn = (body) => fetch(`${CONFIG.SUPABASE_URL}/functions/v1/pasapas-push`, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } }).then((r) => r.json());

// Code famille : arrive par le lien d'installation (?f=CODE), sinon créé sur place
export function ensureFamily() {
  const q = new URLSearchParams(location.search);
  const f = (q.get('f') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (f.length >= 6) {
    store.update((s) => (s.family = f));
    history.replaceState(null, '', location.pathname);
  } else if (!store.get().family) {
    const c = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const code = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => c[b % c.length]).join('');
    store.update((s) => (s.family = code));
  }
}

const tz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return 'Europe/Brussels'; } };
// days = jours libres de CETTE semaine (daysWeek), base = jours habituels (emploi du temps fixe)
const reminders = (s) => {
  const ws = store.weekStart(), cur = store.daysFor(ws);
  return { ...s.reminders, session: { ...s.reminders.session, days: cur || [], daysWeek: s.weekDays[ws] ? ws : null, base: s.variable ? [] : s.days, variable: !!s.variable } };
};

export async function push() {
  const s = store.get();
  if (!s.me || !s.family) return;
  await rpc('pasapas_save', { p_family: s.family, p_person: s.me, p_data: store.summary(), p_reminders: reminders(s), p_tz: tz() });
}
export async function pull() {
  const s = store.get();
  if (!s.me || !s.family) return null;
  const rows = await rpc('pasapas_load', { p_family: s.family });
  const mine = rows?.find((r) => r.person === s.me);
  const them = rows?.find((r) => r.person === other(s.me));
  store.update((st) => { st.partner = them ? { ...them.data, at: them.updated_at } : null; });
  const fresh = (mine?.inbox || []).filter((m) => m.t > (s.inboxSeen || 0));
  if (fresh.length) store.update((st) => (st.inboxSeen = fresh[0].t));
  return { cheers: fresh };
}
let busy = false;
export async function syncNow() {
  if (busy || !navigator.onLine) return null;
  busy = true;
  try { await push(); return await pull(); } catch (e) { console.warn(e); return null; } finally { busy = false; }
}

// ── Notifications (Web Push) ─────────────────────────────────
export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const b64 = (s) => { const p = '='.repeat((4 - (s.length % 4)) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, (c) => c.charCodeAt(0)); };
export async function enablePush() {
  if (!pushSupported()) throw new Error('Ce navigateur ne gère pas les notifications. Ouvrez l’app avec Chrome.');
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('Notifications refusées. Vous pouvez les autoriser dans les réglages du téléphone.');
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(CONFIG.VAPID_PUBLIC) });
  const s = store.get();
  await rpc('pasapas_subscribe', { p_family: s.family, p_person: s.me, p_sub: sub.toJSON() });
  store.update((st) => (st.pushOn = true));
  await push();
  return true;
}
// Vérifie au démarrage que l'abonnement est toujours là (et le renvoie au serveur)
export async function refreshPush() {
  const s = store.get();
  if (!pushSupported() || Notification.permission !== 'granted' || !s.family || !s.me) { if (s.pushOn && Notification?.permission !== 'granted') store.update((st) => (st.pushOn = false)); return; }
  try { await enablePush(); } catch {}
}
export const testPush = () => fn({ action: 'test', family: store.get().family, person: store.get().me });
export const cheer = (text) => fn({ action: 'cheer', family: store.get().family, person: store.get().me, text });
