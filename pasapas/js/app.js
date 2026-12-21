// ─────────────────────────────────────────────────────────────
// PAS À PAS — écrans et navigation
// ─────────────────────────────────────────────────────────────
import { PEOPLE, EX, KINDS, PHASES, phaseOf, TIPS, DAYS, DAYS_S, other, planFor, EFFORT, VIDEOS } from './data.js';
import * as store from './store.js';
import * as sync from './sync.js';
import * as player from './session.js';
import { still, animate } from './figure.js';
import { icon, avatar, $, h, esc, fmt1, fmtMin, fmtHours, haptic, toast, sheet, ring } from './ui.js';

const view = $('#view');
const S = () => store.get();
const ME = () => PEOPLE[S().me];
let tab = 'home';

// ═══ Démarrage ═══════════════════════════════════════════════
function boot() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  sync.ensureFamily();
  if (!S().me) return onboarding();
  start();
}
function start() {
  document.documentElement.style.setProperty('--me', ME().color);
  document.documentElement.style.setProperty('--me-soft', ME().soft);
  buildTabbar();
  go(location.hash.slice(1) || 'home');
  const refresh = () => sync.syncNow().then((r) => {
    if (!r) return;
    r.cheers.slice(0, 1).forEach((c) => { toast(`💛 <b>${PEOPLE[c.from].name}</b> vous encourage${c.text ? ' : « ' + esc(c.text) + ' »' : ' !'}`, 4500); haptic([20, 60, 20]); });
    if (tab === 'home') render();
  });
  refresh();
  sync.refreshPush();
  setInterval(refresh, 120000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { refresh(); render(); } });
  store.onChange(() => { clearTimeout(boot.t); boot.t = setTimeout(() => sync.push().catch(() => {}), 1500); });
}

// ═══ Premier lancement ════════════════════════════════════════
function onboarding() {
  document.querySelector('.tabbar')?.remove();
  view.innerHTML = '';
  const el = h(`
  <section class="onb">
    <div class="brand"><span class="logo">${icon('walk', 22, 2.4)}</span>Pas à pas</div>
    <h1>Bonjour !<br><span>Qui êtes-vous ?</span></h1>
    <div class="pick">
      ${['alaoui', 'maria'].map((w) => `<button class="pick-c" data-who="${w}" style="--c:${PEOPLE[w].soft}">${avatar(w, 132)}<b>${PEOPLE[w].name}</b><span class="go">${icon('arrow', 22)}</span></button>`).join('')}
    </div>
    <p class="onb-note">Un petit cadeau pour vous deux 💛<br>Chacun installe l’app sur son téléphone.</p>
  </section>`);
  view.appendChild(el);
  el.querySelectorAll('[data-who]').forEach((b) => (b.onclick = () => { haptic(20); store.choose(b.dataset.who); stepProfile(); }));
}

function stepper(name, val, { step = 1, min = 0, max = 300, unit = '', dec = 0 } = {}) {
  return `<div class="stepper" data-st="${name}" data-step="${step}" data-min="${min}" data-max="${max}" data-dec="${dec}">
    <button data-d="-1" aria-label="moins">${icon('minus', 26, 2.6)}</button>
    <div><b data-v>${dec ? fmt1(val) : val}</b><span>${unit}</span></div>
    <button data-d="1" aria-label="plus">${icon('plus', 26, 2.6)}</button></div>`;
}
function wireSteppers(root, vals) {
  root.querySelectorAll('.stepper').forEach((st) => {
    const k = st.dataset.st, step = +st.dataset.step, min = +st.dataset.min, max = +st.dataset.max, dec = +st.dataset.dec;
    const paint = () => (st.querySelector('[data-v]').textContent = dec ? fmt1(vals[k]) : vals[k]);
    let hold = null;
    st.querySelectorAll('[data-d]').forEach((b) => {
      const bump = () => { vals[k] = Math.round(Math.min(max, Math.max(min, vals[k] + step * +b.dataset.d)) * 10) / 10; paint(); haptic(6); };
      b.addEventListener('pointerdown', () => { bump(); hold = setTimeout(function rep() { bump(); hold = setTimeout(rep, 90); }, 450); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((e) => b.addEventListener(e, () => clearTimeout(hold)));
    });
  });
}

function stepProfile() {
  const s = S(), p = s.profile, d = ME().defaults;
  const vals = { age: p.age, height: p.height, weight: d.weight };
  view.innerHTML = '';
  const el = h(`
  <section class="onb form">
    <div class="onb-head">${avatar(s.me, 84)}<div><p class="kicker">Étape 1 sur 3</p><h1>Bonjour ${esc(p.first)} !</h1></div></div>
    <p class="lead">Quelques informations pour adapter les exercices. Vous pourrez tout changer plus tard.</p>
    <label class="field"><span>Prénom</span><input name="first" value="${esc(p.first)}" autocomplete="given-name"></label>
    <label class="field"><span>Nom</span><input name="last" value="${esc(p.last)}" placeholder="Facultatif" autocomplete="family-name"></label>
    <div class="field"><span>Âge</span>${stepper('age', vals.age, { min: 30, max: 99, unit: 'ans' })}</div>
    <div class="field"><span>Taille</span>${stepper('height', vals.height, { min: 130, max: 210, unit: 'cm' })}</div>
    <div class="field"><span>Poids aujourd’hui</span>${stepper('weight', vals.weight, { step: .5, min: 35, max: 200, unit: 'kg', dec: 1 })}</div>
    <div class="toggles">
      <button class="tog ${p.knees ? 'on' : ''}" data-t="knees">${icon('knee', 24)}<span><b>Genoux sensibles</b><small>Exercices sans flexion forcée</small></span><i></i></button>
      <button class="tog ${p.watch ? 'on' : ''}" data-t="watch">${icon('watch', 24)}<span><b>J’ai une montre</b><small>Pour noter le cœur et le sommeil</small></span><i></i></button>
    </div>
    <button class="btn big" data-next>Continuer ${icon('arrow', 22)}</button>
  </section>`);
  view.appendChild(el);
  wireSteppers(el, vals);
  const flags = { knees: p.knees, watch: p.watch };
  el.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { flags[b.dataset.t] = !flags[b.dataset.t]; b.classList.toggle('on'); haptic(8); }));
  el.querySelector('[data-next]').onclick = () => {
    store.update((st) => {
      st.profile.first = el.querySelector('[name=first]').value.trim() || ME().name;
      st.profile.last = el.querySelector('[name=last]').value.trim();
      st.profile.age = vals.age; st.profile.height = vals.height;
      st.profile.knees = flags.knees; st.profile.watch = flags.watch;
    });
    store.addWeight(vals.weight);
    stepDays();
  };
}

