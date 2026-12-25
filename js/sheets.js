// ─────────────────────────────────────────────────────────────
// TANDEM — fiches détaillées : une journée, sommeil, pas, cœur,
// série, niveaux, passage de niveau
// ─────────────────────────────────────────────────────────────
import { PLAYERS, ROUTES, SKINS, RARITY, levelName, LEVEL_NAMES, unlockText } from './data.js';
import * as store from './store.js';
import { icon, blob, fmtNum, fmtSleep, fmtPace, fmtDur, sheet, confetti, haptic, toast, poke } from './ui.js';

let deps = {};
export const initSheets = (d) => (deps = d);

const S = () => store.get();
const ME = () => PLAYERS[S().me];
const look = (who = S().me) => { const sk = SKINS[S().players[who].skin] || SKINS.base; return { skin: sk, color: sk.color || PLAYERS[who].blob }; };
const longDate = (iso) => {
  const t = store.today();
  if (iso === t) return "Aujourd'hui";
  if (iso === store.addDays(t, -1)) return 'Hier';
  const s = new Date(iso + 'T12:00').toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long' });
  return s[0].toUpperCase() + s.slice(1);
};
const hm = (min) => (min == null ? '–' : `${Math.floor((min % 1440) / 60)}h${String(Math.round(min % 60)).padStart(2, '0')}`);
const lastDays = (n, end = store.today()) => Array.from({ length: n }, (_, i) => store.addDays(end, i - n + 1));
const fem = () => S().me === 'justine';
const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

// Histogramme : vals = [{ k: date, v, label }], goal = ligne d'objectif
function bars(vals, { max, goal, fmt = (v) => fmtNum(v), sel, color = 'var(--me)', unit = '' } = {}) {
  const m = max || Math.max(goal || 0, ...vals.map((x) => x.v), 1) * 1.08;
  return `<div class="chart" style="--goal:${goal ? goal / m : -1}">
    ${goal ? `<span class="goal-line"><em>${fmt(goal)}${unit}</em></span>` : ''}
    ${vals.map((x) => `<button class="bar ${x.k === sel ? 'sel' : ''} ${goal && x.v >= goal ? 'hit' : ''}" data-k="${x.k}" style="--h:${Math.min(1, x.v / m)};--c:${color}" aria-label="${x.label} : ${fmt(x.v)}${unit}"><i></i><span>${x.label}</span></button>`).join('')}
  </div>`;
}
const dayLabel = (iso) => ['D', 'L', 'M', 'M', 'J', 'V', 'S'][new Date(iso + 'T12:00').getDay()];

// ═══ Une journée ══════════════════════════════════════════════
export function daySheet(date) {
  const p = store.me(), d = p.days[date] || {};
  const quests = store.questsFor(date);
  const runs = p.runs.filter((r) => r.date === date);
  const done = quests.filter((q) => store.questProgress(p, q, date).done).length;
  sheet(`
    <div class="detail day-sheet">
      <span class="chip">${done >= 2 ? '🔥 Journée validée' : done ? `${done}/3 quêtes` : 'Journée calme'}</span>
      <h2>${longDate(date)}</h2>
      <div class="kpis">
        <button class="kpi" data-open="steps">${icon('foot', 18)}<b>${fmtNum(d.steps || 0)}</b><span>pas</span></button>
        <button class="kpi" data-open="sleep">${icon('moon', 18)}<b>${fmtSleep(d.sleepMin)}</b><span>sommeil</span></button>
        <button class="kpi" data-open="heart">${icon('heart', 18)}<b>${d.rhr || '–'}</b><span>bpm au repos</span></button>
        <button class="kpi" data-open="heart">${icon('bolt', 18)}<b>${d.azm || 0}</b><span>min actives</span></button>
      </div>
      ${d.sleepMin ? `<p class="line">${icon('moon', 15)} ${fem() ? 'Couchée' : 'Couché'} à <b>${hm(d.bedtime)}</b>${d.wake != null ? `, réveil à <b>${hm(d.wake)}</b>` : ''}</p>` : ''}
      <h3 class="sec-t">Quêtes</h3>
      <div class="mini-quests">${quests.map((q) => { const pr = store.questProgress(p, q, date); return `<div class="${pr.done ? 'done' : ''}">${icon(pr.done ? 'check' : q.icon, 16, pr.done ? 3 : 2)}<span>${q.label}</span><em>+${q.xp}</em></div>`; }).join('')}</div>
      <h3 class="sec-t">Courses</h3>
      ${runs.length ? `<div class="runs">${runs.map(deps.runRow).join('')}</div>` : '<p class="empty">Pas de course ce jour-là.</p>'}
    </div>`, {
    onMount: (w, close) => w.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => { close(); setTimeout(() => ({ steps: stepsSheet, sleep: sleepSheet, heart: heartSheet })[b.dataset.open](date), 250); })),
  });
}

