// ─────────────────────────────────────────────────────────────
// PAS À PAS — petit personnage animé qui montre chaque mouvement
// Vue de profil, 200×200, sol à y = 186. Deux poses A ⇄ B.
// ─────────────────────────────────────────────────────────────

const LOOK = {
  alaoui: { skin: '#B9825C', hair: '#CFCFCB', shirt: '#2D4468', pants: '#3A3D4C' },
  maria:  { skin: '#F2C7AA', hair: '#5B3B2E', shirt: '#F49A62', pants: '#3A3D4C' },
};
const K = '#151515';

// Poses (hd tête, nk épaules, hp hanche, e/h coude/main, k/f genou/cheville, t pointe du pied ; 1 = côté proche, 2 = côté éloigné)
const STAND = { hd: [100, 34], nk: [100, 56], hp: [100, 110], e1: [103, 84], h1: [105, 108], e2: [97, 84], h2: [95, 108], k1: [102, 148], f1: [102, 182], k2: [98, 148], f2: [98, 182] };
const SIT = { hd: [96, 72], nk: [90, 94], hp: [76, 142], e1: [96, 118], h1: [112, 134], e2: [94, 118], h2: [108, 136], k1: [112, 144], f1: [112, 182], k2: [109, 145], f2: [106, 182] };
const P = (base, o) => ({ ...base, ...o });