const WD_TIMES = [['07:30', 'Tôt le matin'], ['12:30', 'Le midi'], ['19:00', 'En rentrant'], ['20:30', 'Après le dîner']];
const WE_TIMES = [['09:00', 'Le matin'], ['10:30', 'Fin de matinée'], ['15:00', 'L’après-midi'], ['17:30', 'En fin de journée']];
const BEDS = ['22:00', '22:30', '23:00', '23:30'];
const minus30 = (t) => { const [hh, mm] = t.split(':').map(Number); const m = hh * 60 + mm - 30; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const plus30 = (t) => { const [hh, mm] = t.split(':').map(Number); const m = hh * 60 + mm + 30; return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const hm = (t) => t.replace(':', 'h');
const dayPicker = (days, attr = 'data-day') => `<div class="days">${DAYS_S.map((d, i) => `<button ${attr}="${i + 1}" class="${days.includes(i + 1) ? 'on' : ''}" aria-label="${DAYS[i]}">${d}</button>`).join('')}</div>`;
const chipPick = (list, cur, attr) => `<div class="chips">${list.map(([t, l]) => `<button ${attr}="${t}" class="${t === cur ? 'on' : ''}">${l}<small>${hm(t)}</small></button>`).join('')}</div>`;
function wirePick(root, attr, get, set, multi = false) {
  root.querySelectorAll(`[${attr}]`).forEach((b) => (b.onclick = () => {
    const v = b.getAttribute(attr);
    if (multi) { const n = +v, cur = get(); set(cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n].sort()); b.classList.toggle('on'); }
    else { set(v); root.querySelectorAll(`[${attr}]`).forEach((x) => x.classList.toggle('on', x === b)); }
    haptic(8);
  }));
}

function stepDays() {
  const s = S();
  const st = { variable: s.variable, days: [...s.days], week: [...(store.daysFor() || [])], time: s.reminders.session.time, timeWe: s.reminders.session.timeWe, bed: plus30(s.reminders.bed.time) };
  view.innerHTML = '';
  const el = h(`
  <section class="onb form">
    <div class="onb-head">${avatar(s.me, 84)}<div><p class="kicker">Étape 2 sur 3</p><h1>Votre emploi du temps</h1></div></div>
    <p class="lead">L’app prévoit une séance de 15 à 25 minutes les jours où vous êtes libre, et rien les autres jours.</p>
    <div class="toggles">
      <button class="tog radio ${!st.variable ? 'on' : ''}" data-v="0">${icon('cal', 24)}<span><b>Mes jours libres sont toujours les mêmes</b><small>Par exemple le week-end</small></span><i></i></button>
      <button class="tog radio ${st.variable ? 'on' : ''}" data-v="1">${icon('sync', 24)}<span><b>Ça change chaque semaine</b><small>L’app vous demandera vos jours libres chaque dimanche soir</small></span><i></i></button>
    </div>
    <div data-fixed ${st.variable ? 'hidden' : ''}><h3>Mes jours libres</h3>${dayPicker(st.days)}</div>
    <div data-var ${st.variable ? '' : 'hidden'}><h3>Cette semaine, je suis libre le…</h3>${dayPicker(st.week, 'data-wk')}<p class="muted small">Aucun jour cette semaine ? Laissez vide.</p></div>
    <h3>Si c’est un jour de semaine, plutôt…</h3>${chipPick(WD_TIMES, st.time, 'data-time')}
    <h3>Le week-end, plutôt…</h3>${chipPick(WE_TIMES, st.timeWe, 'data-twe')}
    <h3>Heure idéale pour aller au lit</h3>
    <div class="chips four">${BEDS.map((t) => `<button data-bed="${t}" class="${t === st.bed ? 'on' : ''}">${hm(t)}</button>`).join('')}</div>
    <button class="btn big" data-next>Continuer ${icon('arrow', 22)}</button>
  </section>`);
  view.appendChild(el);
  el.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => {
    st.variable = b.dataset.v === '1';
    el.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b));
    el.querySelector('[data-fixed]').hidden = st.variable; el.querySelector('[data-var]').hidden = !st.variable; haptic(8);
  }));
  wirePick(el, 'data-day', () => st.days, (v) => (st.days = v), true);
  wirePick(el, 'data-wk', () => st.week, (v) => (st.week = v), true);
  wirePick(el, 'data-time', null, (v) => (st.time = v));
  wirePick(el, 'data-twe', null, (v) => (st.timeWe = v));
  wirePick(el, 'data-bed', null, (v) => (st.bed = v));
  el.querySelector('[data-next]').onclick = () => {
    if (!st.variable && !st.days.length) return toast('Choisissez au moins un jour 🙂');
    store.update((x) => { x.variable = st.variable; x.days = st.days.length ? st.days : x.days; x.reminders.session.time = st.time; x.reminders.session.timeWe = st.timeWe; x.reminders.bed.time = minus30(st.bed); });
    if (st.variable) store.setWeekDays(store.weekStart(), st.week);
    stepNotif();
  };
}

function stepNotif() {
  const s = S();
  view.innerHTML = '';
  const el = h(`
  <section class="onb form">
    <div class="onb-head">${avatar(s.me, 84)}<div><p class="kicker">Étape 3 sur 3</p><h1>Petits rappels</h1></div></div>
    <div class="notif-demo">
      <div class="nd"><span class="nd-i">${icon('walk', 18)}</span><div><b>C’est l’heure de bouger, ${esc(s.profile.first)} 💪</b><small>Au programme : Vélo d’intérieur. Quelques minutes suffisent !</small></div></div>
      <div class="nd"><span class="nd-i moon">${icon('moon', 18)}</span><div><b>Bientôt l’heure de dormir 🌙</b><small>On pose le téléphone, on éteint la télé…</small></div></div>
    </div>
    <p class="lead">Pas besoin d’ouvrir l’app pour y penser : elle vous envoie un message les jours de séance, le dimanche pour la pesée, et le soir pour aller dormir.</p>
    <button class="btn big" data-yes>${icon('bell', 22)} Oui, me rappeler</button>
    <button class="btn ghost big" data-no>Plus tard</button>
  </section>`);
  view.appendChild(el);
  const done = () => { start(); setTimeout(welcome, 400); };
  el.querySelector('[data-yes]').onclick = async (e) => {
    e.currentTarget.disabled = true;
    try { await sync.enablePush(); toast('Rappels activés ✓'); } catch (err) { toast(esc(err.message), 4500); }
    done();
  };
  el.querySelector('[data-no]').onclick = done;
}
function welcome() {
  sheet(`<div class="welcome">
    ${avatar(S().me, 96)}
    <h2>Tout est prêt !</h2>
    <p>Chaque jour, l’écran <b>Aujourd’hui</b> vous dit quoi faire : une séance guidée, une marche, ou du repos. Il suffit d’appuyer sur <b>Commencer</b>.</p>
    <p class="muted">Pour l’installer comme une vraie application : menu <b>⋮</b> de Chrome → <b>Ajouter à l’écran d’accueil</b>.</p>
    <button class="btn big" data-close>C’est parti</button></div>`);
}

// ═══ Barre d'onglets ═════════════════════════════════════════
const TABS = [['home', 'Aujourd’hui', 'home'], ['plan', 'Séances', 'dumb'], ['stats', 'Progrès', 'chart'], ['me', 'Moi', 'user']];
function buildTabbar() {
  document.querySelector('.tabbar')?.remove();
  const tb = h(`<nav class="tabbar">${TABS.map(([k, l, i]) => `<button data-tab="${k}">${icon(i, 24)}<span>${l}</span></button>`).join('')}</nav>`);
  document.body.appendChild(tb);
  tb.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { haptic(8); go(b.dataset.tab); }));
}
function go(t) {
  if (!SCREENS[t]) t = 'home';
  tab = t;
  history.replaceState(null, '', '#' + t);
  document.querySelectorAll('.tabbar button').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
  render(true);
}
function render(enter = false) {
  const y = view.scrollTop;
  view.innerHTML = '';
  const el = SCREENS[tab]();
  if (enter) el.classList.add('enter');
  view.appendChild(el);
  view.scrollTop = enter ? 0 : y;
}
const rerender = () => render(false);

