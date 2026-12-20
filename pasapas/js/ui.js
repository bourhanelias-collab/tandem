// ─────────────────────────────────────────────────────────────
// PAS À PAS — icônes, avatars illustrés, helpers d'interface
// ─────────────────────────────────────────────────────────────

const P = {
  home:   '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  dumb:   '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
  chart:  '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  user:   '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.2-6.5 8-6.5s7 2 8 6.5"/>',
  walk:   '<circle cx="13" cy="4.5" r="2"/><path d="m9 21 2.5-6.5L14 17v4M7 12l2.5-3.5 3.5-.5 2.5 3.5 3 1M11.5 14.5 13 8"/>',
  bike:   '<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17 9 9h6l3.5 8M9 9 12 17h-1M15 9l-1.5-3H11M12 17l3-8"/>',
  leaf:   '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19l8-8"/>',
  stretch:'<circle cx="12" cy="4.5" r="2"/><path d="M5 3l7 5 7-5M12 8v6M8 21l4-7 4 7"/>',
  moon:   '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  scale:  '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M7.5 10a5 5 0 0 1 9 0z"/><path d="M12 10l1.2-2"/>',
  heart:  '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
  bell:   '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  play:   '<path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z" fill="currentColor"/>',
  pause:  '<path d="M7 4h3.5v16H7zM13.5 4H17v16h-3.5z" fill="currentColor"/>',
  x:      '<path d="M6 6l12 12M18 6 6 18"/>',
  chev:   '<path d="m9 5 7 7-7 7"/>',
  back:   '<path d="m15 5-7 7 7 7"/>',
  arrow:  '<path d="M5 12h14M13 6l6 6-6 6"/>',
  ne:     '<path d="M7 17 17 7M8 7h9v9"/>',
  check:  '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  plus:   '<path d="M12 5v14M5 12h14"/>',
  minus:  '<path d="M5 12h14"/>',
  clock:  '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  watch:  '<rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6V2.5h6V6M9 18v3.5h6V18M12 10v2.5l1.5 1"/>',
  sound:  '<path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute:   '<path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
  skip:   '<path d="M5 5l9 7-9 7zM18 5v14"/>',
  sun:    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  knee:   '<path d="M8 3l2 8.5M16 21l-2.5-7.5"/><circle cx="11.8" cy="12.6" r="2.8"/><path d="M6 11.5c1.5-1 3-1.2 3.6-1M18 14c-1.5.8-3 1-3.4.9"/>',
  sync:   '<path d="M20 11a8 8 0 0 0-14.5-4.5L3 9M3 4v5h5M4 13a8 8 0 0 0 14.5 4.5L21 15M21 20v-5h-5"/>',
  send:   '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
  bt:     '<path d="m7 7 10 10-5 4V3l5 4L7 17"/>',
  dots:   '<circle cx="9" cy="12" r="1.6" fill="currentColor"/><circle cx="15" cy="12" r="1.6" fill="currentColor"/>',
  drop:   '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  cal:    '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  pin:    '<path d="M12 22s7-6.5 7-12.5a7 7 0 0 0-14 0C5 15.5 12 22 12 22z"/><circle cx="12" cy="9.5" r="2.5"/>',
  edit:   '<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',
  back10: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><text x="12" y="15.5" font-size="7.5" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none" font-family="system-ui">10</text>',
  fwd10:  '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/><text x="12" y="15.5" font-size="7.5" font-weight="700" text-anchor="middle" fill="currentColor" stroke="none" font-family="system-ui">10</text>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  info:   '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
};

