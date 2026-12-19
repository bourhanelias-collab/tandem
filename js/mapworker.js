// TANDEM — worker : lit map/bxl.bin (données OpenStreetMap compactées) et prépare la géométrie 3D par tuile.
import { ShapeUtils, Vector2 } from '../vendor/three.module.min.js';

const LAYERS = ['farm', 'garden', 'park', 'cemetery', 'wood', 'pitch', 'water', 'rail', 'road', 'path'];
const LY = { farm: 0.004, garden: 0.006, park: 0.008, cemetery: 0.01, wood: 0.012, pitch: 0.014, water: 0.016, rail: 0.018, road: 0.02, path: 0.022 };
const S = 0.005; // 0,5 m → unités de scène (1 km = 10 unités)

async function load(url, colors) {
  const res = await fetch(url);
  let buf = new Uint8Array(await res.arrayBuffer());
  if (buf[0] === 0x1f && buf[1] === 0x8b) {
    const ds = new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip')));
    buf = new Uint8Array(await ds.arrayBuffer());
  }
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let o = 4;
  const nt = dv.getUint16(o, true); o += 2;
  const tiles = [];
  for (let t = 0; t < nt; t++) { const len = dv.getUint32(o, true); tiles.push(o + 4); o += 4 + len; }
  // les tuiles du centre d'abord
  tiles.sort((a, b) => { const da = Math.hypot(dv.getInt8(a), dv.getInt8(a + 1) - 1), db = Math.hypot(dv.getInt8(b), dv.getInt8(b + 1) - 1); return da - db; });
  for (const start of tiles) parseTile(dv, start, colors);
  postMessage({ done: true });
}

function readPoly(dv, p, ox, oz) {
  const nr = dv.getUint8(p.o); p.o += 1;
  const rings = [];
  for (let r = 0; r < nr; r++) {
    const n = dv.getUint16(p.o, true); p.o += 2;
    const pts = new Int32Array(n * 2);
    let x = ox, z = oz;
    for (let i = 0; i < n; i++) {
      const a = dv.getInt8(p.o);
      if (a === -128) { x += dv.getInt16(p.o + 1, true); z += dv.getInt16(p.o + 3, true); p.o += 5; }
      else { x += a; z += dv.getInt8(p.o + 1); p.o += 2; }
      pts[i * 2] = x; pts[i * 2 + 1] = z;
    }
    rings.push(pts);
  }
  return rings;
}

const area2 = (r) => { let s = 0; const n = r.length / 2; for (let i = 0, j = n - 1; i < n; j = i++) s += (r[j * 2] - r[i * 2]) * (r[j * 2 + 1] + r[i * 2 + 1]); return s; };
function triangulate(rings) {
  const toV = (r) => { const a = []; for (let i = 0; i < r.length; i += 2) a.push(new Vector2(r[i], r[i + 1])); return a; };
  const contour = toV(rings[0]), holes = rings.slice(1).map(toV);
  return { tris: ShapeUtils.triangulateShape(contour, holes), pts: [contour, ...holes].flat() };
}