// ═══ Accueil ═════════════════════════════════════════════════
const fullDate = (d = new Date()) => { const s = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); return s[0].toUpperCase() + s.slice(1); };
const hello = () => { const hr = new Date().getHours(); return hr < 5 ? 'Bonsoir' : hr < 18 ? 'Bonjour' : 'Bonsoir'; };

function home() {
  const s = S(), t = store.today(), w = store.week(), ph = phaseOf(w);
  const plan = store.todayPlan();
  const done = store.logsOn(t);
  const doneMain = plan.kind === 'rest' ? done.length > 0 : done.some((l) => l.kind === plan.kind || (plan.kind !== 'walk' && l.kind !== 'walk' && l.kind !== 'other'));
  const wk = store.weekMinutes(), goal = store.goal();
  const el = h(`<section class="screen home"></section>`);

  // En-tête (avatar + bulle citron)
  el.appendChild(h(`<header class="hello">
    <button class="hello-av" data-go="me">${avatar(s.me, 62)}</button>
    <div class="hello-pill"><div><b>${hello()} ${esc(s.profile.first)}</b><small>Semaine ${w} · ${ph.name}</small></div><button data-go="me" aria-label="Mon profil">${icon('dots', 24)}</button></div>
  </header>`));

  // Planning de la semaine (emploi du temps variable)
  const ask = askWeekCard();
  if (ask) el.appendChild(ask);

  // Carte du jour
  el.appendChild(todayCard(plan, done, doneMain));

  // Rappels du jour (sommeil, pesée)
  const hr = new Date().getHours();
  if (!s.sleep[t] && hr >= 5 && hr < 15) el.appendChild(sleepCard());
  const lw = store.lastWeight();
  const since = lw ? store.daysBetween(lw.d, t) : 99;
  if (since >= 7 || (since >= 5 && store.dayNum() === s.reminders.weigh.day)) el.appendChild(weighCard(lw));

  // Semaine
  const wl = store.weekLogs();
  const ws = store.weekStart();
  el.appendChild(h(`<article class="card week" data-go="stats">
    ${ring(wk / goal, { size: 118, stroke: 13, color: '#151515', inner: `<b>${Math.round(wk)}</b><span>/ ${goal} min</span>` })}
    <div class="week-r">
      <h3>Cette semaine</h3>
      <p>${wk >= goal ? 'Objectif atteint, bravo ! 🎉' : `Encore <b>${Math.round(goal - wk)} min</b> pour l’objectif.`}</p>
      <div class="wdots">${DAYS_S.map((d, i) => { const day = store.addDays(ws, i); const on = wl.some((l) => l.d === day); return `<span class="${on ? 'on' : ''} ${day === t ? 'now' : ''}">${on ? icon('check', 14, 3.2) : d}</span>`; }).join('')}</div>
    </div>
  </article>`));

  // Couple
  el.appendChild(partnerCard());

  // J'ai bougé sans l'app
  const q = h(`<article class="card quick">
    <h3>J’ai bougé sans l’app</h3>
    <div class="qk">
      <button data-q="walk">${icon('walk', 26)}<span>Marche</span></button>
      <button data-q="bike">${icon('bike', 26)}<span>Vélo</span></button>
      <button data-q="other">${icon('leaf', 26)}<span>Autre</span></button>
    </div></article>`);
  q.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => quickLog(b.dataset.q)));
  el.appendChild(q);

  // Conseil
  const tip = TIPS[(store.daysBetween('2026-01-01', t) + (s.me === 'maria' ? 3 : 0)) % TIPS.length];
  el.appendChild(h(`<article class="card tip"><span class="tip-i">${icon(tip.icon, 22)}</span><div><small>Le conseil du jour</small><p>${esc(tip.t)}</p></div></article>`));

  el.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => go(b.dataset.go)));
  return el;
}

const firstVideo = (kind) => {
  const s = S(), bad = s.badVideos || [];
  const list = videosFor(kind);
  return list.find((v) => v.id === s.coach[kind]) || list[0];
};
function videosFor(kind) {
  const s = S(), bad = s.badVideos || [], knees = s.profile.knees || s.pain;
  let list = (VIDEOS[kind] || []).filter((v) => !bad.includes(v.id));
  if (knees) list = [...list.filter((v) => v.knees), ...list.filter((v) => !v.knees && !(kind === 'legs'))];
  else list = [...list.filter((v) => !v.seated), ...list.filter((v) => v.seated)];
  const fav = s.coach[kind];
  return [...list.filter((v) => v.id === fav), ...list.filter((v) => v.id !== fav)];
}
const coachName = (v) => S().coachNames?.[v.id] || v.coach || 'Coach YouTube';

function todayCard(plan, done, doneMain) {
  const s = S(), k = KINDS[plan.kind];
  const rest = plan.kind === 'rest';
  const vid = !rest && plan.kind !== 'walk' ? firstVideo(plan.kind) : null;
  const kicker = doneMain ? 'Bravo, c’est fait !' : rest ? 'Pas de séance prévue' : plan.kind === 'walk' ? 'Aujourd’hui, on marche' : plan.kind === 'soft' ? 'Aujourd’hui, en douceur' : 'Votre séance du jour';
  const c = h(`<article class="card today ${doneMain ? 'done' : ''} ${rest ? 'rest' : ''}">
    <div class="today-top"><span class="date">${fullDate()}</span>${doneMain ? `<span class="pill ok">${icon('check', 16, 3)} Fait</span>` : ''}</div>
    <div class="today-main">
      <div>
        <p class="kicker">${kicker}</p>
        <h2>${esc(plan.title)}</h2>
        <p class="meta">${rest ? 'Profitez-en pour vous reposer 🌿' : `${icon('clock', 18)} ${vid ? vid.min : plan.minutes} min${vid ? ' avec un coach' : plan.kind === 'walk' ? ' dehors' : ''}`}</p>
      </div>
      ${vid && !doneMain ? `<button class="today-vid" data-vid><img src="${thumbUrl(vid.id)}" alt=""><span>${icon('play', 26)}</span></button>` : `<div class="today-fig" style="background:${k.color}"></div>`}
    </div>
    ${doneMain
      ? `<p class="today-done">${esc(done.map((l) => `${KINDS[l.kind]?.short || 'Activité'} ${l.min} min`).join(' · '))}</p>
         <button class="cta light" data-extra><span>Une petite marche en plus ?</span><i>${icon('arrow', 22)}</i></button>`
      : rest ? `<button class="cta" data-free><span>Je suis libre aujourd’hui</span><i>${icon('arrow', 22)}</i></button>
         <button class="link" data-extra>Juste une petite marche de 10 minutes ?</button>`
      : `<button class="cta" data-start><span>${vid ? 'Commencer avec le coach' : 'Commencer'}</span><i>${icon('arrow', 22)}</i></button>
         <button class="link" data-other>${plan.kind === 'walk' ? 'Il pleut ? Marcher à la maison avec un coach' : 'Choisir un autre coach ou une autre séance'}</button>`}
  </article>`);
  const fig = c.querySelector('.today-fig');
  if (fig) animate(fig, rest ? 'breathe' : plan.kind === 'walk' ? 'walk' : plan.kind === 'bike' ? 'bike' : EX[plan.session?.blocks[3]?.ex || 'march'].pose, s.me);
  const startVid = () => player.runVideo(plan, vid, done_, (m) => { toast(esc(m), 4000); preview(plan); });
  c.querySelector('[data-vid]')?.addEventListener('click', startVid);
  c.querySelector('[data-start]')?.addEventListener('click', () => (vid ? startVid() : preview(plan)));
  c.querySelector('[data-extra]')?.addEventListener('click', () => preview({ ...store.session('walk'), minutes: rest ? 10 : store.session('walk').minutes }));
  c.querySelector('[data-other]')?.addEventListener('click', () => (plan.kind === 'walk' ? preview(store.session('homewalk')) : preview(plan)));
  c.querySelector('[data-free]')?.addEventListener('click', () => { store.freeToday(); haptic(20); toast('Super ! Voici votre séance du jour 💪'); rerender(); });
  return c;
}

