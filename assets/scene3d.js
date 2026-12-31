// DJALLON — expérience cinématographique 3D (Three.js via CDN, sans build).
// 1) Intro plein écran : pot éclairé comme un bijou, caméra qui tourne, particules d'or, logo + « L'or pur des montagnes du Fouta Djallon ».
// 2) Scroll raconté : montagnes -> forêt -> ruche et abeilles -> apothéose du miel sur fond noir profond -> pots.
// 3) Visionneuse produit : chaque produit tourne, zoome, brille au toucher.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('gl');
const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const bar = document.getElementById('progressBar');
const section = document.getElementById('cine');
const acts = Array.from(document.querySelectorAll('.act'));
const cursor = document.getElementById('cursor');
const intro = document.getElementById('intro');
const introBar = document.getElementById('introBar');
const introSkip = document.getElementById('introSkip');
const RANGES = [[0, 0.11], [0.11, 0.28], [0.28, 0.45], [0.45, 0.61], [0.61, 0.79], [0.79, 0.9], [0.9, 1.0]];
// couleur de fond par étape (crème -> nuit -> aube dorée -> forêt -> or noir -> retour crème)
const BG = [[0.05, [243, 236, 221]], [0.10, [24, 19, 30]], [0.20, [58, 34, 30]], [0.28, [20, 26, 22]], [0.38, [14, 26, 20]], [0.45, [38, 26, 14]], [0.52, [26, 18, 10]], [0.61, [9, 7, 6]], [0.79, [10, 8, 7]], [0.83, [232, 222, 204]], [0.95, [243, 236, 221]]];

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function bgAt(p) {
  for (let i = 0; i < BG.length - 1; i++) {
    if (p >= BG[i][0] && p <= BG[i + 1][0]) {
      const k = ss(BG[i][0], BG[i + 1][0], p), a = BG[i][1], b = BG[i + 1][1];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    }
  }
  const last = BG[BG.length - 1][1]; return [last[0], last[1], last[2]];
}

function glowTex(rgb) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(' + rgb + ',1)'); grd.addColorStop(0.35, 'rgba(' + rgb + ',.45)'); grd.addColorStop(1, 'rgba(' + rgb + ',0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/* ---------- géométries et matériaux partagés ---------- */
const H = 2.0;
const profile = [[0.001, -H / 2], [0.86, -H / 2], [0.98, -H / 2 + 0.16], [1.02, -H / 2 + 0.5], [1.0, H / 2 - 0.5], [0.86, H / 2 - 0.22], [0.8, H / 2 - 0.12], [0.78, H / 2 - 0.02]].map(([x, y]) => new THREE.Vector2(x, y));
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xfff8ec, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.32, clearcoat: 1, clearcoatRoughness: 0.03, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.4 });
const glassGeo = new THREE.LatheGeometry(profile, 56);
const hp = profile.map((p) => new THREE.Vector2(Math.max(0.001, p.x - 0.05), p.y * 0.9)); hp[0].x = 0.001;
const honeyMat = new THREE.MeshPhysicalMaterial({ color: 0xd98706, roughness: 0.14, metalness: 0.05, emissive: 0x6a3300, emissiveIntensity: 0.55, transparent: true, opacity: 0.97, clearcoat: 1 });
const honeyGeo = new THREE.LatheGeometry(hp, 44);
const cloth = new THREE.MeshStandardMaterial({ color: 0xf4e7cf, roughness: 0.95 });
const lidGeo = new THREE.CylinderGeometry(0.87, 0.85, 0.26, 36);
const lidTopGeo = new THREE.SphereGeometry(0.86, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
const twineGeo = new THREE.TorusGeometry(0.87, 0.035, 10, 44);
const twineMat = new THREE.MeshStandardMaterial({ color: 0x9a7a4e, roughness: 0.9 });
const amber = new THREE.MeshPhysicalMaterial({ color: 0xe39a12, roughness: 0.08, emissive: 0x8a4600, emissiveIntensity: 0.6, clearcoat: 1 });
const dropGeo = new THREE.SphereGeometry(0.085, 12, 12);

function hexCells(mat, group, n) {
  let geo = null;
  const pos = [[0, 0], [0.62, 0], [-0.62, 0], [0.31, 0.54], [-0.31, 0.54], [0.31, -0.54], [-0.31, -0.54], [0, 1.08], [0, -1.08]];
  for (let i = 0; i < n; i++) {
    const [cx, cy] = pos[i % pos.length];
    if (!geo) { const sh = new THREE.Shape(); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6, x = Math.cos(a) * 0.34, y = Math.sin(a) * 0.34; k ? sh.lineTo(x, y) : sh.moveTo(x, y); } geo = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018 }); }
    const m = new THREE.Mesh(geo, mat); m.position.set(cx, cy, 0.1 + (i % 2) * 0.06); m.rotation.z = 0.52; group.add(m);
  }
  return group;
}