export const POSES = {
  chair_stand: { props: ['chair'], A: P(SIT, { e1: [114, 94], h1: [138, 94], e2: [112, 96], h2: [136, 96] }),
    B: P(STAND, { hd: [108, 34], nk: [106, 56], hp: [104, 108], e1: [130, 58], h1: [154, 58], e2: [128, 60], h2: [152, 60], k1: [110, 146], f1: [112, 182], k2: [107, 146], f2: [108, 182] }) },
  chair_stand_hands: { props: ['chair'], A: P(SIT, { e1: [80, 124], h1: [90, 144], e2: [78, 124], h2: [86, 144] }),
    B: P(STAND, { hd: [116, 50], nk: [110, 72], hp: [94, 122], e1: [100, 100], h1: [92, 142], e2: [98, 100], h2: [88, 142], k1: [110, 152], f1: [112, 182], k2: [107, 152], f2: [108, 182] }) },
  goblet: { props: ['chair'], gear: 'db1', A: P(SIT, { e1: [104, 116], h1: [108, 98], e2: [102, 118], h2: [106, 100] }),
    B: P(STAND, { hd: [108, 34], nk: [106, 56], hp: [104, 108], e1: [114, 84], h1: [118, 66], e2: [112, 86], h2: [116, 68], k1: [110, 146], f1: [112, 182], k2: [107, 146], f2: [108, 182] }) },
  wall_push: { props: ['wall'],
    A: { hd: [125, 45], nk: [118, 66], hp: [102, 115], e1: [142, 70], h1: [166, 72], e2: [140, 72], h2: [165, 76], k1: [91, 149], f1: [80, 182], k2: [89, 149], f2: [78, 182] },
    B: { hd: [144, 52], nk: [134, 72], hp: [112, 118], e1: [148, 92], h1: [166, 72], e2: [146, 94], h2: [165, 76], k1: [96, 151], f1: [80, 182], k2: [94, 151], f2: [78, 182] } },
  incline_plank: { props: ['table'], hold: true,
    A: { hd: [150, 56], nk: [138, 74], hp: [105, 122], e1: [144, 98], h1: [150, 120], e2: [142, 99], h2: [147, 120], k1: [85, 153], f1: [64, 182], k2: [83, 153], f2: [61, 182] },
    B: { hd: [150, 57], nk: [138, 75], hp: [105, 124], e1: [144, 99], h1: [150, 120], e2: [142, 100], h2: [147, 120], k1: [85, 154], f1: [64, 182], k2: [83, 154], f2: [61, 182] } },
  calf_raise: { props: ['chairR'],
    A: P(STAND, { e1: [116, 82], h1: [140, 96] }),
    B: P(STAND, { hd: [100, 26], nk: [100, 48], hp: [100, 102], e1: [116, 76], h1: [140, 94], k1: [102, 140], f1: [104, 174], t1: [114, 184], k2: [98, 140], f2: [100, 174], t2: [110, 184] }) },
  hip_ext: { props: ['chairR'],
    A: P(STAND, { e1: [116, 82], h1: [140, 96], e2: [114, 84], h2: [138, 98] }),
    B: P(STAND, { hd: [106, 36], nk: [104, 58], e1: [118, 82], h1: [140, 96], e2: [116, 84], h2: [138, 98], k1: [90, 144], f1: [78, 176] }) },
  knee_lift: { props: ['chairR'],
    A: P(STAND, { e1: [116, 82], h1: [140, 96], e2: [114, 84], h2: [138, 98] }),
    B: P(STAND, { e1: [116, 82], h1: [140, 96], e2: [114, 84], h2: [138, 98], k1: [134, 118], f1: [130, 154] }) },
  balance: { props: ['chairR'], hold: true,
    A: P(STAND, { e1: [116, 82], h1: [140, 96], k2: [118, 132], f2: [112, 166] }),
    B: P(STAND, { hd: [101, 34], e1: [117, 82], h1: [140, 96], k2: [119, 130], f2: [113, 164] }) },
  bridge: { props: ['mat'],
    A: { hd: [36, 168], nk: [58, 172], hp: [110, 174], e1: [82, 178], h1: [106, 180], e2: [80, 178], h2: [104, 180], k1: [138, 140], f1: [158, 178], k2: [136, 142], f2: [154, 178] },
    B: { hd: [36, 168], nk: [58, 170], hp: [108, 146], e1: [82, 178], h1: [106, 180], e2: [80, 178], h2: [104, 180], k1: [142, 132], f1: [158, 178], k2: [140, 134], f2: [154, 178] } },
  knee_ext: { props: ['chair'],
    A: P(SIT, { e1: [80, 124], h1: [92, 144], e2: [78, 124], h2: [88, 144] }),
    B: P(SIT, { e1: [80, 124], h1: [92, 144], e2: [78, 124], h2: [88, 144], f1: [150, 140], t1: [156, 128] }) },
  seated_march: { props: ['chair'],
    A: P(SIT, { e1: [80, 124], h1: [92, 144], e2: [78, 124], h2: [88, 144], k1: [110, 128], f1: [114, 166] }),
    B: P(SIT, { e1: [80, 124], h1: [92, 144], e2: [78, 124], h2: [88, 144], k2: [108, 128], f2: [112, 166] }) },
  curl: { gear: 'db2', A: P(STAND, { e1: [103, 84], h1: [106, 108], e2: [97, 84], h2: [98, 108] }), B: P(STAND, { e1: [103, 84], h1: [122, 66], e2: [97, 84], h2: [116, 66] }) },
  press: { props: ['chair'], gear: 'db2', A: P(SIT, { e1: [102, 110], h1: [104, 86], e2: [100, 112], h2: [102, 88] }), B: P(SIT, { e1: [94, 70], h1: [96, 46], e2: [92, 71], h2: [94, 47] }) },
  row: { props: ['chairF'], gear: 'db1',
    A: { hd: [156, 80], nk: [136, 90], hp: [92, 114], e1: [138, 116], h1: [138, 140], e2: [144, 116], h2: [150, 144], k1: [98, 148], f1: [92, 182], k2: [86, 148], f2: [78, 182] },
    B: { hd: [156, 80], nk: [136, 90], hp: [92, 114], e1: [114, 100], h1: [124, 122], e2: [144, 116], h2: [150, 144], k1: [98, 148], f1: [92, 182], k2: [86, 148], f2: [78, 182] } },
  march: { A: P(STAND, { k1: [122, 126], f1: [118, 162], e1: [92, 82], h1: [88, 104], e2: [110, 80], h2: [122, 96] }),
           B: P(STAND, { k2: [122, 126], f2: [118, 162], e2: [92, 82], h2: [88, 104], e1: [110, 80], h1: [122, 96] }) },
  walk: { A: P(STAND, { hd: [102, 34], nk: [102, 56], k1: [110, 146], f1: [122, 180], k2: [94, 148], f2: [80, 176], e1: [94, 82], h1: [86, 102], e2: [110, 80], h2: [120, 98] }),
          B: P(STAND, { hd: [102, 34], nk: [102, 56], k2: [110, 146], f2: [122, 180], k1: [94, 148], f1: [80, 176], e2: [94, 82], h2: [86, 102], e1: [110, 80], h1: [120, 98] }) },
  arm_circles: { A: P(STAND, { e1: [126, 60], h1: [152, 58], e2: [124, 62], h2: [150, 60] }), B: P(STAND, { e1: [104, 32], h1: [108, 8], e2: [102, 33], h2: [104, 9] }) },
  reach: { hold: false, A: P(STAND, {}), B: P(STAND, { hd: [100, 33], e1: [104, 32], h1: [106, 8], e2: [98, 32], h2: [96, 8] }) },
  ankles: { props: ['chair'], A: P(SIT, { e1: [80, 124], h1: [92, 144], e2: [78, 124], h2: [88, 144], f1: [146, 164], t1: [150, 152] }), B: P(SIT, { e1: [80, 124], h1: [92, 144], e2: [78, 124], h2: [88, 144], f1: [146, 164], t1: [158, 166] }) },
  calf_stretch: { props: ['wall'], hold: true,
    A: { hd: [140, 52], nk: [132, 72], hp: [112, 118], e1: [148, 70], h1: [166, 66], e2: [146, 72], h2: [165, 70], k1: [136, 148], f1: [134, 182], k2: [92, 150], f2: [72, 182] },
    B: { hd: [143, 54], nk: [135, 74], hp: [116, 120], e1: [150, 72], h1: [166, 66], e2: [148, 74], h2: [165, 70], k1: [140, 150], f1: [134, 182], k2: [96, 151], f2: [72, 182] } },
  ham_stretch: { props: ['chair'], hold: true,
    A: P(SIT, { hd: [104, 74], nk: [96, 96], e1: [112, 116], h1: [126, 136], e2: [110, 118], h2: [124, 138], k1: [112, 144], f1: [148, 168], t1: [152, 156] }),
    B: P(SIT, { hd: [114, 80], nk: [104, 100], e1: [120, 120], h1: [134, 142], e2: [118, 122], h2: [132, 144], k1: [112, 144], f1: [148, 168], t1: [152, 156] }) },
  breathe: { props: ['chair'], A: P(SIT, { e1: [80, 124], h1: [92, 140] }), B: P(SIT, { hd: [96, 70], e1: [94, 70], h1: [98, 46], e2: [92, 71], h2: [94, 47] }) },
  bike: { bike: true },
};

