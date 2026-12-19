// ─────────────────────────────────────────────────────────────
// TANDEM — carte 3D isométrique de Bruxelles (Three.js)
// Bâtiments, rues, chemins, eau, parcs et arbres : données OpenStreetMap réelles.
// 1 km = 10 unités. x = est, z = sud.
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { MapControls } from '../vendor/MapControls.js';
import { ROUTES } from './data.js';

const K = 10;
const E = 1.8; // exagération des hauteurs (lisibilité en vue isométrique)
const COL = {
  bg: 0xf1efe8, plate: 0xe7e8e3, side: 0xd5d7d0, building: 0xf6f6f3, tree: 0x2fe39a, trunk: 0xf0702c,
};
const GROUND = {
  farm: 0xdcf0c2, garden: 0xa8efc9, park: 0x4feba6, cemetery: 0x9adfbb, wood: 0x26d488, pitch: 0x7df2bd,
  water: 0x8fd4ff, rail: 0xcfd1ca, road: 0xfdfdfb, path: 0xfff1d6,
};
// couleurs de sommet en espace linéaire (comme le reste de la scène)
const rgb = (h) => new THREE.Color(h).toArray().map((v) => Math.round(v * 255));

export function createMap(container, { statusOf, onSelect, colors, onReady }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(COL.bg);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const W = () => container.clientWidth, H = () => container.clientHeight;
  const frustum = 70;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -500, 1000);
  const dir = new THREE.Vector3(0.9, 1.25, 1.1).normalize();
  cam.position.copy(dir.clone().multiplyScalar(300));
  cam.zoom = 0.95;
  let dirty = true;
  const touch = () => { dirty = true; };

  // Lumières
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfd6cf, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  const SUN = new THREE.Vector3(-60, 120, 40);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.0;
  scene.add(sun, sun.target);

  // Socle (plateau arrondi avec tranche, comme une maquette)
  const bounds = { x0: -4.6, x1: 7.2, z0: -6.3, z1: 7.8 };
  const plate = new THREE.Shape();
  const r = 6, X0 = bounds.x0 * K, X1 = bounds.x1 * K, Z0 = bounds.z0 * K, Z1 = bounds.z1 * K;
  plate.moveTo(X0 + r, Z0); plate.lineTo(X1 - r, Z0); plate.quadraticCurveTo(X1, Z0, X1, Z0 + r);
  plate.lineTo(X1, Z1 - r); plate.quadraticCurveTo(X1, Z1, X1 - r, Z1); plate.lineTo(X0 + r, Z1);
  plate.quadraticCurveTo(X0, Z1, X0, Z1 - r); plate.lineTo(X0, Z0 + r); plate.quadraticCurveTo(X0, Z0, X0 + r, Z0);
  const pg = new THREE.ExtrudeGeometry(plate, { depth: 4, bevelEnabled: true, bevelSize: 0.8, bevelThickness: 0.8, bevelSegments: 4 });
  pg.rotateX(Math.PI / 2); pg.translate(0, -0.8, 0);
  const plateMesh = new THREE.Mesh(pg, [new THREE.MeshStandardMaterial({ color: COL.plate, roughness: 1 }), new THREE.MeshStandardMaterial({ color: COL.side, roughness: 1 })]);
  plateMesh.receiveShadow = true;
  scene.add(plateMesh);

  // ─── Ville réelle (chargée par tuiles dans un worker) ───
  const groundMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  const bMat = new THREE.MeshStandardMaterial({ color: COL.building, roughness: 0.85, flatShading: true, side: THREE.DoubleSide });
  const treeGeo = (() => {
    const crown = new THREE.IcosahedronGeometry(1, 0); crown.scale(1, 0.95, 1); crown.translate(0, 1.55, 0);
    const trunk = new THREE.BoxGeometry(0.26, 0.7, 0.26); trunk.translate(0, 0.35, 0);
    const paint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), col = new THREE.Color(c); for (let i = 0; i < n; i++) col.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
    const a = paint(crown, COL.tree), b = paint(trunk, COL.trunk);
    const g = new THREE.BufferGeometry();
    for (const k of ['position', 'color']) {
      const arr = new Float32Array(a.attributes[k].array.length + b.attributes[k].array.length);
      arr.set(a.attributes[k].array); arr.set(b.attributes[k].array, a.attributes[k].array.length);
      g.setAttribute(k, new THREE.BufferAttribute(arr, 3));
    }
    return g;
  })();
  const treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, flatShading: true });
  const treeMeshes = [];
  const dummy = new THREE.Object3D();
  const worker = new Worker(new URL('./mapworker.js', import.meta.url), { type: 'module' });
  const gc = {}; for (const [k, v] of Object.entries(GROUND)) gc[k] = rgb(v);
  worker.postMessage({ url: new URL('../map/bxl.bin', import.meta.url).href, colors: gc });
  let tilesIn = 0, readyFired = false;
  worker.onmessage = ({ data }) => {
    if (data.error) { console.error('map', data.error); if (!readyFired) { readyFired = true; onReady?.(); } return; }
    if (data.done) { worker.terminate(); if (!readyFired) { readyFired = true; onReady?.(); } return; }
    const { ground, chunks, trees } = data;
    if (ground.pos.length) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(ground.pos, 3));
      g.setAttribute('color', new THREE.BufferAttribute(ground.col, 3, true));
      const nrm = new Float32Array(ground.pos.length); for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
      g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
      const m = new THREE.Mesh(g, groundMat); m.receiveShadow = true; m.matrixAutoUpdate = false;
      scene.add(m);
    }
    for (const c of chunks) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(c.pos, 3));
      g.setIndex(new THREE.BufferAttribute(c.idx, 1));
      const m = new THREE.Mesh(g, bMat);
      m.scale.set(0.005, 0.005 * E, 0.005); m.updateMatrix(); m.matrixAutoUpdate = false;
      m.castShadow = true; m.receiveShadow = true;
      scene.add(m);
    }
    const n = trees.length / 3;
    if (n) {
      const tm = new THREE.InstancedMesh(treeGeo, treeMat, n);
      for (let i = 0; i < n; i++) {
        const s = trees[i * 3 + 2] * 0.01;
        dummy.position.set(trees[i * 3], 0, trees[i * 3 + 1]);
        dummy.scale.set(s, s * E * 0.75, s); dummy.rotation.y = i * 1.7; dummy.updateMatrix();
        tm.setMatrixAt(i, dummy.matrix);
      }
      tm.computeBoundingSphere();
      tm.castShadow = true; tm.receiveShadow = false;
      tm.userData.n = n;
      treeMeshes.push(tm); scene.add(tm);
      setTreeCount(tm);
    }
    renderer.shadowMap.needsUpdate = true;
    touch();
    if (++tilesIn === 12 && !readyFired) { readyFired = true; onReady?.(); }
  };
  // en vue d'ensemble, une partie des arbres suffit (ils font moins d'un pixel)
  let treeFrac = -1;
  function setTreeCount(tm) { tm.count = Math.max(1, Math.ceil(tm.userData.n * treeFrac)); }
  function updateTrees() {
    const f = Math.min(1, Math.max(0.25, cam.zoom / 3.5));
    if (Math.abs(f - treeFrac) < 0.05 && !(f === 1 && treeFrac !== 1)) return;
    treeFrac = f; treeMeshes.forEach(setTreeCount); renderer.shadowMap.needsUpdate = true;
  }
  updateTrees();

  // ─── Atomium (structure, absente des bâtiments) ───
  const chrome = new THREE.MeshStandardMaterial({ color: 0xdfe6ee, roughness: 0.15, metalness: 0.75 });
  const atom = new THREE.Group();
  const corners = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) corners.push(new THREE.Vector3(sx, sy, sz));
  corners.push(new THREE.Vector3(0, 0, 0));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 1, 1).normalize(), new THREE.Vector3(0, 1, 0));
  corners.forEach((v) => {
    v.applyQuaternion(q).multiplyScalar(1.3).add(new THREE.Vector3(0, 3.2, 0));
    const sph = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), chrome); sph.position.copy(v); sph.castShadow = true; atom.add(sph);
  });
  const centre = corners[8];
  corners.slice(0, 8).forEach((v) => {
    const len = v.distanceTo(centre);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, len, 8), chrome);
    tube.position.copy(v.clone().add(centre).multiplyScalar(0.5));
    tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().sub(centre).normalize());
    atom.add(tube);
  });
  atom.scale.setScalar(0.5);
  atom.position.set(-0.771 * K, 0, -5.36 * K);
  scene.add(atom);

  // ─── Parcours ───
  // posés au sol ; un second tracé « fantôme » reste visible derrière les bâtiments
  const routeObjs = {};
  let tubeR = 0;
  ROUTES.forEach((rt, ri) => {
    const closed = rt.path.length > 2 && Math.hypot(rt.path[0][0] - rt.path.at(-1)[0], rt.path[0][1] - rt.path.at(-1)[1]) < 0.01;
    const pts = (closed ? rt.path.slice(0, -1) : rt.path).map(([x, z]) => new THREE.Vector3(x * K, 0.04 + ri * 0.002, z * K));
    const curve = new THREE.CatmullRomCurve3(pts, closed, 'catmullrom', 0.1);
    const mat = new THREE.MeshStandardMaterial({ color: 0x0e0e12, roughness: 0.35 });
    const ghostMat = new THREE.MeshBasicMaterial({ color: 0x0e0e12, transparent: true, opacity: 0.5, depthTest: false, depthWrite: false });
    const mesh = new THREE.Mesh(undefined, mat);
    const ghost = new THREE.Mesh(undefined, ghostMat); ghost.renderOrder = 5;
    const glow = new THREE.Mesh(undefined, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, depthWrite: false, depthTest: false }));
    glow.renderOrder = 4;
    mesh.userData.id = rt.id;
    scene.add(glow, mesh, ghost);
    const runner = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false }));
    runner.renderOrder = 6;
    runner.visible = false; scene.add(runner);
    const box = new THREE.Box3().setFromPoints(pts);
    routeObjs[rt.id] = { mesh, ghost, glow, runner, curve, closed, n: pts.length, center: box.getCenter(new THREE.Vector3()), size: box.getSize(new THREE.Vector3()), start: pts[0] };
  });
  // épaisseur des tracés adaptée au zoom (fine en zoom proche pour laisser voir les rues)
  function updateTubes() {
    const rr = Math.min(0.22, Math.max(0.035, 0.24 / Math.pow(2, Math.floor(Math.log2(Math.max(1, cam.zoom))))));
    if (rr === tubeR) return;
    tubeR = rr;
    Object.values(routeObjs).forEach((o) => {
      const segs = Math.min(2400, o.n * 6);
      const g = new THREE.TubeGeometry(o.curve, segs, rr, 6, o.closed);
      o.mesh.geometry?.dispose(); o.mesh.geometry = g; o.ghost.geometry = g;
      o.glow.geometry?.dispose(); o.glow.geometry = new THREE.TubeGeometry(o.curve, segs, Math.max(rr * 2.4, 0.5 / Math.max(1, cam.zoom)), 6, o.closed);
      o.runner.scale.setScalar(rr * 2);
      // vue d'ensemble : tracés au premier plan ; vue rapprochée : masqués par les bâtiments, avec un fantôme
      const far = cam.zoom < 3;
      o.mesh.material.depthTest = !far; o.mesh.renderOrder = far ? 5 : 0; o.ghost.visible = !far;
    });
    touch();
  }
  updateTubes();

  // Pastilles HTML (étiquettes des parcours)
  const pinLayer = document.createElement('div');
  pinLayer.className = 'map-pins';
  container.appendChild(pinLayer);
  const pins = {};
  ROUTES.forEach((rt, i) => {
    const el = document.createElement('button');
    el.className = 'map-pin' + (rt.boss ? ' boss' : '') + (rt.legend ? ' legend' : '');
    el.dataset.id = rt.id;
    el.innerHTML = `<span class="pin-n">${rt.legend ? '♛' : rt.boss ? '★' : i + 1}</span><span class="pin-t">${rt.name}</span><span class="pin-lv">Niv. ${rt.level}</span>`;
    el.onclick = (e) => { e.stopPropagation(); select(rt.id); };
    pinLayer.appendChild(el);
    pins[rt.id] = el;
  });
  // étiquettes de lieux
  const places = [
    ['Grand-Place', 0, -0.25], ['Atomium', -0.77, -5.9], ['Bois de la Cambre', 1.8, 5.45], ['Forêt de Soignes', 4.3, 7.0],
    ['Cinquantenaire', 2.9, 1.35], ['Canal', -1.75, 1.4], ['Koekelberg', -2.5, -2.65], ['Flagey', 1.2, 2.05], ['ULB', 2.04, 3.55], ['VUB', 3.0, 2.5],
    ['Woluwe', 5.15, 1.95], ['Rouge-Cloître', 6.3, 3.3], ['Tour & Taxis', -0.2, -2.25], ['Laeken', 0.3, -4.6],
  ].map(([t, x, z]) => {
    const el = document.createElement('div'); el.className = 'map-place'; el.textContent = t; pinLayer.appendChild(el);
    return { el, v: new THREE.Vector3(x * K, 1, z * K) };
  });

  function applyStatuses() {
    ROUTES.forEach((rt) => {
      const st = statusOf(rt.id); // { state: 'locked'|'open'|'mine'|'theirs'|'both' }
      const o = routeObjs[rt.id];
      const c = { locked: 0x8e928b, open: 0x0e0e12, mine: colors.me, theirs: colors.them, both: 0xc8ee2c }[st.state];
      o.mesh.material.color.set(c); o.ghost.material.color.set(c);
      o.mesh.material.opacity = st.state === 'locked' ? 0.8 : 1;
      o.mesh.material.transparent = st.state === 'locked';
      pins[rt.id].dataset.state = st.state;
    });
  }
  applyStatuses();
  touch();

  // Contrôles
  const controls = new MapControls(cam, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minZoom = 0.45; controls.maxZoom = 40;
  controls.minPolarAngle = 0.35; controls.maxPolarAngle = 1.05;
  controls.zoomToCursor = true;
  controls.target.set(9, 0, 14);
  cam.position.copy(controls.target).add(dir.clone().multiplyScalar(300));
  controls.update();
  controls.addEventListener('change', touch);

  // Sélection au tap sur un tracé
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let downAt = null;
  renderer.domElement.addEventListener('pointerdown', (e) => (downAt = [e.clientX, e.clientY]));
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
    const rc = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    ray.params.Mesh = {};
    const hit = ray.intersectObjects(Object.values(routeObjs).map((o) => o.glow), false)[0];
    if (hit) { const id = Object.keys(routeObjs).find((k) => routeObjs[k].glow === hit.object); select(id); }
    else select(null);
  });

  // Animation caméra
  let anim = null;
  function flyTo(target, zoom, ms = 900) {
    anim = { t0: performance.now(), ms, fromT: controls.target.clone(), toT: target.clone(), fromZ: cam.zoom, toZ: zoom, off: cam.position.clone().sub(controls.target) };
  }

  let selected = null;
  function select(id, silent) {
    selected = id;
    Object.entries(routeObjs).forEach(([k, o]) => {
      o.glow.material.opacity = k === id ? 0.85 : 0;
      o.runner.visible = k === id;
      pins[k].classList.toggle('sel', k === id);
      pinLayer.classList.toggle('has-sel', !!id);
    });
    if (id) {
      const o = routeObjs[id];
      const span = Math.max(o.size.x, o.size.z, 6);
      const aspect = W() / H();
      const z = Math.min(8, Math.max(0.8, (frustum * aspect) / (span * 1.9)));
      flyTo(o.center.clone().add(new THREE.Vector3(0, 0, span * 0.45)), z);
    }
    touch();
    if (!silent) onSelect?.(id);
  }

  function resize() {
    const w = W(), hh = H();
    renderer.setSize(w, hh, false);
    renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = hh + 'px';
    const a = w / hh;
    cam.left = -frustum * a / 2; cam.right = frustum * a / 2; cam.top = frustum / 2; cam.bottom = -frustum / 2;
    cam.updateProjectionMatrix();
    touch();
  }
  resize();
  const ro = new ResizeObserver(resize); ro.observe(container);

  // Boucle de rendu
  let running = true, raf = 0;
  const v = new THREE.Vector3();
  function project(vec, el) {
    v.copy(vec).project(cam);
    const x = (v.x * 0.5 + 0.5) * W(), y = (-v.y * 0.5 + 0.5) * H();
    const vis = v.z < 1 && x > -60 && x < W() + 60 && y > -40 && y < H() + 40;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    el.style.visibility = vis ? 'visible' : 'hidden';
  }
  // L'ombre couvre une zone un peu plus grande que l'écran et n'est recalculée
  // que si la vue s'en éloigne (le calcul des ombres est le plus coûteux).
  let shadowC = new THREE.Vector3(1e9, 0, 0), shadowHalf = 0;
  const fitShadow = () => {
    const view = (frustum / cam.zoom) * 0.6 * Math.max(1, H() / W());
    if (cam.zoom < 1.6) {
      if (shadowHalf === -1) return;
      shadowHalf = -1;
      const c = new THREE.Vector3(((bounds.x0 + bounds.x1) / 2) * K, 0, ((bounds.z0 + bounds.z1) / 2) * K);
      sun.position.copy(c).add(SUN); sun.target.position.copy(c); sun.target.updateMatrixWorld();
      Object.assign(sun.shadow.camera, { left: -95, right: 95, top: 95, bottom: -95, near: 1, far: 400 });
      sun.shadow.camera.updateProjectionMatrix(); renderer.shadowMap.needsUpdate = true;
      return;
    }
    const c = controls.target;
    if (shadowHalf > 0 && view < shadowHalf * 0.75 && view > shadowHalf * 0.3 && c.distanceTo(shadowC) < shadowHalf - view * 1.05) return;
    const half = view * 1.9;
    shadowHalf = half; shadowC.copy(c);
    sun.position.copy(c).add(SUN); sun.target.position.copy(c); sun.target.updateMatrixWorld();
    Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 400 });
    sun.shadow.camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  };
  let lastZoom = 0;
  
  function loop(t) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    if (anim) {
      const k = Math.min(1, (t - anim.t0) / anim.ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      controls.target.lerpVectors(anim.fromT, anim.toT, e);
      cam.position.copy(controls.target).add(anim.off);
      cam.zoom = anim.fromZ + (anim.toZ - anim.fromZ) * e;
      cam.updateProjectionMatrix();
      if (k >= 1) anim = null;
    }
    controls.update();
    if (selected) {
      const o = routeObjs[selected];
      o.runner.position.copy(o.curve.getPointAt((t / 6000) % 1));
      o.glow.material.opacity = 0.55 + Math.sin(t / 300) * 0.25;
      dirty = true;
    }
    if (anim) dirty = true;
    if (!dirty) return;
    dirty = false;
    if (cam.zoom !== lastZoom) { updateTubes(); updateTrees(); }
    lastZoom = cam.zoom; fitShadow();
    renderer.render(scene, cam);
    ROUTES.forEach((rt) => project(routeObjs[rt.id].start, pins[rt.id]));
    const showPlaces = cam.zoom > 0.75;
    places.forEach((p) => { project(p.v, p.el); p.el.classList.toggle('on', showPlaces); });
    pinLayer.classList.toggle('compact', cam.zoom < 1.3);
    if (meOn) project(meV, meEl);
  }
  raf = requestAnimationFrame(loop);

  // Point « moi » (position GPS)
  const meEl = document.createElement('div');
  meEl.className = 'map-me'; meEl.style.visibility = 'hidden';
  pinLayer.appendChild(meEl);
  const meV = new THREE.Vector3(); let meOn = false;

  return {
    // x/z en km depuis la Grand-Place ; renvoie false si hors de la carte
    showMe(x, z, fly = true) {
      const inside = x > bounds.x0 && x < bounds.x1 && z > bounds.z0 && z < bounds.z1;
      if (!inside) { meOn = false; meEl.style.visibility = 'hidden'; return false; }
      meV.set(x * K, 0.05, z * K); meOn = true; touch();
      if (fly) { select(null, true); flyTo(new THREE.Vector3(x * K, 0, z * K), Math.max(cam.zoom, 6)); }
      return true;
    },
    select: (id) => select(id, true),
    view: (x, z, zoom) => { select(null, true); flyTo(new THREE.Vector3(x * K, 0, z * K), zoom, 10); },
    refresh: applyStatuses,
    overview: () => { select(null, true); flyTo(new THREE.Vector3(9, 0, 14), 0.95); },
    pause() { running = false; cancelAnimationFrame(raf); },
    resume() { if (!running) { running = true; dirty = true; raf = requestAnimationFrame(loop); } },
    dispose() { running = false; try { worker.terminate(); } catch (e) {} cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); renderer.dispose(); container.innerHTML = ''; },
  };
}
