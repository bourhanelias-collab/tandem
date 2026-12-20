// ─────────────────────────────────────────────────────────────
// PAS À PAS — données locales (restent sur le téléphone)
// ─────────────────────────────────────────────────────────────
import { PEOPLE, planFor, weekGoal, buildSession, buildBike, walkMinutes, sessionMinutes, KINDS } from './data.js';

const KEY = 'pasapas:v1';
const pad = (n) => String(n).padStart(2, '0');
export const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => ymd(new Date());
export const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
export const dayNum = (s = today()) => ((parse(s).getDay() + 6) % 7) + 1; // 1 = lundi
export const weekStart = (s = today()) => addDays(s, 1 - dayNum(s));
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);

const fresh = () => ({
  v: 1, me: null, profile: null, start: null, level: 2, pain: false,
  weights: [], sleep: {}, hr: [], logs: [],
  days: [6, 7], variable: false, weekDays: {},
  reminders: { session: { on: true, time: '19:00', timeWe: '10:30' }, bed: { on: true, time: '22:30' }, weigh: { on: true, day: 7, time: '09:30' }, nudge: { on: true } },
  voice: true, family: '', partner: null, inboxSeen: 0, pushOn: false, tipSeen: 0, coach: {}, badVideos: [],
});

let state;
try { state = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { state = fresh(); }
const listeners = new Set();
export const get = () => state;
export function update(fn) { fn(state); save(); listeners.forEach((l) => l(state)); }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
export const onChange = (fn) => listeners.add(fn);
export function reset() { localStorage.removeItem(KEY); state = fresh(); }

// ── Profil ────────────────────────────────────────────────────
export function choose(who) {
  update((s) => {
    s.me = who;
    const d = PEOPLE[who].defaults;
    s.profile = { first: PEOPLE[who].name, last: '', age: d.age, height: d.height, knees: d.knees, watch: d.watch, goal: null };
    s.start = weekStart();
    s.days = [...d.days]; s.variable = d.variable;
    s.reminders.session.time = d.time; s.reminders.session.timeWe = d.timeWe;
  });
}
export const week = (s = state) => Math.max(1, Math.floor(daysBetween(s.start || today(), today()) / 7) + 1);

// ── Journal ───────────────────────────────────────────────────
export function log(entry) {
  const e = { id: Math.random().toString(36).slice(2, 9), d: today(), t: Date.now(), ...entry };
  update((s) => { s.logs.unshift(e); s.logs = s.logs.slice(0, 400); });
  return e;
}
export const logsOn = (d) => state.logs.filter((l) => l.d === d);
export function weekLogs(start = weekStart()) {
  const end = addDays(start, 6);
  return state.logs.filter((l) => l.d >= start && l.d <= end);
}
export const weekMinutes = (start) => weekLogs(start).reduce((a, l) => a + (l.min || 0), 0);
export const lastWeight = () => state.weights[state.weights.length - 1] || null;
export const firstWeight = () => state.weights[0] || null;
export function addWeight(kg) {
  update((s) => {
    const d = today();
    s.weights = s.weights.filter((w) => w.d !== d);
    s.weights.push({ d, kg: Math.round(kg * 10) / 10 });
    s.weights.sort((a, b) => a.d.localeCompare(b.d));
  });
}
export function addSleep(d, hours, q) { update((s) => (s.sleep[d] = { h: hours, q })); }
export function addHr(bpm) { update((s) => { s.hr = s.hr.filter((x) => x.d !== today()); s.hr.push({ d: today(), bpm }); }); }
export const daysSinceActive = () => { const l = state.logs[0]; return l ? daysBetween(l.d, today()) : 99; };

// ── Jours libres ──────────────────────────────────────────────
// Emploi du temps fixe (Maria) : s.days, modifiable semaine par semaine.
// Emploi du temps variable (Alaoui) : à renseigner chaque semaine (null = pas encore dit).
export function daysFor(ws = weekStart()) {
  const s = state;
  if (s.weekDays[ws]) return s.weekDays[ws];
  return s.variable ? null : s.days;
}
export function setWeekDays(ws, days) {
  update((s) => {
    s.weekDays[ws] = [...days].sort();
    const keep = Object.keys(s.weekDays).sort().slice(-6);
    s.weekDays = Object.fromEntries(keep.map((k) => [k, s.weekDays[k]]));
  });
}
export function freeToday() {
  const ws = weekStart(), d = dayNum();
  setWeekDays(ws, [...new Set([...(daysFor(ws) || []), d])]);
}

// ── Programme du jour ─────────────────────────────────────────
export function todayPlan(d = today()) {
  const s = state;
  const kind = planFor(dayNum(d), daysFor(weekStart(d)) || [], week());
  const opts = { who: s.me, week: week(), level: s.level, knees: s.profile?.knees, pain: s.pain };
  if (kind === 'rest') return { kind, title: KINDS.rest.title, minutes: 10 };
  if (kind === 'walk') return { kind, title: KINDS.walk.title, minutes: walkMinutes(s.me, week(), s.profile?.knees) };
  const sess = kind === 'bike' ? buildBike(opts) : buildSession(kind, opts);
  return { kind, title: sess.title, minutes: sessionMinutes(sess), session: sess };
}
export function session(kind) {
  const s = state;
  const opts = { who: s.me, week: week(), level: s.level, knees: s.profile?.knees, pain: s.pain };
  if (kind === 'walk') return { kind, title: KINDS.walk.title, minutes: walkMinutes(s.me, week(), s.profile?.knees) };
  if (kind === 'homewalk') return { kind, title: KINDS.homewalk.title, minutes: 20 };
  const sess = kind === 'bike' ? buildBike(opts) : buildSession(kind, opts);
  return { kind, title: sess.title, minutes: sessionMinutes(sess), session: sess };
}
// Objectif réaliste : dépend du nombre de jours libres
export const goal = () => { const n = (daysFor() || [1, 2]).length; return Math.min(weekGoal(week()), 30 + n * 35); };
export const strengthThisWeek = () => weekLogs().filter((l) => l.kind === 'legs' || l.kind === 'upper').length;

// Après une séance : on ajuste doucement le niveau
export function feedback(feel, pain) {
  update((s) => {
    if (feel === 'easy') s.level = Math.min(5, s.level + 1);
    if (feel === 'hard') s.level = Math.max(1, s.level - 1);
    if (pain != null) s.pain = pain;
  });
}

// Résumé envoyé à l'autre téléphone et au serveur de rappels
export function summary() {
  const s = state, t = today();
  const lw = lastWeight();
  return {
    name: s.profile?.first, week: week(), goal: goal(), weekMin: weekMinutes(),
    todayTitle: todayPlan().title, todayKind: todayPlan().kind,
    doneToday: logsOn(t).map((l) => ({ kind: l.kind, min: l.min })),
    lastActive: s.logs[0]?.d || null, lastWeigh: lw?.d || null,
    recent: s.logs.slice(0, 6).map((l) => ({ d: l.d, kind: l.kind, min: l.min, title: l.title })),
    sleepLast: s.sleep[t] || null,
    variable: !!s.variable, daysWeek: daysFor() ? weekStart() : null, nextSet: !!s.weekDays[addDays(weekStart(), 7)],
  };
}