export const icon = (name, size = 22, stroke = 2) =>
  `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;

// ─── Avatars illustrés (trait noir épais, aplats) ────────────
const K = '#151515';
function alaouiSVG() {
  const skin = '#B9825C', hair = '#CFCFCB', shirt = '#22344F';
  return `
  <path d="M14 214c4-44 34-64 86-64s82 20 86 64z" fill="${shirt}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
  <g stroke-linecap="round" stroke-width="3.2" fill="none">
    <path d="M40 182q8-10 16-6" stroke="#E7D6A2"/><path d="M48 196q6-12 16-10" stroke="#6FB0A2"/>
    <path d="M146 176q10-4 14 6" stroke="#E7D6A2"/><path d="M150 196q6-12 16-8" stroke="#6FB0A2"/>
    <path d="M30 204q6-6 12-2" stroke="#D98A4A"/><path d="M168 204q-6-8 -14-4" stroke="#D98A4A"/>
  </g>
  <path d="M84 120v32q16 12 32 0v-32z" fill="${skin}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M80 150l20 32 20-32" fill="${skin}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M74 146l14 30 12-14M126 146l-14 30-12-14" fill="${shirt}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="60" cy="94" r="11" fill="${skin}" stroke="${K}" stroke-width="5"/>
  <circle cx="140" cy="94" r="11" fill="${skin}" stroke="${K}" stroke-width="5"/>
  <g fill="${hair}" stroke="${K}" stroke-width="4.5">
    <circle cx="66" cy="70" r="12"/><circle cx="74" cy="54" r="13"/><circle cx="90" cy="44" r="14"/>
    <circle cx="109" cy="43" r="14"/><circle cx="125" cy="51" r="13"/><circle cx="135" cy="66" r="12"/>
  </g>
  <path d="M62 80c0-26 16-40 38-40s38 14 38 40v18c0 24-18 38-38 38S62 122 62 98z" fill="${skin}" stroke="${K}" stroke-width="5"/>
  <path d="M62 84C60 66 66 54 76 50c4-8 16-10 22-6 6-6 20-4 24 2 10 2 18 14 16 38-4-10-10-14-16-12-4-6-12-6-16-2-6-6-16-6-20 0-6-4-16 0-20 8-4 0-6 2-6 6z" fill="${hair}" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/>
  <g stroke="${K}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".55"><path d="M80 58q4-4 8 0M104 54q4-4 8 0M122 60q3-3 6 1"/></g>
  <path d="M64 100c2 18 16 34 36 34s34-16 36-34c-6 14-18 22-36 22s-30-8-36-22z" fill="#8E8E8A" opacity=".28"/>
  <g stroke="${K}" stroke-width="4" stroke-linecap="round" fill="none">
    <path d="M80 80q7-4 14-1M106 79q7-3 14 1"/>
    <path d="M101 92q-5 11 1 14"/>
  </g>
  <circle cx="88" cy="90" r="4.6" fill="${K}"/><circle cx="114" cy="90" r="4.6" fill="${K}"/>
  <g stroke="${K}" stroke-width="2" stroke-linecap="round" opacity=".5"><path d="M76 92l-4 2M126 92l4 2"/></g>
  <path d="M84 114q16-9 32 0-8 5-16 2-8 3-16-2z" fill="#E4E4E0" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M90 120q10 7 20 0" stroke="${K}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
  <path d="M92 127q8 11 16 0-8 4-16 0z" fill="#E4E4E0" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
}
function mariaSVG() {
  const skin = '#F2C7AA', hair = '#5B3B2E', top = '#F6A46E';
  return `
  <path d="M14 214c4-44 34-64 86-64s82 20 86 64z" fill="${top}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
  <g fill="none" stroke-width="3">
    <circle cx="44" cy="190" r="8" stroke="#E2669E"/><circle cx="44" cy="190" r="2.5" fill="#E2669E" stroke="none"/>
    <circle cx="156" cy="186" r="8" stroke="#E2669E"/><circle cx="156" cy="186" r="2.5" fill="#E2669E" stroke="none"/>
    <circle cx="128" cy="206" r="7" stroke="#E2669E"/><circle cx="70" cy="208" r="6" stroke="#E2669E"/>
    <path d="M24 176h20M26 202h12M160 168h18M168 204h14M100 196v14" stroke="#FFE0C8" stroke-linecap="round"/>
  </g>
  <path d="M70 154l-8 60" stroke="${K}" stroke-width="12" stroke-linecap="round"/>
  <path d="M84 118v32q16 12 32 0v-32z" fill="${skin}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M60 92c-6-40 14-58 40-58s46 18 40 58c-2 14-6 24-12 30L72 122c-6-6-10-16-12-30z" fill="${hair}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="62" cy="96" r="10" fill="${skin}" stroke="${K}" stroke-width="5"/>
  <circle cx="138" cy="96" r="10" fill="${skin}" stroke="${K}" stroke-width="5"/>
  <circle cx="61" cy="108" r="3.4" fill="#E9B949" stroke="${K}" stroke-width="1.5"/>
  <circle cx="139" cy="108" r="3.4" fill="#E9B949" stroke="${K}" stroke-width="1.5"/>
  <path d="M64 82c0-24 16-38 36-38s36 14 36 38v16c0 24-16 38-36 38S64 122 64 98z" fill="${skin}" stroke="${K}" stroke-width="5"/>
  <path d="M64 86c-2-28 14-46 38-46 22 0 36 16 34 44-8-14-20-22-36-24-10 6-24 12-36 26z" fill="${hair}" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/>
  <g stroke="#3A241B" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M96 46q16 4 28 20M84 58q8-6 16-8"/><path d="M134 70q8 10 6 22" stroke="${K}"/></g>
  <circle cx="80" cy="108" r="7" fill="#F09A9A" opacity=".35"/><circle cx="120" cy="108" r="7" fill="#F09A9A" opacity=".35"/>
  <g stroke="${K}" stroke-width="3.4" stroke-linecap="round" fill="none">
    <path d="M80 82q7-4 14-1M106 81q7-3 14 1"/>
    <path d="M101 93q-5 11 1 13"/>
    <path d="M89 117q11 7 22 0"/>
  </g>
  <circle cx="88" cy="92" r="4.4" fill="${K}"/><circle cx="113" cy="92" r="4.4" fill="${K}"/>
  <g stroke="${K}" stroke-width="2" stroke-linecap="round" opacity=".45"><path d="M76 94l-4 2M125 94l4 2M93 126q7 2 14 0"/></g>`;
}
// Avatar dans un rond de couleur
export function avatar(who, size = 64, bg) {
  const body = who === 'maria' ? mariaSVG() : alaouiSVG();
  const c = bg || (who === 'maria' ? '#FFD9C7' : '#D9DFFF');
  return `<svg class="avatar" width="${size}" height="${size}" viewBox="0 0 200 200" aria-hidden="true"><defs><clipPath id="av-${who}-${size}"><circle cx="100" cy="100" r="100"/></clipPath></defs><g clip-path="url(#av-${who}-${size})"><rect width="200" height="200" fill="${c}"/><g transform="translate(0 6)">${body}</g></g></svg>`;
}

