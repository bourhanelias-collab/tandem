// ─────────────────────────────────────────────────────────────
// PAS À PAS — lecteur de séance plein écran
// Exercices guidés (animation + voix), vélo guidé, marche.
// ─────────────────────────────────────────────────────────────
import { EX, EFFORT, KINDS } from './data.js';
import * as store from './store.js';
import * as ble from './ble.js';
import { animate, still } from './figure.js';
import { icon, h, esc, say, hush, beep, haptic, keepAwake, clock, ring, confetti, toast, fmt1 } from './ui.js';

let root = null;
const S = () => store.get();
const voiceOn = () => S().voice;

function shell(cls = '') {
  root?.remove();
  root = h(`<div class="player ${cls}"><div class="pl-in"></div></div>`);
  document.body.appendChild(root);
  requestAnimationFrame(() => root.classList.add('in'));
  keepAwake(true);
  return root.querySelector('.pl-in');
}
function close() {
  hush(); keepAwake(false);
  const r = root; root = null;
  if (!r) return;
  r.classList.remove('in'); setTimeout(() => r.remove(), 350);
}
function confirmQuit(onQuit) {
  const m = h(`<div class="pl-confirm"><div><h3>Arrêter la séance ?</h3><p>Ce que vous avez déjà fait sera quand même compté.</p>
    <button class="btn" data-k>Continuer la séance</button><button class="btn ghost" data-q>Arrêter</button></div></div>`);
  root.appendChild(m);
  m.querySelector('[data-k]').onclick = () => m.remove();
  m.querySelector('[data-q]').onclick = () => { m.remove(); onQuit(); };
}
const topbar = (progress) => `
  <div class="pl-top">
    <button class="pl-x" data-quit aria-label="Arrêter">${icon('x', 26)}</button>
    <div class="pl-prog"><i style="width:${Math.round(progress * 100)}%"></i></div>
    <button class="pl-x" data-voice aria-label="Voix">${icon(voiceOn() ? 'sound' : 'mute', 24)}</button>
  </div>`;
function wireTop(el, onQuit) {
  el.querySelector('[data-quit]').onclick = () => confirmQuit(onQuit);
  el.querySelector('[data-voice]').onclick = (e) => {
    store.update((s) => (s.voice = !s.voice));
    e.currentTarget.innerHTML = icon(voiceOn() ? 'sound' : 'mute', 24);
    if (!voiceOn()) hush();
  };
}