// « Quels jours êtes-vous libre ? » (emploi du temps variable, ou pour changer une semaine)
function askWeekCard() {
  const s = S();
  if (!s.variable) return null;
  const sunday = store.dayNum() === 7 && new Date().getHours() >= 12;
  const ws = sunday ? store.addDays(store.weekStart(), 7) : store.weekStart();
  if (store.daysFor(ws) && !(sunday && !s.weekDays[ws])) return null;
  if (s.weekDays[ws]) return null;
  const c = h(`<article class="card askweek">
    <div class="sq-h"><span class="sq-i">${icon('cal', 22)}</span><div><h3>${sunday ? 'La semaine prochaine' : 'Cette semaine'}, quel(s) jour(s) êtes-vous libre ?</h3><small>Touchez vos jours de repos, puis validez</small></div></div>
    ${dayPicker([], 'data-ad')}
    <div class="aw-b"><button class="btn ghost" data-none>Aucun</button><button class="btn" data-ok>Valider</button></div>
  </article>`);
  let picked = [];
  wirePick(c, 'data-ad', () => picked, (v) => (picked = v), true);
  c.querySelector('[data-ok]').onclick = () => { store.setWeekDays(ws, picked); toast(picked.length ? `C’est noté : ${picked.map((d) => DAYS[d - 1].toLowerCase()).join(', ')} ✓` : 'C’est noté. Une petite marche quand vous pouvez 🙂'); rerender(); sync.push().catch(() => {}); };
  c.querySelector('[data-none]').onclick = () => { store.setWeekDays(ws, []); toast('C’est noté. Bon courage pour cette semaine 💪'); rerender(); sync.push().catch(() => {}); };
  return c;
}

function sleepCard() {
  const c = h(`<article class="card sleep-q">
    <div class="sq-h"><span class="sq-i">${icon('moon', 22)}</span><div><h3>Comment avez-vous dormi ?</h3><small>Un seul appui suffit</small></div></div>
    <div class="faces">${[['😫', 'Mal'], ['😐', 'Moyen'], ['🙂', 'Bien'], ['😴', 'Très bien']].map(([e, l], i) => `<button data-q="${i + 1}"><span>${e}</span>${l}</button>`).join('')}</div>
  </article>`);
  c.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => sleepSheet(+b.dataset.q)));
  return c;
}
function sleepSheet(q) {
  const s = S(), prev = Object.values(s.sleep).slice(-1)[0];
  const vals = { h: prev?.h || 7.5 };
  sheet(`<div class="sh">
    <h2>Combien d’heures environ ?</h2>
    <p class="muted">${s.profile.watch ? 'Si vous portiez la montre, regardez le chiffre dans son application.' : 'Une estimation suffit.'}</p>
    ${stepper('h', vals.h, { step: .5, min: 2, max: 14, unit: 'heures', dec: 1 })}
    <button class="btn big" data-save>Enregistrer</button></div>`, {
    onMount: (w, close) => {
      wireSteppers(w, vals);
      w.querySelector('[data-save]').onclick = () => { store.addSleep(store.today(), vals.h, q); close(); toast(q >= 3 ? 'Noté. Belle nuit ! 😴' : 'Noté. Ce soir, on essaie de se coucher un peu plus tôt 🌙'); rerender(); };
    },
  });
}
function weighCard(lw) {
  const c = h(`<article class="card weigh">
    <div><small>${icon('scale', 18)} Pesée de la semaine</small><h3>${lw ? `Dernière fois : <b>${fmt1(lw.kg)} kg</b>` : 'Notez votre poids'}</h3><p>Le matin, avant le petit-déjeuner.</p></div>
    <button class="btn" data-w>Noter</button></article>`);
  c.querySelector('[data-w]').onclick = weighSheet;
  return c;
}
function weighSheet() {
  const s = S(), lw = store.lastWeight();
  const vals = { kg: lw?.kg || ME().defaults.weight, hr: s.hr[s.hr.length - 1]?.bpm || 70 };
  sheet(`<div class="sh">
    <h2>Mon poids aujourd’hui</h2>
    ${stepper('kg', vals.kg, { step: .1, min: 35, max: 200, unit: 'kg', dec: 1 })}
    ${s.profile.watch ? `<details class="more"><summary>${icon('heart', 18)} Pouls au repos (montre) — facultatif</summary>${stepper('hr', vals.hr, { min: 35, max: 130, unit: 'battements / min' })}<button class="btn ghost" data-hr>Enregistrer le pouls</button></details>` : ''}
    <button class="btn big" data-save>Enregistrer</button></div>`, {
    onMount: (w, close) => {
      wireSteppers(w, vals);
      w.querySelector('[data-hr]')?.addEventListener('click', () => { store.addHr(vals.hr); toast('Pouls noté ✓'); });
      w.querySelector('[data-save]').onclick = () => {
        const prev = store.lastWeight();
        store.addWeight(vals.kg); close();
        const d = prev ? vals.kg - prev.kg : 0;
        toast(d < -0.05 ? `−${fmt1(-d)} kg, bravo ! 👏` : d > 0.3 ? 'Noté. Ça fluctue, c’est normal : on regarde la tendance.' : 'Poids noté ✓');
        rerender();
      };
    },
  });
}
function partnerCard() {
  const s = S(), them = other(s.me), p = s.partner;
  const t = store.today();
  let status;
  if (!p) status = `Pas encore relié. Ouvrez l’app sur le téléphone de ${PEOPLE[them].name}.`;
  else {
    const today = (p.doneToday || []).length && p.lastActive === t;
    status = today ? `A bougé aujourd’hui : ${p.doneToday.map((x) => `${KINDS[x.kind]?.short || 'activité'} ${x.min} min`).join(', ')} 👏`
      : p.lastActive ? `Dernière activité ${relDay(p.lastActive)}.` : 'Pas encore d’activité.';
  }
  const c = h(`<article class="card partner">
    ${avatar(them, 58)}
    <div class="pt-t"><h3>${esc(p?.name || PEOPLE[them].name)}</h3><p>${esc(status)}</p>
    ${p ? `<div class="bar"><i style="width:${Math.min(100, (p.weekMin / (p.goal || 150)) * 100)}%"></i></div><small>${Math.round(p.weekMin || 0)} / ${p.goal || 150} min cette semaine</small>` : ''}</div>
    ${p ? `<button class="cheer" aria-label="Encourager">💛</button>` : ''}
  </article>`);
  c.querySelector('.cheer')?.addEventListener('click', cheerSheet);
  return c;
}
const relDay = (d) => { const n = store.daysBetween(d, store.today()); return n === 0 ? 'aujourd’hui' : n === 1 ? 'hier' : `il y a ${n} jours`; };
function cheerSheet() {
  const them = PEOPLE[other(S().me)].name;
  const msgs = ['Allez, on bouge ensemble aujourd’hui !', 'Bravo pour ta séance 👏', 'On va marcher ce soir ?', 'Je suis fier·e de toi 💛'];
  sheet(`<div class="sh"><h2>Encourager ${them}</h2><p class="muted">${them} recevra une notification.</p>
    <div class="msgs">${msgs.map((m) => `<button data-m="${esc(m)}">${esc(m)}</button>`).join('')}</div></div>`, {
    onMount: (w, close) => w.querySelectorAll('[data-m]').forEach((b) => (b.onclick = async () => {
      close();
      try { const r = await sync.cheer(b.dataset.m); toast(r.ok ? `Envoyé à ${them} 💛` : `Message laissé à ${them} 💛`); } catch { toast('Pas de connexion. Réessayez plus tard.'); }
    })),
  });
}
function quickLog(kind) {
  const label = { walk: 'une marche', bike: 'du vélo', other: 'une activité (jardinage, ménage, danse…)' }[kind];
  sheet(`<div class="sh"><h2>J’ai fait ${label}</h2><p class="muted">Pendant combien de temps ?</p>
    <div class="mins">${[10, 15, 20, 30, 45, 60].map((m) => `<button data-m="${m}">${m}<small>min</small></button>`).join('')}</div></div>`, {
    onMount: (w, close) => w.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => {
      store.log({ kind, title: { walk: 'Marche', bike: 'Vélo', other: 'Activité' }[kind], min: +b.dataset.m, manual: true });
      close(); haptic(20); toast(`+${b.dataset.m} min ajoutées ✓`); rerender();
    })),
  });
}
function chooser() {
  const list = ['legs', 'upper', 'bike', 'soft', 'walk', 'homewalk'];
  sheet(`<div class="sh"><h2>Que voulez-vous faire ?</h2>
    <div class="kinds">${list.map((k) => { const p = store.session(k); const v = k !== 'walk' ? firstVideo(k) : null; return `<button data-k="${k}"><span class="kf" style="background:${KINDS[k].color}">${v ? `<img src="${thumbUrl(v.id)}" alt="">` : still('walk', S().me)}</span><b>${KINDS[k].title}</b><small>${v ? v.min : p.minutes} min</small></button>`; }).join('')}</div></div>`, {
    onMount: (w, close) => w.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { close(); setTimeout(() => preview(store.session(b.dataset.k)), 300); })),
  });
}