// ── Cinématique inverse simple pour les jambes du vélo ──
function ik(hip, foot, l1, l2, dir = 1) {
  const dx = foot[0] - hip[0], dy = foot[1] - hip[1];
  let d = Math.hypot(dx, dy); d = Math.min(d, l1 + l2 - .01);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const mx = hip[0] + a * dx / d, my = hip[1] + a * dy / d;
  return [mx + dir * hh * (-dy) / d * -1, my + dir * hh * dx / d * -1];
}
function bikePose(t) {
  const c = [112, 150], r = 15, a = t * Math.PI * 2;
  const f1 = [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  const f2 = [c[0] - r * Math.cos(a), c[1] - r * Math.sin(a)];
  const hp = [92, 106];
  return { hd: [124, 42], nk: [116, 62], hp, e1: [134, 78], h1: [148, 88], e2: [132, 80], h2: [146, 90],
    k1: ik(hp, f1, 38, 38), f1, k2: ik(hp, f2, 38, 38), f2 };
}

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function mix(A, B, t) {
  const o = {};
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const a = A[k] || (k[0] === 't' ? [A['f' + k[1]][0] + 11, 184] : B[k]);
    const b = B[k] || (k[0] === 't' ? [B['f' + k[1]][0] + 11, 184] : A[k]);
    o[k] = lerp(a, b, t);
  }
  return o;
}

const PROPS = {
  chair: `<g stroke="${K}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M54 92l4 54M56 146h42M60 146v40M94 146v40"/></g><path d="M56 146h42" stroke="#C99B6D" stroke-width="7" stroke-linecap="round"/>`,
  chairR: `<g stroke="${K}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M144 96v90M144 146h38M180 146v40"/></g><path d="M140 96h8" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`,
  chairF: `<g stroke="${K}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M140 146h38l4-54M144 146v40M176 146v40"/></g><path d="M140 146h38" stroke="#C99B6D" stroke-width="7" stroke-linecap="round"/>`,
  wall: `<rect x="168" y="14" width="22" height="172" rx="3" fill="#E4E2DA" stroke="${K}" stroke-width="3"/>`,
  table: `<g stroke="${K}" stroke-width="4" stroke-linecap="round"><path d="M136 122h56M146 122v64M186 122v64"/></g>`,
  mat: `<rect x="14" y="181" width="176" height="7" rx="3.5" fill="#B9C3FF" stroke="${K}" stroke-width="2.5"/>`,
  bike: `<g stroke="${K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M60 186h110M78 186l18-46M150 186l-12-50M96 140l16 10 26-14M90 108h12M96 110l2 30M138 136l6-42M134 92h20"/>
    <circle cx="112" cy="150" r="9" fill="#fff"/><path d="M150 186h-22"/></g>
    <rect x="148" y="68" width="22" height="16" rx="3" fill="#151515"/><rect x="151" y="71" width="16" height="10" rx="2" fill="#8FCBEA"/>`,
};