// ═══ Séance d'exercices ═══════════════════════════════════════
export function runExercises(plan, onDone) {
  const sess = plan.session, who = S().me;
  const blocks = sess.blocks;
  const t0 = Date.now();
  let i = 0, timer = null, stopFig = null, paused = false;
  const el = shell('pl-ex');
  const clear = () => { clearInterval(timer); timer = null; stopFig?.(); stopFig = null; };
  const quit = () => { clear(); finish(true); };

  function show() {
    clear();
    if (i >= blocks.length) return finish(false);
    const b = blocks[i], ex = EX[b.ex];
    const timed = ex.unit === 'sec';
    el.innerHTML = `${topbar(i / blocks.length)}
      <div class="pl-fig" style="background:${KINDS[sess.kind]?.color || '#eee'}"></div>
      <div class="pl-body">
        <p class="pl-step">Exercice ${i + 1} sur ${blocks.length}${b.sets > 1 ? ` · série ${b.set}/${b.sets}` : ''}</p>
        <h2>${esc(ex.name)}</h2>
        <p class="pl-how">${esc(ex.how)}</p>
        ${ex.tip ? `<p class="pl-tip">${icon('info', 18)}<span>${esc(ex.tip)}</span></p>` : ''}
      </div>
      <div class="pl-act">${timed ? `<div class="pl-count" data-count></div>
        <div class="pl-row"><button class="btn ghost round" data-pause aria-label="Pause">${icon('pause', 24)}</button><button class="btn" data-next>Passer ${icon('skip', 20)}</button></div>`
        : `<p class="pl-reps"><b>${b.reps}</b> fois${/Alternez|Changez/.test(ex.how) ? ' <small>de chaque côté</small>' : ''}</p>
        <button class="btn big" data-next>${icon('check', 24, 2.6)} C’est fait</button>`}</div>`;
    wireTop(el, quit);
    stopFig = animate(el.querySelector('.pl-fig'), ex.pose, who);
    say(`${ex.name}. ${ex.how}${timed ? '' : ` ${b.reps} fois.`}`, voiceOn());
    el.querySelector('[data-next]').onclick = () => { haptic(15); next(); };
    if (timed) {
      let left = b.sec, ready = 5;
      const box = el.querySelector('[data-count]');
      const paint = () => {
        box.innerHTML = ready > 0
          ? ring(1, { size: 150, stroke: 12, color: '#151515', inner: `<span class="pl-ready">Prêt ?</span><b>${ready}</b>` })
          : ring(left / b.sec, { size: 150, stroke: 12, color: '#151515', inner: `<b>${left}</b><span>secondes</span>` });
      };
      paint();
      paused = false;
      el.querySelector('[data-pause]').onclick = (e) => { paused = !paused; e.currentTarget.innerHTML = icon(paused ? 'play' : 'pause', 24); };
      timer = setInterval(() => {
        if (paused) return;
        if (ready > 0) { ready--; if (ready === 0) { beep(1, 990); } paint(); return; }
        left--;
        if (left === Math.floor(b.sec / 2) && /mi-temps/.test(ex.how)) { say('On change de côté.', voiceOn()); beep(2, 700); }
        if (left <= 3 && left > 0) beep(1, 660);
        paint();
        if (left <= 0) { beep(2, 990); next(); }
      }, 1000);
    }
  }
  function next() {
    clear();
    i++;
    if (i >= blocks.length) return finish(false);
    rest();
  }
  function rest() {
    const nb = blocks[i], ex = EX[nb.ex];
    let left = sess.rest;
    el.innerHTML = `${topbar(i / blocks.length)}
      <div class="pl-rest">
        <p class="pl-step">Petite pause</p>
        <div class="pl-count" data-count></div>
        <p class="pl-breath">Respirez tranquillement, buvez une gorgée d’eau.</p>
        <div class="pl-nextup"><div class="pl-mini">${still(ex.pose, who)}</div><div><small>Ensuite</small><b>${esc(ex.name)}</b></div></div>
      </div>
      <div class="pl-act"><div class="pl-row"><button class="btn ghost" data-more>+15 s</button><button class="btn" data-go>Je suis prêt·e ${icon('arrow', 20)}</button></div></div>`;
    wireTop(el, quit);
    const box = el.querySelector('[data-count]');
    const paint = () => (box.innerHTML = ring(left / sess.rest, { size: 150, stroke: 12, color: '#151515', inner: `<b>${left}</b><span>secondes</span>` }));
    paint();
    say(`Pause. Ensuite : ${ex.name}.`, voiceOn());
    el.querySelector('[data-more]').onclick = () => { left += 15; paint(); };
    el.querySelector('[data-go]').onclick = () => show();
    timer = setInterval(() => { left--; paint(); if (left <= 3 && left > 0) beep(1, 660); if (left <= 0) show(); }, 1000);
  }
  function finish(early) {
    clear();
    const min = Math.max(1, Math.round((Date.now() - t0) / 60000));
    const doneCount = early ? i : blocks.length;
    if (early && doneCount < 1) { close(); return; }
    end({ kind: sess.kind, title: sess.title, min, extra: `${doneCount} exercice${doneCount > 1 ? 's' : ''}` }, onDone);
  }
  show();
}