// Choix de la séance : un coach en vidéo, ou le guide de l'app (sans vidéo)
function preview(plan) {
  const s = S();
  const vids = plan.kind === 'walk' ? [] : videosFor(plan.kind);
  const fav = s.coach[plan.kind];
  let guide = '';
  if (plan.kind === 'walk') guide = `<p class="lead">Marchez ${plan.minutes} minutes dehors, un peu essoufflé·e mais capable de parler. L’app compte le temps (et la distance si vous voulez).</p>`;
  else if (plan.kind === 'bike') guide = `<div class="segs">${plan.session.segs.map((g) => `<i style="flex:${g.min};background:${EFFORT[g.e].color}"></i>`).join('')}</div><p class="muted small">${esc(plan.session.note)}</p>`;
  else if (plan.session) {
    const uniq = [...new Map(plan.session.blocks.map((b) => [b.ex, b])).values()];
    guide = `<p class="muted small">${uniq.map((b) => esc(EX[b.ex].name)).join(' · ')}</p>`;
  }
  sheet(`<div class="sh preview">
    <p class="kicker">${esc(plan.title)}</p>
    <h2>${vids.length ? 'Avec quel coach ?' : 'C’est parti ?'}</h2>
    ${vids.length ? `<div class="coaches">${vids.map((v) => `<button class="coach" data-v="${v.id}">
        <span class="cth"><img src="${thumbUrl(v.id)}" alt="" loading="lazy"><i>${icon('play', 22)}</i><em>${v.min} min</em></span>
        <span class="ctx">${v.id === fav ? '<small class="fav">Votre coach</small>' : ''}<b>${esc(v.label)}</b><small>${esc(coachName(v))} · ${esc(v.level)}</small></span>
      </button>`).join('')}</div>
      <p class="muted small adnote">${icon('info', 16)} Vidéos YouTube : une courte publicité peut parfois apparaître au début.</p>` : ''}
    ${plan.kind === 'homewalk' ? '' : `<div class="guide">
      <div class="gh"><span class="gi" style="background:${KINDS[plan.kind].color}">${icon(KINDS[plan.kind].icon, 22)}</span><div><b>${plan.kind === 'walk' ? 'Marcher dehors' : 'Sans vidéo, guidé par l’app'}</b><small>${plan.minutes} min · ${plan.kind === 'walk' ? 'chronomètre et GPS' : 'marche aussi sans internet'}</small></div></div>
      ${guide}
      <button class="cta ${vids.length ? 'light' : ''}" data-guide><span>${plan.kind === 'walk' ? 'Partir marcher' : 'Commencer sans vidéo'}</span><i>${icon('arrow', 22)}</i></button>
    </div>`}
  </div>`, {
    cls: 'tall',
    onMount: (w, close) => {
      w.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => {
        const v = vids.find((x) => x.id === b.dataset.v);
        close(); setTimeout(() => player.runVideo(plan, v, done_, (m) => { toast(esc(m), 4000); preview(plan); }), 250);
      }));
      w.querySelector('[data-guide]')?.addEventListener('click', () => { close(); setTimeout(() => player.start(plan, done_), 250); });
    },
  });
}
const thumbUrl = (id) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
function launch(plan) { preview(plan); }
function done_(msg) { toast(esc(msg), 3800); render(); sync.push().catch(() => {}); }
// ═══ Séances ═════════════════════════════════════════════════
function plan() {
  const s = S(), w = store.week(), ph = phaseOf(w), ws = store.weekStart(), t = store.today();
  const el = h(`<section class="screen plan"><h1 class="title">Mes séances</h1></section>`);
  el.appendChild(h(`<article class="card phase">
    <div class="ph-top"><span class="pill dark">Semaine ${w}${w <= 12 ? ' sur 12' : ''}</span><b>${ph.name}</b></div>
    <p>${ph.text}</p>
    <div class="weeks">${Array.from({ length: 12 }, (_, i) => `<i class="${i + 1 < w ? 'past' : i + 1 === w ? 'now' : ''}"></i>`).join('')}</div>
    <div class="ph-names">${PHASES.map((p) => `<span>${p.name}</span>`).join('')}</div>
  </article>`));
  const wk = h(`<div class="days-list"></div>`);
  const free = store.daysFor(ws);
  for (let i = 0; i < 7; i++) {
    const d = store.addDays(ws, i), kind = free ? planFor(i + 1, free, w) : 'rest', p = store.session(kind === 'rest' ? 'walk' : kind);
    const lg = store.logsOn(d), isDone = lg.length > 0;
    const v = kind !== 'rest' && kind !== 'walk' ? firstVideo(kind) : null;
    const row = h(`<button class="day-row ${d === t ? 'today' : ''} ${isDone ? 'done' : ''} ${kind === 'rest' ? 'off' : ''}">
      <span class="dn"><small>${DAYS[i].slice(0, 3)}</small><b>${store.parse(d).getDate()}</b></span>
      <span class="dk" style="background:${KINDS[kind].color}">${icon(KINDS[kind].icon, 22)}</span>
      <span class="dt"><b>${kind === 'rest' ? (free ? 'Repos' : 'À définir') : esc(KINDS[kind].title)}</b><small>${isDone ? lg.map((l) => `${l.min} min`).join(' + ') + ' ✓' : kind === 'rest' ? (free ? 'Marche facultative' : 'Dites quels jours vous êtes libre') : `${v ? v.min : p.minutes} min`}</small></span>
      ${isDone ? `<span class="ok">${icon('check', 18, 3)}</span>` : icon('chev', 20)}
    </button>`);
    row.onclick = () => (kind === 'rest' ? (free ? preview({ ...store.session('walk'), minutes: 10 }) : weekSheet(ws)) : preview(store.session(kind)));
    wk.appendChild(row);
  }
  el.appendChild(h(`<div class="sec-row"><h2 class="sec">Cette semaine</h2><button class="btn ghost sm" data-wk>${icon('cal', 18)} Mes jours libres</button></div>`));
  el.appendChild(wk);
  el.querySelector('[data-wk]').onclick = () => weekSheet(ws);
  el.appendChild(h(`<h2 class="sec">Toutes les séances</h2>`));
  const grid = h(`<div class="kgrid"></div>`);
  [['legs'], ['upper'], ['bike'], ['soft'], ['walk', 'walk'], ['homewalk']].forEach(([k, pose]) => {
    const p = store.session(k), v = pose ? null : firstVideo(k);
    const n = v ? videosFor(k).length : 0;
    const b = h(`<button class="kcard" style="--k:${KINDS[k].color}"><span class="kf">${v ? `<img src="${thumbUrl(v.id)}" alt="" loading="lazy"><i>${icon('play', 20)}</i>` : still(pose, s.me)}</span><b>${KINDS[k].title}</b><small>${v ? `${n} coach${n > 1 ? 's' : ''} · ${v.min} min` : `${p.minutes} min`}</small></button>`);
    b.onclick = () => preview(p);
    grid.appendChild(b);
  });
  el.appendChild(grid);
  const lv = h(`<article class="card level">
    <div><h3>Intensité</h3><p>Ajustée après chaque séance selon votre ressenti.</p>
    <div class="lv">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= s.level ? 'on' : ''}"></i>`).join('')}</div></div>
    <div class="lv-b"><button class="btn ghost" data-l="-1">Plus doux</button><button class="btn ghost" data-l="1">Plus soutenu</button></div>
  </article>`);
  lv.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => { store.update((st) => (st.level = Math.max(1, Math.min(5, st.level + +b.dataset.l)))); rerender(); }));
  el.appendChild(lv);
  if (s.profile.knees) el.appendChild(h(`<article class="card note">${icon('knee', 24)}<p><b>Genoux sensibles :</b> pas de flexion profonde, beaucoup de travail assis et du vélo selle haute. Une gêne légère qui passe en 24 h, c’est normal ; une vraie douleur, on arrête.</p></article>`));
  return el;
}

// ═══ Progrès ═════════════════════════════════════════════════
function smooth(pts) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
  }
  return d;
}
function stats() {
  const s = S(), t = store.today();
  const el = h(`<section class="screen stats"><h1 class="title">Mes progrès</h1></section>`);

  // Poids
  const ws = s.weights.slice(-16), lw = store.lastWeight(), fw = store.firstWeight();
  const W = 320, H = 120;
  let chart = '';
  if (ws.length >= 2) {
    const ks = ws.map((x) => x.kg), lo = Math.min(...ks) - 1, hi = Math.max(...ks) + 1;
    const pts = ws.map((x, i) => [12 + (i / (ws.length - 1)) * (W - 24), 10 + (1 - (x.kg - lo) / (hi - lo)) * (H - 20)]);
    const last = pts[pts.length - 1];
    chart = `<svg viewBox="0 0 ${W} ${H}" class="wchart" preserveAspectRatio="none">
      <path d="${smooth(pts)}" fill="none" stroke="#8FCBEA" stroke-width="16" stroke-linecap="round" opacity=".35"/>
      <path d="${smooth(pts)}" fill="none" stroke="#5AAED6" stroke-width="4" stroke-linecap="round"/>
      <circle cx="${last[0]}" cy="${last[1]}" r="9" fill="#5AAED6" stroke="#fff" stroke-width="4"/></svg>`;
  } else chart = `<p class="muted small">La courbe apparaîtra après la deuxième pesée.</p>`;
  const diff = lw && fw ? lw.kg - fw.kg : 0;
  const bmi = lw ? lw.kg / (s.profile.height / 100) ** 2 : 0;
  const lo = Math.round(18.5 * (s.profile.height / 100) ** 2), hi = Math.round(25 * (s.profile.height / 100) ** 2);
  const wc = h(`<article class="card weight">
    <div class="wh"><span class="ci">${icon('scale', 22)}</span><h3>Poids</h3><button class="btn ghost sm" data-w>${icon('plus', 18)} Noter</button></div>
    <p class="muted small">Poids conseillé pour ${s.profile.height} cm : ${lo} – ${hi} kg</p>
    ${chart}
    <div class="wb"><p class="big">${lw ? fmt1(lw.kg).replace(',0', '') : '—'}<small>kg</small></p>
    <p class="wd">${ws.length >= 2 ? (diff <= 0 ? `<b>−${fmt1(-diff)} kg</b> depuis le début` : `+${fmt1(diff)} kg depuis le début`) : ''}<br><span>${bmi > 25 && s.profile.knees ? 'Chaque kilo en moins soulage les genoux 💪' : 'Continuez comme ça !'}</span></p></div>
  </article>`);
  wc.querySelector('[data-w]').onclick = weighSheet;
  el.appendChild(wc);

  // Activité : 8 dernières semaines
  const cur = store.weekStart();
  const weeks = Array.from({ length: 8 }, (_, i) => store.addDays(cur, -7 * (7 - i)));
  const vals = weeks.map((w) => store.weekMinutes(w));
  const mx = Math.max(150, ...vals);
  el.appendChild(h(`<article class="card act">
    <div class="wh"><span class="ci lime">${icon('walk', 22)}</span><h3>Minutes actives</h3></div>
    <p class="muted small">Par semaine · le trait = objectif santé de 150 min</p>
    <div class="plot">${vals.map((v, i) => `<i class="${i === 7 ? 'now' : ''}" style="height:${(v / mx) * 100}%"></i>`).join('')}<span class="goal" style="bottom:${(150 / mx) * 100}%"></span></div>
    <div class="labels">${weeks.map((w, i) => `<small>${i === 7 ? 'Cette sem.' : store.parse(w).getDate() + '/' + (store.parse(w).getMonth() + 1)}</small>`).join('')}</div>
    <div class="row3">
      <div><b>${store.weekLogs().length}</b><small>activités cette semaine</small></div>
      <div><b>${store.strengthThisWeek()}</b><small>séances de renfo</small></div>
      <div><b>${s.logs.length}</b><small>au total</small></div>
    </div>
  </article>`));

  // Sommeil (7 nuits)
  const nights = Array.from({ length: 7 }, (_, i) => store.addDays(t, i - 6));
  const sl = nights.map((d) => s.sleep[d]);
  const known = sl.filter(Boolean), avg = known.length ? known.reduce((a, x) => a + x.h, 0) / known.length : 0;
  const QC = ['', '#FFB79C', '#F3E3A0', '#A9B6FF', '#7E8CF0'];
  el.appendChild(h(`<article class="card sleep">
    <div class="wh"><span class="ci blue">${icon('moon', 22)}</span><h3>Sommeil</h3></div>
    <p class="big">${avg ? fmtHours(avg) : '—'}<small>${avg ? 'en moyenne' : ''}</small></p>
    <div class="nights">${sl.map((x, i) => `<div><i style="height:${x ? Math.min(100, (x.h / 10) * 100) : 6}%;background:${x ? QC[x.q] : 'rgba(21,21,21,.08)'}"></i><small>${DAYS_S[store.dayNum(nights[i]) - 1]}</small></div>`).join('')}</div>
    <p class="muted small">À partir de 60 ans, 7 à 8 heures par nuit sont idéales.</p>
  </article>`));

  // Cœur (si montre)
  if (s.profile.watch) {
    const hrs = s.hr.slice(-8);
    const c = h(`<article class="card heart">
      <div class="wh"><span class="ci peach">${icon('heart', 22)}</span><h3>Pouls au repos</h3><button class="btn ghost sm" data-hr>${icon('plus', 18)} Noter</button></div>
      <p class="big">${hrs.length ? hrs[hrs.length - 1].bpm : '—'}<small>battements / min</small></p>
      <p class="muted small">Lu sur la montre, le matin. Quand la forme revient, ce chiffre baisse doucement.</p>
      ${hrs.length > 1 ? `<div class="hrs">${hrs.map((x) => `<span>${x.bpm}</span>`).join('')}</div>` : ''}
    </article>`);
    c.querySelector('[data-hr]').onclick = weighSheet;
    el.appendChild(c);
  }

  // Historique
  el.appendChild(h(`<h2 class="sec">Historique</h2>`));
  el.appendChild(h(`<div class="hist">${s.logs.slice(0, 25).map((l) => `<div class="hi"><span class="dk" style="background:${KINDS[l.kind]?.color || '#eee'}">${icon(KINDS[l.kind]?.icon || 'leaf', 20)}</span><div><b>${esc(l.title)}</b><small>${store.parse(l.d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}</small></div><span class="hm">${fmtMin(l.min)}${l.km ? `<small>${fmt1(l.km)} km</small>` : ''}</span></div>`).join('') || '<p class="empty">Vos séances apparaîtront ici.</p>'}</div>`));
  return el;
}

// ═══ Moi ═════════════════════════════════════════════════════
function me() {
  const s = S(), p = s.profile, r = s.reminders;
  const el = h(`<section class="screen me"></section>`);
  const pc = h(`<article class="card prof" style="background:${ME().soft}">
    ${avatar(s.me, 96)}
    <div><h2>${esc(p.first)} ${esc(p.last)}</h2><p>${p.age} ans · ${p.height} cm${p.knees ? ' · genoux sensibles' : ''}</p></div>
    <button class="icon-btn" data-edit aria-label="Modifier">${icon('edit', 22)}</button>
  </article>`);
  pc.querySelector('[data-edit]').onclick = editProfile;
  el.appendChild(pc);

  // Rappels
  const pushOk = s.pushOn && 'Notification' in window && Notification.permission === 'granted';
  const rc = h(`<article class="card set">
    <h3>${icon('bell', 22)} Rappels</h3>
    ${pushOk ? '' : `<div class="warn"><p>Les notifications ne sont pas activées sur ce téléphone.</p><button class="btn" data-push>Activer</button></div>`}
    <div class="srow"><div><b>Séances</b><small>${s.variable ? 'Vos jours libres de la semaine' : s.days.map((d) => DAYS[d - 1].slice(0, 3)).join(', ')} · ${hm(r.session.time)} en semaine, ${hm(r.session.timeWe)} le week-end</small></div><button class="sw ${r.session.on ? 'on' : ''}" data-r="session"><i></i></button></div>
    <div class="srow"><div><b>Aller dormir</b><small>Chaque soir à ${r.bed.time.replace(':', 'h')}</small></div><button class="sw ${r.bed.on ? 'on' : ''}" data-r="bed"><i></i></button></div>
    <div class="srow"><div><b>Pesée</b><small>Le ${DAYS[r.weigh.day - 1].toLowerCase()} à ${r.weigh.time.replace(':', 'h')}</small></div><button class="sw ${r.weigh.on ? 'on' : ''}" data-r="weigh"><i></i></button></div>
    <div class="srow"><div><b>Petit coup de pouce</b><small>Après 3 jours sans bouger</small></div><button class="sw ${r.nudge.on ? 'on' : ''}" data-r="nudge"><i></i></button></div>
    <div class="srow-b"><button class="btn ghost" data-times>Emploi du temps et heures</button>${pushOk ? `<button class="btn ghost" data-test>Tester</button>` : ''}</div>
  </article>`);
  rc.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => { store.update((st) => (st.reminders[b.dataset.r].on = !st.reminders[b.dataset.r].on)); b.classList.toggle('on'); haptic(8); }));
  rc.querySelector('[data-push]')?.addEventListener('click', async () => { try { await sync.enablePush(); toast('Rappels activés ✓'); rerender(); } catch (e) { toast(esc(e.message), 5000); } });
  rc.querySelector('[data-test]')?.addEventListener('click', async () => { try { const x = await sync.testPush(); toast(x.ok ? 'Notification envoyée : regardez en haut de l’écran 🔔' : 'Pas reçu ? Réactivez les notifications.', 4000); } catch { toast('Pas de connexion.'); } });
  rc.querySelector('[data-times]').onclick = timesSheet;
  el.appendChild(rc);

  // Préférences
  const pr = h(`<article class="card set">
    <h3>${icon('user', 22)} Préférences</h3>
    <div class="srow"><div><b>Voix pendant les séances</b><small>Les consignes sont lues à voix haute</small></div><button class="sw ${s.voice ? 'on' : ''}" data-p="voice"><i></i></button></div>
    <div class="srow"><div><b>Genoux sensibles</b><small>Exercices adaptés, sans flexion forcée</small></div><button class="sw ${p.knees ? 'on' : ''}" data-p="knees"><i></i></button></div>
    <div class="srow"><div><b>J’ai une montre</b><small>Pour noter pouls et sommeil</small></div><button class="sw ${p.watch ? 'on' : ''}" data-p="watch"><i></i></button></div>
  </article>`);
  pr.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => {
    const k = b.dataset.p;
    store.update((st) => { if (k === 'voice') st.voice = !st.voice; else { st.profile[k] = !st.profile[k]; if (k === 'knees') st.pain = false; } });
    b.classList.toggle('on'); haptic(8);
  }));
  el.appendChild(pr);

  // Appareils
  el.appendChild(h(`<article class="card set">
    <h3>${icon('bt', 22)} Vélo et montre</h3>
    <p class="muted">Pendant une séance de vélo, deux boutons permettent de relier en Bluetooth :</p>
    <ul class="hints"><li>${icon('bike', 18)} <span><b>Le vélo Yesoul</b> : vitesse, cadence et distance s’affichent dans l’app.</span></li>
    <li>${icon('watch', 18)} <span><b>La montre Xiaomi</b> : activez sur la montre « Diffuser la fréquence cardiaque » pour voir votre pouls en direct.</span></li></ul>
    <p class="muted small">C’est facultatif : sans rien relier, la séance est quand même chronométrée et comptée.</p>
  </article>`));

  // Famille
  const fam = h(`<article class="card set">
    <h3>${icon('heart', 22)} En famille</h3>
    <p class="muted">${s.partner ? `Relié·e à ${esc(s.partner.name || PEOPLE[other(s.me)].name)} ✓` : `Pour voir les progrès de ${PEOPLE[other(s.me)].name}, utilisez le même code famille sur les deux téléphones.`}</p>
    <div class="code"><small>Code famille</small><b>${esc(s.family)}</b></div>
    <div class="srow-b"><button class="btn ghost" data-share>Envoyer le lien</button><button class="btn ghost" data-code>Saisir un code</button></div>
  </article>`);
  fam.querySelector('[data-share]').onclick = () => {
    const url = `${location.origin}${location.pathname}?f=${s.family}`;
    if (navigator.share) navigator.share({ title: 'Pas à pas', text: 'Installe l’app Pas à pas avec ce lien :', url }).catch(() => {});
    else navigator.clipboard?.writeText(url).then(() => toast('Lien copié ✓'));
  };
  fam.querySelector('[data-code]').onclick = () => sheet(`<div class="sh"><h2>Code famille</h2><label class="field"><input name="c" value="" placeholder="ex. 8C6K4BNG" autocapitalize="characters"></label><button class="btn big" data-ok>Valider</button></div>`, {
    onMount: (w, close) => (w.querySelector('[data-ok]').onclick = () => {
      const c = w.querySelector('[name=c]').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (c.length < 6) return toast('Le code fait au moins 6 caractères.');
      store.update((st) => { st.family = c; st.partner = null; });
      close(); sync.refreshPush(); sync.syncNow().then(rerender); toast('Code enregistré ✓');
    }),
  });
  el.appendChild(fam);

  const out = h(`<button class="link danger">Ce n’est pas moi : changer de personne</button>`);
  out.onclick = () => sheet(`<div class="sh"><h2>Changer de personne ?</h2><p class="muted">Les données de ce téléphone seront effacées.</p><button class="btn big danger" data-y>Oui, recommencer</button><button class="btn ghost big" data-close>Annuler</button></div>`, {
    onMount: (w, close) => (w.querySelector('[data-y]').onclick = () => { const f = S().family; close(); store.reset(); store.update((st) => (st.family = f)); onboarding(); }),
  });
  el.appendChild(out);
  el.appendChild(h(`<p class="foot">Pas à pas · fait avec 💛 pour Alaoui & Maria<br>En cas de douleur dans la poitrine, d’essoufflement inhabituel ou de vertige : arrêtez et consultez.</p>`));
  return el;
}
function editProfile() {
  const p = S().profile, vals = { age: p.age, height: p.height };
  sheet(`<div class="sh form">
    <h2>Mon profil</h2>
    <label class="field"><span>Prénom</span><input name="first" value="${esc(p.first)}"></label>
    <label class="field"><span>Nom</span><input name="last" value="${esc(p.last)}"></label>
    <div class="field"><span>Âge</span>${stepper('age', vals.age, { min: 30, max: 99, unit: 'ans' })}</div>
    <div class="field"><span>Taille</span>${stepper('height', vals.height, { min: 130, max: 210, unit: 'cm' })}</div>
    <button class="btn big" data-save>Enregistrer</button></div>`, {
    cls: 'tall',
    onMount: (w, close) => {
      wireSteppers(w, vals);
      w.querySelector('[data-save]').onclick = () => {
        store.update((st) => { st.profile.first = w.querySelector('[name=first]').value.trim() || ME().name; st.profile.last = w.querySelector('[name=last]').value.trim(); st.profile.age = vals.age; st.profile.height = vals.height; });
        close(); rerender();
      };
    },
  });
}
function weekSheet(ws) {
  const cur = [...(store.daysFor(ws) || [])];
  let picked = cur;
  sheet(`<div class="sh form">
    <h2>Jours libres de la semaine du ${store.parse(ws).getDate()} ${store.parse(ws).toLocaleDateString('fr-FR', { month: 'long' })}</h2>
    <p class="muted">Pour cette semaine seulement.</p>
    ${dayPicker(picked, 'data-ws')}
    <button class="btn big" data-save>Enregistrer</button></div>`, {
    onMount: (w, close) => {
      wirePick(w, 'data-ws', () => picked, (v) => (picked = v), true);
      w.querySelector('[data-save]').onclick = () => { store.setWeekDays(ws, picked); close(); rerender(); toast('Enregistré ✓'); sync.push().catch(() => {}); };
    },
  });
}
function timesSheet() {
  const s = S();
  const st = { variable: s.variable, days: [...s.days], time: s.reminders.session.time, timeWe: s.reminders.session.timeWe, bed: s.reminders.bed.time, wday: s.reminders.weigh.day };
  sheet(`<div class="sh form">
    <h2>Emploi du temps</h2>
    <div class="toggles">
      <button class="tog radio ${!st.variable ? 'on' : ''}" data-v="0">${icon('cal', 24)}<span><b>Toujours les mêmes jours</b></span><i></i></button>
      <button class="tog radio ${st.variable ? 'on' : ''}" data-v="1">${icon('sync', 24)}<span><b>Ça change chaque semaine</b><small>Question chaque dimanche soir</small></span><i></i></button>
    </div>
    <div data-fixed ${st.variable ? 'hidden' : ''}><h3>Mes jours libres</h3>${dayPicker(st.days)}</div>
    <h3>Rappel de séance en semaine</h3>${chipPick(WD_TIMES, st.time, 'data-time')}
    <h3>Rappel de séance le week-end</h3>${chipPick(WE_TIMES, st.timeWe, 'data-twe')}
    <h3>Rappel du coucher</h3>
    <div class="chips four">${['21:30', '22:00', '22:30', '23:00'].map((t) => `<button data-bed="${t}" class="${t === st.bed ? 'on' : ''}">${hm(t)}</button>`).join('')}</div>
    <h3>Jour de pesée</h3>${dayPicker([st.wday], 'data-wd')}
    <button class="btn big" data-save>Enregistrer</button></div>`, {
    cls: 'tall',
    onMount: (w, close) => {
      w.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => { st.variable = b.dataset.v === '1'; w.querySelectorAll('[data-v]').forEach((x) => x.classList.toggle('on', x === b)); w.querySelector('[data-fixed]').hidden = st.variable; }));
      wirePick(w, 'data-day', () => st.days, (v) => (st.days = v), true);
      wirePick(w, 'data-time', null, (v) => (st.time = v));
      wirePick(w, 'data-twe', null, (v) => (st.timeWe = v));
      wirePick(w, 'data-bed', null, (v) => (st.bed = v));
      wirePick(w, 'data-wd', null, (v) => (st.wday = +v));
      w.querySelector('[data-save]').onclick = () => {
        if (!st.variable && !st.days.length) return toast('Choisissez au moins un jour 🙂');
        store.update((x) => { x.variable = st.variable; x.days = st.days.length ? st.days : x.days; x.reminders.session.time = st.time; x.reminders.session.timeWe = st.timeWe; x.reminders.bed.time = st.bed; x.reminders.weigh.day = st.wday; });
        close(); rerender(); toast('Enregistré ✓');
      };
    },
  });
}
const SCREENS = { home, plan, stats, me };
boot();