// ═══ Sommeil ══════════════════════════════════════════════════
export function sleepSheet(sel = null) {
  const p = store.me();
  const days = lastDays(14);
  const withData = days.filter((k) => p.days[k]?.sleepMin);
  sel = sel && p.days[sel]?.sleepMin ? sel : withData.at(-1) || store.today();
  const render = (w) => {
    const d = p.days[sel] || {};
    const st = d.stages;
    const total = st ? st.deep + st.light + st.rem + (st.awake || 0) : 0;
    const seg = (k, label, color) => st && st[k] ? `<i style="flex:${st[k]};background:${color}" title="${label}"></i>` : '';
    const week = lastDays(7).map((k) => p.days[k]).filter((x) => x?.sleepMin);
    const beds = week.map((x) => x.bedtime).filter((x) => x != null);
    const spread = beds.length > 1 ? Math.sqrt(avg(beds.map((b) => (b - avg(beds)) ** 2))) : 0;
    w.querySelector('.sl-body').innerHTML = `
      <div class="night">
        <div><small>${longDate(sel)}</small><b>${fmtSleep(d.sleepMin)}</b><span>de sommeil</span></div>
        <div class="night-times"><span>${icon('moon', 14)} ${hm(d.bedtime)}</span><span>${icon('sun', 14)} ${hm(d.wake)}</span></div>
      </div>
      ${st ? `
      <div class="stages">${seg('deep', 'Profond', '#3B2DBF')}${seg('rem', 'Paradoxal', '#8C6CFF')}${seg('light', 'Léger', '#B9C2FF')}${seg('awake', 'Éveillé', '#FFB4A2')}</div>
      <div class="stage-legend">
        ${[['deep', 'Profond', '#3B2DBF', 'récupération physique'], ['rem', 'Paradoxal', '#8C6CFF', 'rêves, mémoire'], ['light', 'Léger', '#B9C2FF', ''], ['awake', 'Éveillé', '#FFB4A2', '']].map(([k, l, c, hint]) => `<div><i style="background:${c}"></i><b>${l}</b><span>${fmtSleep(st[k] || 0)} · ${Math.round(((st[k] || 0) / total) * 100)} %</span>${hint ? `<small>${hint}</small>` : ''}</div>`).join('')}
      </div>` : `<p class="muted">Les phases de sommeil (profond, paradoxal, léger) s'afficheront ici dès que le Fitbit Air sera connecté.</p>`}
      <div class="facts">
        ${d.fallAsleep != null ? `<div><b>${d.fallAsleep} min</b><span>pour s'endormir</span></div>` : ''}
        ${d.awakeMin != null ? `<div><b>${d.awakeMin} min</b><span>${fem() ? 'éveillée' : 'éveillé'} dans la nuit</span></div>` : ''}
        <div><b>${fmtSleep(avg(week.map((x) => x.sleepMin)))}</b><span>moyenne sur 7 nuits</span></div>
        <div><b>${beds.length ? hm(avg(beds)) : '–'}</b><span>coucher moyen</span></div>
        <div><b>${beds.length > 1 ? (spread < 30 ? 'Très régulier' : spread < 60 ? 'Assez régulier' : 'Irrégulier') : '–'}</b><span>heure de coucher</span></div>
      </div>`;
  };
  sheet(`
    <div class="detail sleep-sheet">
      <span class="chip">${icon('moon', 14)} Sommeil</span>
      <h2>Tes nuits</h2>
      ${bars(days.map((k) => ({ k, v: p.days[k]?.sleepMin || 0, label: dayLabel(k) })), { goal: 450, max: 600, fmt: fmtSleep, sel, color: '#8C6CFF' })}
      <p class="hint">Touche une barre pour voir la nuit · objectif 7 h 30</p>
      <div class="sl-body"></div>
    </div>`, {
    onMount: (w) => {
      render(w);
      w.querySelectorAll('.bar').forEach((b) => (b.onclick = () => { if (!p.days[b.dataset.k]?.sleepMin) return; sel = b.dataset.k; w.querySelectorAll('.bar').forEach((x) => x.classList.toggle('sel', x === b)); render(w); haptic(8); }));
    },
  });
}

// ═══ Pas ══════════════════════════════════════════════════════
export function stepsSheet(sel = null) {
  const p = store.me();
  const days = lastDays(14);
  sel = sel || store.today();
  const render = (w) => {
    const d = p.days[sel] || {};
    const week = lastDays(7).map((k) => p.days[k]?.steps || 0);
    const best = days.reduce((b, k) => ((p.days[k]?.steps || 0) > (p.days[b]?.steps || 0) ? k : b), days[0]);
    const H = d.stepsH;
    const nowH = new Date().getHours();
    w.querySelector('.st-body').innerHTML = `
      <div class="night"><div><small>${longDate(sel)}</small><b>${fmtNum(d.steps || 0)}</b><span>pas · ≈ ${((d.steps || 0) * 0.00075).toFixed(1)} km</span></div>
      <div class="night-times"><span>${(d.steps || 0) >= 10000 ? '🎯 Objectif atteint' : `encore ${fmtNum(10000 - (d.steps || 0))} pour 10 000`}</span></div></div>
      ${H ? `<h3 class="sec-t">Heure par heure</h3>
      <div class="hours">${H.map((v, i) => `<i style="--h:${Math.min(1, v / Math.max(...H, 1))}" class="${sel === store.today() && i > nowH ? 'future' : ''}"></i>`).join('')}</div>
      <div class="hours-l"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>24h</span></div>
      <p class="line">${icon('flame', 15)} Ton heure la plus active : <b>${H.indexOf(Math.max(...H))}h</b></p>` : '<p class="muted">Le détail heure par heure arrive avec le Fitbit Air.</p>'}
      <div class="facts">
        <div><b>${fmtNum(avg(week))}</b><span>pas par jour (7 j)</span></div>
        <div><b>${fmtNum(week.reduce((a, b) => a + b, 0))}</b><span>pas cette semaine</span></div>
        <div><b>${fmtNum(p.days[best]?.steps || 0)}</b><span>record · ${longDate(best).toLowerCase()}</span></div>
        <div><b>${week.filter((v) => v >= 10000).length}/7</b><span>jours à 10 000</span></div>
      </div>`;
  };
  sheet(`
    <div class="detail steps-sheet">
      <span class="chip">${icon('foot', 14)} Pas</span>
      <h2>Tes pas</h2>
      ${bars(days.map((k) => ({ k, v: p.days[k]?.steps || 0, label: dayLabel(k) })), { goal: 10000, sel })}
      <p class="hint">Touche une barre pour voir la journée</p>
      <div class="st-body"></div>
    </div>`, {
    onMount: (w) => {
      render(w);
      w.querySelectorAll('.bar').forEach((b) => (b.onclick = () => { sel = b.dataset.k; w.querySelectorAll('.bar').forEach((x) => x.classList.toggle('sel', x === b)); render(w); haptic(8); }));
    },
  });
}

// ═══ Cœur ═════════════════════════════════════════════════════
export function heartSheet() {
  const s = S(), p = store.me();
  const days = lastDays(14);
  const rhrs = days.map((k) => p.days[k]?.rhr).filter(Boolean);
  const first = avg(rhrs.slice(0, 7)), last = avg(rhrs.slice(-7));
  const trend = rhrs.length < 8 ? null : last < first - 0.5 ? 'down' : last > first + 1.5 ? 'up' : 'flat';
  const min = Math.min(...rhrs, 200), max = Math.max(...rhrs, 0);
  const lo = Math.max(30, min - 4), hi = max + 4;
  const pts = days.map((k, i) => { const v = p.days[k]?.rhr; return v ? `${(i / 13) * 100},${100 - ((v - lo) / (hi - lo)) * 100}` : null; }).filter(Boolean);
  const hr = p.hr && Date.now() - p.hr.t < 24 * 36e5 ? p.hr : null;
  const hrAt = hr ? (store.today(new Date(hr.t)) === store.today() ? '' : 'hier ') + new Date(hr.t).toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' }) : '';
  const synced = p.lastHealthSync ? new Date(p.lastHealthSync).toLocaleString('fr-BE', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : null;
  sheet(`
    <div class="detail heart-sheet">
      <span class="chip">${icon('heart', 14)} Cœur</span>
      <h2>Fréquence cardiaque</h2>
      <div class="night"><div><small>${hr ? `Dernière mesure · ${hrAt}` : 'Dernière mesure'}</small><b>${hr ? hr.bpm : '–'}</b><span>bpm · au repos : ${p.days[store.today()]?.rhr || '–'}</span></div>
        <button class="btn small go" data-refresh>${icon('sync', 15)} Actualiser</button></div>
      <p class="hint">${synced ? `Actualisé : ${synced}. Pour une mesure plus récente, ouvre d'abord l'app Google Health.` : s.connections.fitbit ? 'Pas encore synchronisé' : 'Bracelet pas encore connecté'}</p>
      ${pts.length > 1 ? `<svg class="line-chart" viewBox="-4 -8 108 116" preserveAspectRatio="none"><polyline points="${pts.join(' ')}" /></svg>
      <div class="lc-l"><span>${lo} bpm</span><span>il y a 14 jours → aujourd'hui</span><span>${hi} bpm</span></div>` : ''}
      <div class="facts">
        <div><b>${rhrs.length ? Math.round(last) : '–'} bpm</b><span>moyenne sur 7 jours</span></div>
        <div><b>${rhrs.length ? min : '–'} bpm</b><span>plus bas sur 14 jours</span></div>
        <div><b>${fmtNum(avg(lastDays(7).map((k) => p.days[k]?.azm || 0)))} min</b><span>en zone active par jour</span></div>
      </div>
      <p class="tip">${trend === 'down' ? '📉 Elle baisse depuis la semaine dernière : ton cœur s\'entraîne, continue comme ça.' : trend === 'up' ? '📈 Un peu plus haute que la semaine dernière : fatigue, stress ou petit rhume ? Une bonne nuit aide beaucoup.' : 'Une fréquence au repos qui baisse avec le temps, c\'est le signe d\'un cœur plus entraîné.'}</p>
    </div>`, {
    onMount: (w, close) => {
      w.querySelector('[data-refresh]').onclick = (e) => {
        if (!S().connections.fitbit) { close(); toast('Connecte d\'abord le Fitbit Air dans Profil'); return deps.go('me'); }
        const b = e.currentTarget;
        deps.syncFitbit(b).then(() => { if (w.isConnected) { close(); heartSheet(); } });
      };
    },
  });
}

// ═══ Série (la flamme) ════════════════════════════════════════
export function streakSheet() {
  const p = store.me();
  const t = store.today();
  const streak = store.streakOf(p);
  const days = lastDays(28);
  const ok = (k) => store.questsFor(k).filter((q) => store.questProgress(p, q, k).done).length;
  let best = 0, run = 0;
  lastDays(120).forEach((k) => { run = ok(k) >= 2 ? run + 1 : 0; best = Math.max(best, run); });
  const next = [7, 21].find((n) => n > streak);
  sheet(`
    <div class="detail streak-sheet">
      <div class="sk-head"><span class="sk-flame ${streak ? 'on' : ''}">${icon('flame', 40)}</span><div><b>${streak}</b><span>jour${streak > 1 ? 's' : ''} de série</span></div></div>
      <p class="tip">La flamme compte les jours d'affilée où tu boucles <b>au moins 2 quêtes sur 3</b>. La journée en cours ne la casse pas : tu as jusqu'à minuit.</p>
      <div class="cal">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x) => `<span class="cal-h">${x}</span>`).join('')}
        ${Array.from({ length: (new Date(days[0] + 'T12:00').getDay() + 6) % 7 }, () => '<span></span>').join('')}
        ${days.map((k) => { const n = ok(k); return `<button class="cal-d ${n >= 2 ? 'ok' : n ? 'meh' : ''} ${k === t ? 'today' : ''}" data-day="${k}">${n >= 2 ? icon('flame', 14) : new Date(k + 'T12:00').getDate()}</button>`; }).join('')}
      </div>
      <div class="facts">
        <div><b>${best} j</b><span>meilleure série</span></div>
        <div><b>${next ? next - streak + ' j' : '🏆'}</b><span>${next ? `avant le badge « ${next === 7 ? 'Inarrêtable' : 'Habitude d\'acier'} »` : 'tous les badges de série'}</span></div>
      </div>
    </div>`, {
    onMount: (w, close) => w.querySelectorAll('[data-day]').forEach((b) => (b.onclick = () => { close(); setTimeout(() => daySheet(b.dataset.day), 250); })),
  });
}

// ═══ Niveaux ══════════════════════════════════════════════════
const levelUnlocks = (n) => [
  ...ROUTES.filter((r) => r.level === n).map((r) => `${icon('map', 13)} ${r.name}`),
  ...Object.values(SKINS).filter((k) => k.unlock?.level === n).map((k) => `${icon('star', 13)} Look « ${k.name} »`),
];
export function levelsSheet() {
  const p = store.me();
  const lv = store.levelOf(p.xp);
  const N = LEVEL_NAMES.length;
  sheet(`
    <div class="detail lvl-sheet">
      <div class="lv-hero">${blob({ ...look(), size: 84, mood: 'fire' })}<div><small>Niveau ${lv.level}</small><b>${levelName(lv.level)}</b>
        <div class="pf-xp"><i style="width:${lv.pct * 100}%"></i></div><span>${fmtNum(lv.into)} / ${fmtNum(lv.span)} XP — encore ${fmtNum(lv.span - lv.into)} XP</span></div></div>
      <div class="lv-list">${Array.from({ length: N }, (_, i) => {
        const n = i + 1, st = n < lv.level ? 'past' : n === lv.level ? 'cur' : 'next';
        const un = levelUnlocks(n);
        return `<div class="lv ${st}"><span class="lv-n">${st === 'past' ? icon('check', 16, 3) : n}</span>
          <div><b>${levelName(n)}</b><small>${n === 1 ? 'Le début de l\'aventure' : `${fmtNum(store.xpForLevel(n))} XP`}</small>
          ${un.length ? `<p>${un.join(' · ')}</p>` : ''}</div>
          ${st === 'cur' ? '<em>Tu es ici</em>' : ''}</div>`;
      }).join('')}</div>
      <p class="hint">L'XP se gagne avec les quêtes, les courses, les parcours, les missions duo… et 30 % de l'XP gagnée par ${PLAYERS[store.get().me === 'isaac' ? 'justine' : 'isaac'].name}.</p>
    </div>`, {
    onMount: (w) => {
      w.querySelector('.lv.cur')?.scrollIntoView({ block: 'center' });
      w.querySelector('.lv-hero .blob')?.addEventListener('click', (e) => poke(e.currentTarget));
    },
  });
}

// ═══ Passage de niveau / nouveautés ═══════════════════════════
export function celebrate({ levelUp, badges = [], skins = [] }) {
  if (!levelUp && !badges.length && !skins.length) return;
  confetti(); haptic([30, 60, 30, 60, 60]);
  sheet(`
    <div class="detail levelup">
      ${levelUp ? `<span class="chip dark">Niveau ${levelUp.to}</span><h2>${levelName(levelUp.to)} !</h2>` : `<span class="chip">Nouveau</span><h2>Bien joué !</h2>`}
      <div class="lu-blob">${blob({ ...look(), size: 120, mood: 'fire' })}</div>
      ${levelUp?.routes.length ? `<h3 class="sec-t">Nouveaux parcours débloqués</h3>${levelUp.routes.map((r) => `<button class="lu-route" data-route="${r.id}"><b>${r.name}</b><span>${r.area} · ${r.km} km</span>${icon('chev', 18)}</button>`).join('')}` : ''}
      ${badges.length ? `<h3 class="sec-t">Badges</h3><div class="lu-chips">${badges.map((b) => `<span style="--c:${b.color}">${icon('star', 14)} ${b.name}</span>`).join('')}</div>` : ''}
      ${skins.length ? `<h3 class="sec-t">Nouveaux looks pour Bloop</h3><div class="lu-skins">${skins.map((k) => { const sk = SKINS[k]; return `<div>${blob({ skin: sk, color: sk.color || ME().blob, size: 64 })}<b>${sk.name}</b><small style="color:${RARITY[sk.rarity].color}">${RARITY[sk.rarity].label}</small></div>`; }).join('')}</div>` : ''}
      <button class="btn go" data-close>Trop bien</button>
    </div>`, {
    onMount: (w, close) => w.querySelectorAll('[data-route]').forEach((b) => (b.onclick = () => { close(); setTimeout(() => deps.routeSheet(b.dataset.route), 300); })),
  });
}

// ═══ Un look de Bloop ═════════════════════════════════════════
export function skinSheet(k) {
  const p = store.me(), sk = SKINS[k], owned = p.skins[k];
  sheet(`
    <div class="detail skin-sheet">
      <span class="chip" style="background:${RARITY[sk.rarity].color};color:#fff">${RARITY[sk.rarity].label}</span>
      <h2>${sk.name}</h2>
      <div class="lu-blob ${owned ? '' : 'locked'}">${blob({ skin: sk, color: sk.color || ME().blob, size: 140 })}</div>
      ${owned ? `<button class="btn go" data-wear ${p.skin === k ? 'disabled' : ''}>${p.skin === k ? 'Déjà porté' : 'Mettre ce look'}</button>`
        : `<p class="tip">${icon('lock', 15)} Se débloque : <b>${unlockText(sk.unlock)}</b></p>`}
    </div>`, {
    onMount: (w, close) => {
      w.querySelector('.lu-blob .blob').addEventListener('click', (e) => poke(e.currentTarget));
      w.querySelector('[data-wear]')?.addEventListener('click', () => { store.update((st) => (st.players[st.me].skin = k)); haptic(15); close(); deps.rerender(); });
    },
  });
}