// ═══ Vélo guidé ═══════════════════════════════════════════════
export function runBike(plan, onDone) {
  const sess = plan.session, who = S().me;
  const segs = sess.segs, total = segs.reduce((a, s) => a + s.min * 60, 0);
  let si = 0, segLeft = segs[0].min * 60, elapsed = 0, paused = false, stopFig = null, hrSum = 0, hrN = 0;
  const el = shell('pl-bike');
  const quit = () => finish();
  const off = ble.onData(() => paintLive());

  el.innerHTML = `${topbar(0)}
    <div class="pl-fig bike" data-fig></div>
    <div class="pl-body">
      <p class="pl-step" data-step></p>
      <h2 data-eff></h2>
      <p class="pl-how" data-talk></p>
      <p class="pl-tip" data-res></p>
    </div>
    <div class="pl-live" data-live></div>
    <div class="pl-act">
      <div class="pl-time"><div><small>Cette étape</small><b data-seg></b></div><div><small>Reste au total</small><b data-tot></b></div></div>
      <div class="pl-row"><button class="btn ghost round" data-pause aria-label="Pause">${icon('pause', 24)}</button><button class="btn" data-end>Terminer</button></div>
      ${ble.supported() ? `<div class="pl-bt"><button data-bike>${icon('bt', 16)} Relier le vélo</button><button data-hr>${icon('heart', 16)} Relier la montre</button></div>` : ''}
    </div>`;
  wireTop(el, quit);
  stopFig = animate(el.querySelector('[data-fig]'), 'bike', who);
  el.querySelector('[data-end]').onclick = () => confirmQuit(quit);
  el.querySelector('[data-pause]').onclick = (e) => { paused = !paused; e.currentTarget.innerHTML = icon(paused ? 'play' : 'pause', 24); };
  el.querySelector('[data-bike]')?.addEventListener('click', () => ble.connectBike().then((n) => toast(`Vélo relié : ${esc(n)}`)).catch(() => toast('Vélo introuvable. Ce n’est pas grave : la séance continue.')));
  el.querySelector('[data-hr]')?.addEventListener('click', () => ble.connectHr().then((n) => toast(`Montre reliée : ${esc(n)}`)).catch(() => toast('Montre introuvable. Activez « Diffuser la fréquence cardiaque » sur la montre.')));

  function paintSeg() {
    const s = segs[si], e = EFFORT[s.e];
    el.querySelector('[data-fig]').style.background = e.color;
    el.querySelector('[data-step]').textContent = `Étape ${si + 1} sur ${segs.length}`;
    el.querySelector('[data-eff]').textContent = e.label;
    el.querySelector('[data-talk]').textContent = `${s.say} ${e.talk}.`;
    el.querySelector('[data-res]').innerHTML = `${icon('info', 18)}<span>${e.res}</span>`;
    say(`${s.say} ${e.talk}.`, voiceOn());
  }
  function paintLive() {
    const L = ble.live, box = el.querySelector('[data-live]');
    if (!box) return;
    const items = [];
    if (L.bike) items.push(['km/h', fmt1(L.kmh)], ['tours/min', Math.round(L.rpm)], ['watts', Math.round(L.watts)]);
    if (L.bpm) items.push(['pulsations', L.bpm]);
    box.innerHTML = items.map(([k, v]) => `<div><b>${v}</b><small>${k}</small></div>`).join('');
  }
  function paintTime() {
    el.querySelector('[data-seg]').textContent = clock(segLeft);
    el.querySelector('[data-tot]').textContent = clock(Math.max(0, total - elapsed));
    el.querySelector('.pl-prog i').style.width = `${(elapsed / total) * 100}%`;
  }
  paintSeg(); paintTime(); paintLive();
  if (sess.note) setTimeout(() => toast(esc(sess.note), 6000), 600);
  const timer = setInterval(() => {
    if (paused) return;
    elapsed++; segLeft--;
    if (ble.live.bpm) { hrSum += ble.live.bpm; hrN++; }
    if (segLeft <= 3 && segLeft > 0) beep(1, 660);
    if (segLeft <= 0) {
      si++;
      if (si >= segs.length) { beep(3, 990); return finish(); }
      segLeft = segs[si].min * 60; beep(2, 880); paintSeg();
    }
    paintTime();
  }, 1000);
  function finish() {
    clearInterval(timer); stopFig?.(); off();
    const min = Math.round(elapsed / 60);
    if (min < 1) { close(); return; }
    const data = {};
    if (ble.live.km) data.km = Math.round(ble.live.km * 10) / 10;
    if (hrN) data.hr = Math.round(hrSum / hrN);
    end({ kind: 'bike', title: sess.title, min, data, extra: data.km ? `${fmt1(data.km)} km` : '' }, onDone);
  }
}