// ─── Petits helpers ───────────────────────────────────────────
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt1 = (n) => (Math.round(n * 10) / 10).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const fmtMin = (m) => m >= 60 ? `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')}` : `${Math.round(m)} min`;
export const fmtHours = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return `${hh} h${mm ? ' ' + String(mm).padStart(2, '0') : ''}`; };
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export function haptic(ms = 12) { try { navigator.vibrate?.(ms); } catch {} }

export function toast(html, ms = 2800) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = h(`<div class="toast">${html}</div>`);
  document.body.appendChild(t);
  requestAnimationFrame(() => t.classList.add('in'));
  setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 400); }, ms);
}

// Anneau de progression
export function ring(pct, { size = 120, stroke = 12, color = '#151515', track = 'rgba(21,21,21,.08)', inner = '' } = {}) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, pct));
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="${stroke}"/>
    <circle class="ring-p" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 ${size / 2} ${size / 2})" style="--c:${c}"/></svg><div class="ring-in">${inner}</div></div>`;
}

// Feuille qui monte du bas (fermeture : fond, bouton, ou glisser vers le bas)
export function sheet(html, { onMount, onDismiss, cls = '' } = {}) {
  const wrap = h(`<div class="sheet-wrap"><div class="sheet-bg"></div><div class="sheet ${cls}"><div class="grab"></div>${html}</div></div>`);
  document.body.appendChild(wrap);
  const s = wrap.querySelector('.sheet');
  const bg = wrap.querySelector('.sheet-bg');
  let closed = false;
  const close = () => {
    if (closed) return; closed = true;
    s.style.transition = ''; s.style.transform = ''; bg.style.opacity = '';
    wrap.classList.remove('in'); setTimeout(() => wrap.remove(), 380);
  };
  const dismiss = () => { if (!closed) { close(); onDismiss?.(); } };
  bg.onclick = dismiss;
  wrap.querySelectorAll('[data-close]').forEach((b) => (b.onclick = close));
  let y0 = null, dy = 0, dragging = false;
  s.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; dy = 0; dragging = false; }, { passive: true });
  s.addEventListener('touchmove', (e) => {
    if (y0 == null) return;
    const d = e.touches[0].clientY - y0;
    if (!dragging) { if (d > 8 && s.scrollTop <= 0 && !e.target.closest('input')) { dragging = true; y0 = e.touches[0].clientY; s.style.transition = 'none'; } else if (d < -8) { y0 = null; return; } else return; }
    e.cancelable && e.preventDefault();
    dy = Math.max(0, e.touches[0].clientY - y0);
    s.style.transform = `translate(-50%, ${dy}px)`;
  }, { passive: false });
  s.addEventListener('touchend', () => {
    if (!dragging) { y0 = null; return; }
    y0 = null; dragging = false; s.style.transition = '';
    if (dy > 120) dismiss(); else s.style.transform = '';
  });
  requestAnimationFrame(() => wrap.classList.add('in'));
  onMount?.(wrap, close);
  return close;
}