function makeJar(stream, open) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(glassGeo, glassMat));
  const hny = new THREE.Mesh(honeyGeo, honeyMat); hny.position.y = -0.08; g.add(hny);
  if (!open) {
    const lid = new THREE.Mesh(lidGeo, cloth); lid.position.y = H / 2 + 0.02; g.add(lid);
    const lt = new THREE.Mesh(lidTopGeo, cloth); lt.scale.y = 0.2; lt.position.y = H / 2 + 0.14; g.add(lt);
    const tw = new THREE.Mesh(twineGeo, twineMat); tw.rotation.x = Math.PI / 2; tw.position.y = H / 2 - 0.1; g.add(tw);
  }
  if (stream) {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.6, H / 2 - 0.12, 0.22), new THREE.Vector3(0.68, H / 2 - 0.95, 0.26), new THREE.Vector3(0.6, -0.35, 0.27), new THREE.Vector3(0.64, -1.32, 0.2)]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.045, 8, false), amber));
    const dr = new THREE.Mesh(dropGeo, amber); dr.name = 'drop'; g.add(dr);
  }
  return g;
}

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const DPR = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(DPR); renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0812, 0.0);
  const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 160);

  scene.add(new THREE.HemisphereLight(0xfff6e6, 0x5a3a14, 1.35));
  const key = new THREE.DirectionalLight(0xfff0cc, 2.4); key.position.set(4, 5.5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffb347, 1.9); rim.position.set(-5, 2, -4); scene.add(rim);
  const fill = new THREE.PointLight(0xffc46b, 12, 16); fill.position.set(0, -2.4, 3.4); scene.add(fill);
  const gold = new THREE.PointLight(0xffb020, 0, 22); gold.position.set(0, 2.6, 1.5); scene.add(gold);

  /* ===== POT PRINCIPAL ===== */
  const jar = makeJar(true); scene.add(jar);
  const drop = jar.getObjectByName('drop');

  /* ===== MONTAGNES ===== */
  const mtn = new THREE.Group(); scene.add(mtn);
  function ridge(z, amp, base, color, seed) {
    const sh = new THREE.Shape(); sh.moveTo(-40, base);
    for (let x = -40; x <= 40; x += 1.2) sh.lineTo(x, base + amp * (0.55 + 0.45 * Math.sin(x * 0.13 + seed)) * (0.6 + 0.4 * Math.sin(x * 0.31 + seed * 2.1)));
    sh.lineTo(40, base); sh.lineTo(40, -12); sh.lineTo(-40, -12);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color, fog: true }));
    m.position.z = z; return m;
  }
  mtn.add(ridge(-26, 11, -3, 0x241a2e, 0.4));
  mtn.add(ridge(-19, 8.5, -2.5, 0x35233a, 1.9));
  mtn.add(ridge(-13, 6.2, -2, 0x4a2f34, 3.3));
  const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('255,196,110'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.95 }));
  sunSprite.scale.set(26, 26, 1); sunSprite.position.set(2.5, 4.2, -30); mtn.add(sunSprite);

  /* ===== FORÊT ===== */
  const forest = new THREE.Group(); scene.add(forest);
  const coneG = new THREE.ConeGeometry(1, 3.6, 7), trunkG = new THREE.CylinderGeometry(0.09, 0.12, 1.1, 6);
  const leafA = new THREE.MeshStandardMaterial({ color: 0x14301f, roughness: 1 });
  const leafB = new THREE.MeshStandardMaterial({ color: 0x1d3a24, roughness: 1 });
  const bark = new THREE.MeshStandardMaterial({ color: 0x2a1c10, roughness: 1 });
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < 46; i++) {
    const g = new THREE.Group();
    const h = 0.7 + rnd() * 0.9;
    const c = new THREE.Mesh(coneG, i % 2 ? leafA : leafB); c.scale.set(h, h, h); c.position.y = 1.1 * h + 0.9 * h; g.add(c);
    const t = new THREE.Mesh(trunkG, bark); t.scale.setScalar(h); t.position.y = 0.55 * h; g.add(t);
    g.position.set((rnd() - 0.5) * 13, -1.4, -9 + rnd() * 17);
    forest.add(g);
  }
  const mist = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('255,214,150'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.32 }));
  mist.scale.set(22, 12, 1); mist.position.set(0, 2, -7); forest.add(mist);

  /* ===== RUCHE + RAYON + ABEILLES ===== */
  const hive = new THREE.Group(); scene.add(hive);
  const straw = new THREE.MeshStandardMaterial({ color: 0xd0a45a, roughness: 0.92 });
  const strawDark = new THREE.MeshStandardMaterial({ color: 0xb07f36, roughness: 0.95 });
  const skep = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12; skep.push(new THREE.Vector2(0.35 + Math.sin(t * Math.PI * 0.92) * 1.0, -1.0 + t * 2.0)); }
  hive.add(new THREE.Mesh(new THREE.LatheGeometry(skep, 36), straw));
  for (let i = 0; i < 5; i++) { const r = 1.25 * Math.sin(((i + 1) / 6.4) * Math.PI * 0.92) + 0.3; const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 8, 36), strawDark); ring.rotation.x = Math.PI / 2; ring.position.y = -0.95 + (i + 0.5) * 0.36; hive.add(ring); }
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), new THREE.MeshStandardMaterial({ color: 0x2a1a08, roughness: 1 })); hole.position.set(0, -0.45, 1.06); hive.add(hole);
  const cellMat = new THREE.MeshStandardMaterial({ color: 0xe8a31b, roughness: 0.28, metalness: 0.05, emissive: 0x5a2c00, emissiveIntensity: 0.45 });
  const comb = hexCells(cellMat, new THREE.Group(), 9); comb.position.set(2.0, -0.1, 0.7); comb.rotation.y = -0.5; comb.scale.setScalar(0.86); hive.add(comb);
  const bees = [];
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), new THREE.MeshStandardMaterial({ color: 0x2a1a08, roughness: 0.6 })); body.scale.set(1.25, 0.9, 0.9); b.add(body);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 6, 14), new THREE.MeshStandardMaterial({ color: 0xe8a31b, roughness: 0.6 })); band.rotation.y = Math.PI / 2; b.add(band);
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 0.3, side: THREE.DoubleSide });
    const wl = new THREE.Mesh(new THREE.CircleGeometry(0.15, 10), wingMat); wl.position.set(0, 0.11, 0.11); wl.rotation.x = -0.9; b.add(wl);
    const wr = wl.clone(); wr.position.z = -0.11; b.add(wr);
    b.userData = { r: 1.8 + rnd() * 1.0, ph: rnd() * 6.28, sp: 0.45 + rnd() * 0.5, y: (rnd() - 0.5) * 1.5, w: [wl, wr] };
    hive.add(b); bees.push(b);
  }

  /* ===== APOTHÉOSE : pot ouvert, miel versé ===== */
  const pour = new THREE.Group(); scene.add(pour);
  const openJar = makeJar(false, true); pour.add(openJar);
  const streamGeo = new THREE.CylinderGeometry(0.075, 0.11, 3.2, 16, 1, true);
  const pourStream = new THREE.Mesh(streamGeo, amber.clone()); pourStream.position.y = H / 2 + 1.6; pour.add(pourStream);
  const pourGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('255,170,40'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.75 }));
  pourGlow.scale.set(9, 9, 1); pourGlow.position.set(0, 1.2, -1); pour.add(pourGlow);
  const pourPool = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.0, 0.12, 40), amber.clone()); pourPool.position.y = -H / 2 - 0.22; pour.add(pourPool);

  /* ===== RANGÉE DE POTS ===== */
  const row = new THREE.Group(); scene.add(row);
  const rowJars = [-2.35, 0, 2.35].map((x, i) => { const j = makeJar(i === 1); j.position.x = x; j.scale.setScalar(i === 1 ? 0.95 : 0.72); j.position.y = i === 1 ? 0 : -0.2; row.add(j); return j; });

  /* ===== PARTICULES DORÉES ===== */
  const N = 320, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const r = 1.6 + rnd() * 6.5, t = rnd() * 6.28, y = (rnd() - 0.5) * 7; pos[i * 3] = Math.cos(t) * r; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(t) * r * 0.7; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const partMat = new THREE.PointsMaterial({ color: 0xffc24d, size: 0.06, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending });
  const particles = new THREE.Points(pg, partMat); scene.add(particles);

  /* ===== PILOTAGE ===== */
  const st = { p: 0, tx: 0, mx: 0, my: 0, done: false };
  const readP = () => { const r = section.getBoundingClientRect(), tot = r.height - window.innerHeight; return tot > 0 ? clamp(-r.top / tot, 0, 1) : 0; };
  st.tx = readP();
  function onScroll() {
    st.tx = readP();
    const doc = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + clamp(window.scrollY / Math.max(1, doc), 0, 1) + ')';
    st.done = section.getBoundingClientRect().bottom <= window.innerHeight * 0.5;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', (e) => { st.mx = (e.clientX / window.innerWidth - 0.5) * 2; st.my = (e.clientY / window.innerHeight - 0.5) * 2; }, { passive: true });
  window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight, false); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); });

  const m = () => window.innerWidth < 720;
  const CAM = [
    { p: 0.05, pos: [0, 0.25, 7.4], tgt: [0, 0.02, 0], z: 1.32 },
    { p: 0.20, pos: [0, 1.3, 6.2], tgt: [0, 1.7, -12], z: 1.2 },
    { p: 0.36, pos: [0, 1.1, 4.6], tgt: [0, 1.3, -6], z: 1.15 },
    { p: 0.53, pos: [0, 0.6, 5.2], tgt: [0.1, 0.15, 0], z: 1.22 },
    { p: 0.69, pos: [0, 1.4, 6.0], tgt: [0, 0.95, 0], z: 1.2 },
    { p: 0.84, pos: [0, 0.15, 8.4], tgt: [0, 0.0, 0], z: 1.22 },
    { p: 0.95, pos: [0, 0.3, 9.4], tgt: [0, 0.1, 0], z: 1.18 }
  ];
  function camAt(p) {
    let a = CAM[0], b = CAM[CAM.length - 1];
    for (let i = 0; i < CAM.length - 1; i++) if (p >= CAM[i].p && p <= CAM[i + 1].p) { a = CAM[i]; b = CAM[i + 1]; break; }
    const k = ss(a.p, b.p, p);
    const L = (x, y) => x + (y - x) * k;
    return { pos: [L(a.pos[0], b.pos[0]), L(a.pos[1], b.pos[1]), L(a.pos[2], b.pos[2]) * (m() ? 1.12 : 1)], tgt: [L(a.tgt[0], b.tgt[0]), L(a.tgt[1], b.tgt[1]), L(a.tgt[2], b.tgt[2])], z: L(a.z, b.z) };
  }
  const camPos = new THREE.Vector3(0, 0.25, 7.4), camTgt = new THREE.Vector3(0, 0, 0), vP = new THREE.Vector3(), vT = new THREE.Vector3();

  function applyActs(p) {
    for (let i = 0; i < acts.length; i++) {
      const [a, b] = RANGES[i];
      const inK = ss(a - 0.004, a + 0.02, p), outK = ss(b - 0.02, b + 0.004, p);
      const on = i === 0 ? (1 - outK) : inK * (1 - outK);
      const el = acts[i];
      el.style.opacity = on.toFixed(3);
      el.style.transform = 'translate3d(0,' + ((1 - inK) * 46 - outK * 46).toFixed(2) + 'px,0) scale(' + (0.96 + 0.04 * on).toFixed(4) + ')';
      el.classList.toggle('is-on', on > 0.5);
      el.setAttribute('aria-hidden', on < 0.05 ? 'true' : 'false');
    }
  }

  /* ===== INTRO ===== */
  let t0 = performance.now(), introDone = reduce;
  const INTRO_MS = 3200;
  function endIntro() {
    if (introDone) return;
    introDone = true;
    if (intro) { intro.classList.add('done'); setTimeout(() => { if (intro && intro.parentNode) intro.parentNode.removeChild(intro); }, 900); }
    document.body.classList.remove('intro-lock');
    window.dispatchEvent(new Event('scroll'));
  }
  if (introSkip) introSkip.addEventListener('click', endIntro);
  if (reduce) { if (intro) intro.remove(); document.body.classList.remove('intro-lock'); } else { document.body.classList.add('intro-lock'); }

  function drawIntro(now, t) {
    const u = clamp((now - t0) / INTRO_MS, 0, 1);
    if (introBar) introBar.style.transform = 'scaleX(' + u.toFixed(3) + ')';
    const a = -0.55 + u * 1.1;
    const r = 7.6 - 1.4 * ss(0.1, 0.9, u);
    camera.position.set(Math.sin(a) * r, 0.55 + Math.sin(u * 3.1) * 0.25, Math.cos(a) * r);
    camera.lookAt(0, 0.05, 0);
    document.body.style.backgroundColor = '#070605';
    jar.visible = true; jar.scale.setScalar(0.75 + 0.35 * ss(0, 0.8, u));
    jar.position.set(0, 0, 0); jar.rotation.y = u * 2.6; jar.rotation.z = Math.sin(t * 0.5) * 0.02;
    if (drop) { drop.position.set(0.63, H / 2 - 0.15 - ((t * 0.6) % 1) * (H + 0.3), 0.22); drop.scale.setScalar(0.9 + Math.sin(t * 4) * 0.1); }
    gold.intensity = 40 * ss(0.05, 0.5, u);
    partMat.opacity = 0.85; particles.rotation.y = t * 0.06;
    mtn.visible = false; forest.visible = false; hive.visible = false; pour.visible = false; row.visible = false;
    if (u >= 1) endIntro();
  }

  function drawStory(now, t) {
    const p = st.p;
    applyActs(p);
    canvas.classList.toggle('off', st.done);
    const bg = bgAt(p);
    if (!st.done) document.body.style.backgroundColor = 'rgb(' + Math.round(bg[0]) + ',' + Math.round(bg[1]) + ',' + Math.round(bg[2]) + ')';
    const bright = (bg[0] + bg[1] + bg[2]) / 3;
    const dark = clamp(1 - bright / 160, 0, 1);
    scene.fog.color.setRGB(bg[0] / 255, bg[1] / 255, bg[2] / 255);
    scene.fog.density = 0.002 + dark * 0.028;
    gold.intensity = 8 + dark * 22 + (p > 0.6 && p < 0.8 ? 40 * Math.sin(clamp((p - 0.61) / 0.18, 0, 1) * Math.PI) : 0);
    partMat.opacity = 0.25 + dark * 0.6;

    const c = camAt(p);
    vP.set((c.pos[0] + st.mx * 0.35) * c.z, (c.pos[1] - st.my * 0.25) * c.z, c.pos[2]);
    vT.set(c.tgt[0], c.tgt[1], c.tgt[2]);
    camPos.lerp(vP, 0.1); camTgt.lerp(vT, 0.1);
    camera.position.copy(camPos); camera.lookAt(camTgt);

    const wide = !m();

    // HERO + PRODUITS : le pot
    const a0 = 1 - ss(0.075, 0.105, p), a5 = ss(0.77, 0.81, p) * (1 - ss(0.895, 0.925, p));
    jar.visible = a0 > 0.01 || a5 > 0.01;
    if (jar.visible) {
      const heroX = wide ? 1.9 : 0, heroY = wide ? 0.05 : 0.95;
      jar.position.set(a0 * heroX, a0 * heroY + Math.sin(t * 0.9) * 0.04, 0);
      jar.rotation.y = 0.55 + t * 0.12 + a5 * 0.5; jar.rotation.z = Math.sin(t * 0.6) * 0.03;
      jar.scale.setScalar(a0 ? (wide ? 1.0 : 0.92) : 0.86);
      if (drop) { drop.position.set(0.63, H / 2 - 0.15 - ((t * 0.7) % 1) * (H + 0.3), 0.22); drop.scale.setScalar(0.9 + Math.sin(t * 4) * 0.1); }
    }

    // MONTAGNES
    const a1 = ss(0.095, 0.12, p) * (1 - ss(0.265, 0.295, p));
    mtn.visible = a1 > 0.01;
    if (mtn.visible) { mtn.position.x = (p - 0.12) * -9; sunSprite.material.opacity = 0.55 + 0.4 * ss(0.12, 0.24, p); sunSprite.position.y = 3.2 + ss(0.12, 0.28, p) * 2.6; }

    // FORÊT
    const a2 = ss(0.265, 0.30, p) * (1 - ss(0.43, 0.46, p));
    forest.visible = a2 > 0.01;
    if (forest.visible) { forest.position.z = -ss(0.28, 0.46, p) * 9 + 4.5; mist.material.opacity = 0.18 + 0.25 * Math.sin(ss(0.28, 0.46, p) * Math.PI); }

    // RUCHE
    const a3 = ss(0.43, 0.465, p) * (1 - ss(0.59, 0.62, p));
    hive.visible = a3 > 0.01;
    if (hive.visible) {
      hive.scale.setScalar((wide ? 1.0 : 0.86) * (0.88 + 0.12 * a3));
      hive.rotation.y = -0.5 + (p - 0.43) * 3.6;
      hive.position.set(wide ? -1.0 : 0, wide ? 0.05 : 0.5, 0);
      bees.forEach((b, i) => {
        const u = b.userData, ang = t * u.sp + u.ph;
        b.position.set(Math.cos(ang) * u.r + (wide ? 0.4 : 0), 0.35 + u.y + Math.sin(t * 1.7 + i) * 0.2, Math.sin(ang) * u.r * 0.55 + 0.7);
        b.rotation.y = -ang + Math.PI / 2;
        const flap = 0.35 + Math.abs(Math.sin(t * 26 + i)) * 0.9; u.w[0].scale.set(1, flap, 1); u.w[1].scale.set(1, flap, 1);
      });
    }

    // APOTHÉOSE : miel versé sur fond noir
    const a4 = ss(0.59, 0.625, p) * (1 - ss(0.765, 0.795, p));
    pour.visible = a4 > 0.01;
    if (pour.visible) {
      const u = clamp((p - 0.61) / 0.17, 0, 1);
      pour.scale.setScalar((wide ? 1.28 : 1.05) * (0.9 + 0.1 * a4));
      openJar.rotation.y = u * 2.4 + t * 0.08;
      pourStream.scale.set(1 + Math.sin(t * 9) * 0.08, 1, 1 + Math.cos(t * 7) * 0.08);
      pourStream.material.emissiveIntensity = 0.7 + Math.sin(t * 5) * 0.15;
      pourGlow.material.opacity = 0.5 + 0.25 * Math.sin(t * 1.4);
      pourPool.scale.set(1 + u * 0.12, 1, 1 + u * 0.12);
    }

    // RANGÉE DE POTS
    const a6 = ss(0.765, 0.80, p);
    row.visible = a6 > 0.01;
    if (row.visible) {
      const turn = ss(0.77, 0.9, p);
      row.position.x = wide ? (1 - turn) * 6.4 : (turn - 0.5) * 2.2;
      row.position.y = wide ? 0.1 : 0.45;
      row.scale.setScalar((wide ? 1 : 0.86) * (0.9 + 0.06 * a6));
      rowJars.forEach((j, i) => { j.rotation.y = t * 0.14 + i * 0.7 + p * 3; j.position.y = (i === 1 ? 0 : -0.2) + Math.sin(t * 0.9 + i) * 0.04; });
    }

    particles.rotation.y = t * 0.025;
    particles.position.y = Math.sin(t * 0.3) * 0.12;
  }

  function draw(now) {
    const t = now / 1000;
    if (!introDone) { drawIntro(now, t); renderer.render(scene, camera); return; }
    st.p += (st.tx - st.p) * 0.12;
    drawStory(now, t);
    renderer.render(scene, camera);
  }

  if (reduce) {
    onScroll(); st.p = st.tx; drawStory(performance.now(), 0); renderer.render(scene, camera);
    window.addEventListener('scroll', () => { onScroll(); st.p = st.tx; drawStory(performance.now(), 0); renderer.render(scene, camera); }, { passive: true });
  } else {
    const loop = (now) => { if (!document.hidden) draw(now); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  if (cursor && window.matchMedia('(pointer:fine)').matches) {
    document.documentElement.classList.add('has-cursor');
    window.addEventListener('pointermove', (e) => { cursor.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)'; }, { passive: true });
    document.addEventListener('pointerover', (e) => { cursor.classList.toggle('hot', !!e.target.closest('a,button,.tab')); });
  }
}

/* ===== VISIONNEUSE PRODUIT (canvas séparé dans la boutique) ===== */
function startViewer() {
  const cv = document.getElementById('gl2');
  if (!cv) return;
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 60); cam.position.set(0, 0.15, 5.4);
  scene.add(new THREE.HemisphereLight(0xfff2dc, 0x2a1c0c, 1.1));
  const k = new THREE.DirectionalLight(0xfff0cc, 2.6); k.position.set(3.5, 5, 5); scene.add(k);
  const r = new THREE.DirectionalLight(0xffa83a, 2.2); r.position.set(-4.5, 1.5, -3); scene.add(r);
  const pt = new THREE.PointLight(0xffb020, 16, 14); pt.position.set(0, 1.8, 3); scene.add(pt);

  const holder = new THREE.Group(); scene.add(holder);
  const p500 = makeJar(false); p500.visible = true; holder.add(p500);
  const p1kg = makeJar(false); p1kg.scale.set(1.12, 0.94, 1.12); p1kg.visible = false; holder.add(p1kg);
  const rayon = hexCells(new THREE.MeshStandardMaterial({ color: 0xe8a31b, roughness: 0.28, metalness: 0.05, emissive: 0x5a2c00, emissiveIntensity: 0.45 }), new THREE.Group(), 9);
  rayon.scale.setScalar(1.35); rayon.rotation.x = -0.35; rayon.visible = false; holder.add(rayon);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.06, 48), new THREE.MeshPhysicalMaterial({ color: 0x14100a, roughness: 0.18, metalness: 0.6, clearcoat: 1 }));
  disc.position.y = -1.18; scene.add(disc);

  const view = { y: 0.5, x: -0.12, ty: 0.5, tx: -0.12, zoom: 5.4, tzoom: 5.4, drag: false, px: 0, py: 0, idle: 0 };
  const objs = { 'pot-500': p500, 'pot-1kg': p1kg, 'rayon': rayon };
  function setProduct(id) { Object.keys(objs).forEach((key) => { objs[key].visible = key === id; }); view.idle = 0; }
  cv.addEventListener('pointerdown', (e) => { view.drag = true; view.px = e.clientX; view.py = e.clientY; view.idle = 0; if (cv.setPointerCapture) cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => {
    if (!view.drag) return;
    view.ty += (e.clientX - view.px) * 0.012; view.tx = clamp(view.tx + (e.clientY - view.py) * 0.008, -0.9, 0.7);
    view.px = e.clientX; view.py = e.clientY; view.idle = 0;
  });
  const stop = () => { view.drag = false; };
  cv.addEventListener('pointerup', stop); cv.addEventListener('pointercancel', stop); cv.addEventListener('pointerleave', stop);
  cv.addEventListener('wheel', (e) => { e.preventDefault(); view.tzoom = clamp(view.tzoom + e.deltaY * 0.003, 3.9, 7.2); view.idle = 0; }, { passive: false });

  function resize() { const w = cv.clientWidth || 600, h = cv.clientHeight || 420; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  window.addEventListener('resize', resize);

  const VIEW = { 'pot-500': ['75 000 GNF', 'pot-500'], 'pot-1kg': ['135 000 GNF', 'pot-1kg'], 'rayon': ['95 000 GNF', 'rayon'] };
  document.querySelectorAll('.stage-tabs .tab').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.stage-tabs .tab').forEach((x) => x.classList.toggle('is-on', x === b));
      const id = b.dataset.prod; setProduct(id);
      const price = document.getElementById('stagePrice'), add = document.getElementById('stageAdd');
      if (price && VIEW[id]) price.textContent = VIEW[id][0];
      if (add && VIEW[id]) add.dataset.add = VIEW[id][1];
    });
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!cv.clientWidth) { requestAnimationFrame(frame); return; }
    view.idle += dt;
    if (!view.drag && view.idle > 2.4) view.ty += dt * 0.22;
    view.y += (view.ty - view.y) * Math.min(1, dt * 8);
    view.x += (view.tx - view.x) * Math.min(1, dt * 8);
    view.zoom += (view.tzoom - view.zoom) * Math.min(1, dt * 6);
    holder.rotation.y = view.y; holder.rotation.x = view.x;
    cam.position.z = view.zoom;
    holder.position.y = Math.sin(now / 1400) * 0.05;
    renderer.render(scene, cam);
    requestAnimationFrame(frame);
  }
  resize(); requestAnimationFrame(frame);
}

try { start(); } catch (e) { document.body.classList.add('no-webgl'); if (canvas) canvas.style.display = 'none'; }
try { startViewer(); } catch (e) { document.body.classList.add('no-viewer'); }