function parseTile(dv, start, colors) {
  const p = { o: start };
  const tx = dv.getInt8(p.o), tz = dv.getInt8(p.o + 1); p.o += 2;
  const ox = tx * 2000, oz = tz * 2000; // 1 km en demi-mètres
  // ── sol ──
  const gpos = [], gcol = [];
  for (const L of LAYERS) {
    const n = dv.getUint32(p.o, true); p.o += 4;
    const c = colors[L], y = LY[L];
    for (let k = 0; k < n; k++) {
      const rings = readPoly(dv, p, ox, oz);
      try {
        const { tris, pts } = triangulate(rings);
        for (const t of tris) {
          const [i0, i1, i2] = t, A = pts[i0], B = pts[i1], C = pts[i2];
          // face vers le haut (+y) : (B-A)×(C-A) doit avoir une composante y positive
          const up = (C.x - A.x) * (B.y - A.y) - (B.x - A.x) * (C.y - A.y) > 0;
          for (const i of up ? [i0, i1, i2] : [i0, i2, i1]) { gpos.push(pts[i].x * S, y, pts[i].y * S); gcol.push(c[0], c[1], c[2]); }
        }
      } catch (e) { /* polygone dégénéré */ }
    }
  }
  // ── bâtiments ──
  const nb = dv.getUint32(p.o, true); p.o += 4;
  const blds = [];
  const edges = new Map();
  const key = (ax, az, bx, bz) => (ax + bx + 40000) * 100000 + (az + bz + 40000);
  for (let k = 0; k < nb; k++) {
    const h = dv.getUint8(p.o); p.o += 1;
    const rings = readPoly(dv, p, ox, oz);
    blds.push([h, rings]);
    for (const r of rings) {
      const n = r.length / 2;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, kk = key(r[i * 2], r[i * 2 + 1], r[j * 2], r[j * 2 + 1]);
        const m = edges.get(kk);
        edges.set(kk, m === undefined ? h + 1 : m < 512 ? m + (h + 1) * 512 : m);
      }
    }
  }
  const chunks = [];
  let pos = [], idx = [], nv = 0;
  const flush = () => { if (idx.length) chunks.push({ pos: new Int16Array(pos), idx: new Uint16Array(idx) }); pos = []; idx = []; nv = 0; };
  for (const [h, rings] of blds) {
    const total = rings.reduce((s, r) => s + r.length, 0);
    if (nv + total * 2 + 8 > 65000) flush();
    let tri;
    try { tri = triangulate(rings); } catch (e) { continue; }
    const base = nv;
    // toit
    for (const v of tri.pts) pos.push(v.x, h, v.y);
    nv += tri.pts.length;
    for (const t of tri.tris) idx.push(base + t[0], base + t[2], base + t[1]);
    // murs (seulement les façades visibles : un mur mitoyen n'est dessiné que s'il dépasse le voisin)
    let ro = base;
    for (const r of rings) {
      const n = r.length / 2;
      const cw = area2(r) > 0;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const m = edges.get(key(r[i * 2], r[i * 2 + 1], r[j * 2], r[j * 2 + 1]));
        let bottom = 0;
        if (m >= 512) {
          const h1 = (m % 512) - 1, h2 = Math.floor(m / 512) - 1;
          const other = h === h1 ? h2 : h1;
          if (other >= h) continue;
          bottom = other;
        }
        // sommets du haut (partagés avec le toit) + 2 sommets du bas
        const ta = ro + i, tb = ro + j;
        pos.push(r[i * 2], bottom, r[i * 2 + 1], r[j * 2], bottom, r[j * 2 + 1]);
        const ba = nv, bb = nv + 1; nv += 2;
        if (cw) idx.push(ta, ba, tb, tb, ba, bb); else idx.push(ta, tb, ba, tb, bb, ba);
      }
      ro += n;
    }
  }
  flush();
  // ── arbres ──
  const ntr = dv.getUint32(p.o, true); p.o += 4;
  const trees = new Float32Array(ntr * 3);
  for (let k = 0; k < ntr; k++) {
    trees[k * 3] = (ox + dv.getInt16(p.o, true)) * S; trees[k * 3 + 1] = (oz + dv.getInt16(p.o + 2, true)) * S; trees[k * 3 + 2] = dv.getUint8(p.o + 4) / 10;
    p.o += 5;
  }
  // mélange : on peut n'afficher qu'une partie des arbres en vue d'ensemble
  for (let i = ntr - 1; i > 0; i--) {
    const j = (i * 2654435761 >>> 0) % (i + 1);
    for (let c = 0; c < 3; c++) { const t = trees[i * 3 + c]; trees[i * 3 + c] = trees[j * 3 + c]; trees[j * 3 + c] = t; }
  }
  const g = { pos: new Float32Array(gpos), col: new Uint8Array(gcol) };
  postMessage({ tile: [tx, tz], ground: g, chunks, trees },
    [g.pos.buffer, g.col.buffer, trees.buffer, ...chunks.flatMap((c) => [c.pos.buffer, c.idx.buffer])]);
}

onmessage = (e) => load(e.data.url, e.data.colors).catch((err) => postMessage({ error: String(err) }));