// Confettis doux
export function confetti(colors = ['#DDF247', '#A9B6FF', '#FFB79C', '#8FCBEA', '#151515']) {
  const c = h('<canvas class="confetti"></canvas>');
  document.body.appendChild(c);
  const ctx = c.getContext('2d'), W = (c.width = innerWidth * 2), H = (c.height = innerHeight * 2);
  const ps = Array.from({ length: 110 }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .45, vx: (Math.random() - .5) * 26, vy: -Math.random() * 30 - 12, r: Math.random() * 10 + 6, c: colors[Math.floor(Math.random() * colors.length)], a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
  let t = 0;
  (function f() {
    ctx.clearRect(0, 0, W, H);
    ps.forEach((p) => { p.vy += .9; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); ctx.restore(); });
    if (++t < 150) requestAnimationFrame(f); else c.remove();
  })();
}

// Voix (lecture des consignes à voix haute, en français)
let voice = null;
function pickVoice() { const vs = speechSynthesis.getVoices(); voice = vs.find((v) => /fr[-_]FR/i.test(v.lang) && /google|natural|premium/i.test(v.name)) || vs.find((v) => /^fr/i.test(v.lang)) || null; }
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
export function say(text, on = true) {
  if (!on || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR'; u.rate = .95; if (voice) u.voice = voice;
    speechSynthesis.speak(u);
  } catch {}
}
export const hush = () => { try { speechSynthesis.cancel(); } catch {} };

// Petits bips (fin de minuterie)
let actx = null;
export function beep(n = 1, f = 880) {
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < n; i++) {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * .22;
      o.frequency.value = f; o.type = 'sine'; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.3, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .18);
      o.start(t); o.stop(t + .2);
    }
  } catch {}
}

// Garder l'écran allumé pendant une séance
let lock = null;
export async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator) { lock = await navigator.wakeLock.request('screen'); }
    else { await lock?.release(); lock = null; }
  } catch {}
}
document.addEventListener('visibilitychange', () => { if (lock && document.visibilityState === 'visible') keepAwake(true); });