function draw(p, look, gear) {
  const seg = (a, b, w, c) => `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${K}" stroke-width="${w + 6}" stroke-linecap="round"/><path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const toe = (n) => p['t' + n] || [p['f' + n][0] + 11, Math.min(184, p['f' + n][1] + 2)];
  const leg = (n, far) => {
    const c = far ? shade(look.pants) : look.pants;
    return seg(p.hp, p['k' + n], 13, c) + seg(p['k' + n], p['f' + n], 11, c) + `<path d="M${p['f' + n][0]} ${p['f' + n][1]}L${toe(n)[0]} ${toe(n)[1]}" stroke="${K}" stroke-width="9" stroke-linecap="round"/>`;
  };
  const db = (hd) => `<g transform="translate(${hd[0]} ${hd[1]})"><rect x="-9" y="-3" width="18" height="6" rx="2" fill="${K}"/><rect x="-11" y="-7" width="6" height="14" rx="2" fill="#555"/><rect x="5" y="-7" width="6" height="14" rx="2" fill="#555"/></g>`;
  const arm = (n, far) => {
    const c = far ? shade(look.shirt) : look.shirt;
    return seg(p.nk, p['e' + n], 10, c) + seg(p['e' + n], p['h' + n], 8, far ? shade(look.skin) : look.skin)
      + ((gear === 'db2' || (gear === 'db1' && n === 1)) ? db(p['h' + n]) : '');
  };
  const torso = seg(p.nk, p.hp, 22, look.shirt);
  const head = `<circle cx="${p.hd[0] - 2}" cy="${p.hd[1] - 3}" r="14" fill="${look.hair}" stroke="${K}" stroke-width="3.5"/><circle cx="${p.hd[0] + 1}" cy="${p.hd[1] + 1}" r="12" fill="${look.skin}" stroke="${K}" stroke-width="3.5"/>`;
  const neck = seg(p.nk, lerp(p.nk, p.hd, .5), 7, look.skin);
  return arm(2, true) + leg(2, true) + neck + torso + head + leg(1) + arm(1);
}
function shade(hex) {
  const n = parseInt(hex.slice(1), 16), f = .78;
  return `rgb(${Math.round((n >> 16) * f)},${Math.round(((n >> 8) & 255) * f)},${Math.round((n & 255) * f)})`;
}

// Monte une animation dans un élément. Renvoie une fonction d'arrêt.
export function animate(el, poseKey, who = 'alaoui', { period = 2600, gear } = {}) {
  const def = POSES[poseKey] || POSES.march;
  const look = LOOK[who] || LOOK.alaoui;
  const g = gear ?? def.gear;
  const props = (def.bike ? ['bike'] : def.props || []).map((k) => PROPS[k]).join('');
  el.innerHTML = `<svg viewBox="-8 -12 216 206" class="fig"><path d="M8 186h184" stroke="${K}" stroke-opacity=".12" stroke-width="3" stroke-linecap="round"/>${props}<g class="fig-b"></g></svg>`;
  const body = el.querySelector('.fig-b');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0, t0 = performance.now(), alive = true;
  const per = def.bike ? 1400 : def.hold ? 4200 : period;
  const frame = (now) => {
    if (!alive) return;
    if (!el.isConnected) { alive = false; return; }
    const t = ((now - t0) % per) / per;
    const pose = def.bike ? bikePose(t) : mix(def.A, def.B, reduce ? 0 : (1 - Math.cos(t * Math.PI * 2)) / 2);
    body.innerHTML = draw(pose, look, g);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => { alive = false; cancelAnimationFrame(raf); };
}
// Image fixe (pour les listes)
export function still(poseKey, who = 'alaoui') {
  const def = POSES[poseKey] || POSES.march;
  const look = LOOK[who] || LOOK.alaoui;
  const props = (def.bike ? ['bike'] : def.props || []).map((k) => PROPS[k]).join('');
  const pose = def.bike ? bikePose(.15) : def.B;
  return `<svg viewBox="-8 -12 216 206" class="fig">${props}${draw(pose, look, def.gear)}</svg>`;
}