// ═══ Marche ═══════════════════════════════════════════════════
export function runWalk(plan, onDone) {
  const who = S().me, target = plan.minutes * 60;
  let elapsed = 0, paused = false, gps = null, km = 0, last = null, stopFig = null;
  const el = shell('pl-walk');
  const quit = () => finish();
  el.innerHTML = `${topbar(0)}
    <div class="pl-fig" data-fig style="background:#FFB79C"></div>
    <div class="pl-body center">
      <p class="pl-step">Objectif : ${plan.minutes} minutes</p>
      <div class="pl-big" data-t>0:00</div>
      <p class="pl-how" data-msg>Marchez à votre rythme : un peu essoufflé·e, mais capable de parler.</p>
      <p class="pl-km" data-km hidden></p>
    </div>
    <div class="pl-act">
      <div class="pl-row"><button class="btn ghost round" data-pause aria-label="Pause">${icon('pause', 24)}</button><button class="btn" data-end>Terminer</button></div>
      <div class="pl-bt"><button data-gps>${icon('pin', 16)} Mesurer la distance</button></div>
    </div>`;
  wireTop(el, quit);
  stopFig = animate(el.querySelector('[data-fig]'), 'walk', who, { period: 1100 });
  say(`C’est parti pour ${plan.minutes} minutes de marche. Bonne balade !`, voiceOn());
  el.querySelector('[data-end]').onclick = () => finish();
  el.querySelector('[data-pause]').onclick = (e) => { paused = !paused; e.currentTarget.innerHTML = icon(paused ? 'play' : 'pause', 24); };
  el.querySelector('[data-gps]').onclick = (e) => {
    if (gps != null || !navigator.geolocation) return;
    e.currentTarget.disabled = true; e.currentTarget.innerHTML = `${icon('pin', 16)} Distance mesurée`;
    el.querySelector('[data-km]').hidden = false;
    gps = navigator.geolocation.watchPosition((p) => {
      if (p.coords.accuracy > 40 || paused) return;
      const c = [p.coords.latitude, p.coords.longitude];
      if (last) {
        const R = 6371, dLat = (c[0] - last[0]) * Math.PI / 180, dLon = (c[1] - last[1]) * Math.PI / 180;
        const a = Math.sin(dLat / 2) ** 2 + Math.cos(last[0] * Math.PI / 180) * Math.cos(c[0] * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
        const d = 2 * R * Math.asin(Math.sqrt(a));
        if (d > 0.004 && d < 0.2) km += d;
        if (d < 0.004) return;
      }
      last = c;
      el.querySelector('[data-km]').textContent = `${fmt1(km)} km`;
    }, () => toast('GPS indisponible. Le temps reste compté.'), { enableHighAccuracy: true, maximumAge: 3000 });
  };
  const timer = setInterval(() => {
    if (paused) return;
    elapsed++;
    el.querySelector('[data-t]').textContent = clock(elapsed);
    el.querySelector('.pl-prog i').style.width = `${Math.min(100, (elapsed / target) * 100)}%`;
    if (elapsed === Math.round(target / 2)) say('Vous êtes à mi-chemin. C’est le moment de faire demi-tour !', voiceOn());
    if (elapsed === target) { beep(3, 990); say('Objectif atteint, bravo ! Vous pouvez continuer ou rentrer tranquillement.', voiceOn()); el.querySelector('[data-msg]').textContent = 'Objectif atteint ! Continuez si vous en avez envie.'; }
  }, 1000);
  function finish() {
    clearInterval(timer); stopFig?.();
    if (gps != null) navigator.geolocation.clearWatch(gps);
    const min = Math.round(elapsed / 60);
    if (min < 1) { close(); return; }
    end({ kind: 'walk', title: 'Marche', min, data: km > 0.05 ? { km: Math.round(km * 10) / 10 } : {}, extra: km > 0.05 ? `${fmt1(km)} km` : '' }, onDone);
  }
}

// ═══ Fin de séance : ressenti ═════════════════════════════════
function end(entry, onDone) {
  hush();
  const s = S(), knees = s.profile?.knees;
  const el = root.querySelector('.pl-in');
  root.className = 'player in pl-end';
  el.innerHTML = `
    <div class="pl-done">
      <div class="pl-badge">${icon('check', 46, 3)}</div>
      <h2>Bravo ${esc(s.profile.first)} !</h2>
      <p class="pl-sum"><b>${entry.min} min</b> ${entry.extra ? `· ${esc(entry.extra)}` : ''}</p>
      <h3>C’était comment ?</h3>
      <div class="feel">
        <button data-f="easy"><span>😌</span>Facile</button>
        <button data-f="ok"><span>🙂</span>Bien</button>
        <button data-f="hard"><span>😮‍💨</span>Difficile</button>
      </div>
      ${knees ? `<h3>Et vos genoux ?</h3><div class="feel two"><button data-k="0"><span>👍</span>Ça va</button><button data-k="1"><span>🤕</span>Un peu sensibles</button></div>` : ''}
      <button class="btn big" data-save disabled>Enregistrer</button>
    </div>`;
  confetti();
  say(`Bravo ${s.profile.first} ! C’était comment ?`, voiceOn());
  let feel = null, pain = knees ? null : false;
  const ready = () => (el.querySelector('[data-save]').disabled = !(feel && pain !== null));
  el.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { feel = b.dataset.f; el.querySelectorAll('[data-f]').forEach((x) => x.classList.toggle('on', x === b)); haptic(10); ready(); }));
  el.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { pain = b.dataset.k === '1'; el.querySelectorAll('[data-k]').forEach((x) => x.classList.toggle('on', x === b)); haptic(10); ready(); }));
  el.querySelector('[data-save]').onclick = () => {
    store.log({ kind: entry.kind, title: entry.title, min: entry.min, feel, pain, ...(entry.data || {}) });
    if (entry.kind !== 'walk') store.feedback(feel, knees ? pain : null);
    close();
    let msg = feel === 'easy' ? 'Noté ! La prochaine séance sera un peu plus soutenue.' : feel === 'hard' ? 'Noté ! On allège un peu la prochaine fois.' : 'Séance enregistrée ✓';
    if (pain) msg = 'Noté. On ménage vos genoux : exercices plus doux et vélo conseillé.';
    onDone?.(msg);
  };
}

export function start(plan, onDone) {
  if (plan.kind === 'walk') return runWalk(plan, onDone);
  if (plan.kind === 'bike') return runBike(plan, onDone);
  return runExercises(plan, onDone);
}
