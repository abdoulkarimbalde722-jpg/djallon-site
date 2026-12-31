// DJALLON — séquence 3D cinématique pilotée par le scroll (Three.js via CDN).
// Cinq tableaux plein cadre : le pot traverse l'écran, la ruche et ses abeilles, la cuillère plonge dans le miel, les pots défilent.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('gl');
const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const bar = document.getElementById('progressBar');
const section = document.getElementById('cine');
const acts = Array.from(document.querySelectorAll('.act'));
const cursor = document.getElementById('cursor');
const RANGES = [[0, 0.145], [0.145, 0.315], [0.315, 0.495], [0.495, 0.675], [0.675, 0.86], [0.86, 1.0]];
const BG = [[0.07, [243, 236, 221]], [0.23, [250, 245, 234]], [0.405, [238, 224, 197]], [0.585, [246, 238, 221]], [0.77, [243, 236, 221]], [0.93, [233, 223, 203]]];

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function bgColor(p) {
  for (let i = 0; i < BG.length - 1; i++) {
    if (p >= BG[i][0] && p <= BG[i + 1][0]) {
      const k = ss(BG[i][0], BG[i + 1][0], p), a = BG[i][1], b = BG[i + 1][1];
      return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * k) + ',' + Math.round(a[1] + (b[1] - a[1]) * k) + ',' + Math.round(a[2] + (b[2] - a[2]) * k) + ')';
    }
  }
  return 'rgb(243,236,221)';
}

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 120);

  scene.add(new THREE.HemisphereLight(0xfff6e6, 0x5a3a14, 1.5));
  const key = new THREE.DirectionalLight(0xfff0cc, 2.2); key.position.set(4, 5.5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffb347, 1.6); rim.position.set(-5, 2, -4); scene.add(rim);
  const fill = new THREE.PointLight(0xffc46b, 12, 16); fill.position.set(0, -2.4, 3.4); scene.add(fill);

  /* ---------- LE POT ---------- */
  const H = 2.0;
  const profile = [[0.001, -H / 2], [0.86, -H / 2], [0.98, -H / 2 + 0.16], [1.02, -H / 2 + 0.5], [1.0, H / 2 - 0.5], [0.86, H / 2 - 0.22], [0.8, H / 2 - 0.12], [0.78, H / 2 - 0.02]].map(([x, y]) => new THREE.Vector2(x, y));
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xfff8ec, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.3, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide, depthWrite: false });
  const glassGeo = new THREE.LatheGeometry(profile, 64);
  const hp = profile.map((p) => new THREE.Vector2(Math.max(0.001, p.x - 0.05), p.y * 0.9)); hp[0].x = 0.001;
  const honeyMat = new THREE.MeshPhysicalMaterial({ color: 0xd98706, roughness: 0.16, metalness: 0.05, emissive: 0x5a2c00, emissiveIntensity: 0.5, transparent: true, opacity: 0.96, clearcoat: 0.9 });
  const honeyGeo = new THREE.LatheGeometry(hp, 48);
  const cloth = new THREE.MeshStandardMaterial({ color: 0xf4e7cf, roughness: 0.95 });
  const lidGeo = new THREE.CylinderGeometry(0.87, 0.85, 0.26, 40);
  const lidTopGeo = new THREE.SphereGeometry(0.86, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const twineGeo = new THREE.TorusGeometry(0.87, 0.035, 10, 48);
  const twineMat = new THREE.MeshStandardMaterial({ color: 0x9a7a4e, roughness: 0.9 });
  const amber = new THREE.MeshPhysicalMaterial({ color: 0xe39a12, roughness: 0.09, emissive: 0x7a3e00, emissiveIntensity: 0.5, clearcoat: 1 });
  const dropGeo = new THREE.SphereGeometry(0.085, 14, 14);

  function makeJar(stream) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(glassGeo, glassMat));
    const hny = new THREE.Mesh(honeyGeo, honeyMat);
    hny.position.y = -0.08; g.add(hny);
    const lid = new THREE.Mesh(lidGeo, cloth); lid.position.y = H / 2 + 0.02; g.add(lid);
    const lt = new THREE.Mesh(lidTopGeo, cloth); lt.scale.y = 0.2; lt.position.y = H / 2 + 0.14; g.add(lt);
    const tw = new THREE.Mesh(twineGeo, twineMat); tw.rotation.x = Math.PI / 2; tw.position.y = H / 2 - 0.1; g.add(tw);
    if (stream) {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.6, H / 2 - 0.12, 0.22), new THREE.Vector3(0.68, H / 2 - 0.95, 0.26), new THREE.Vector3(0.6, -0.35, 0.27), new THREE.Vector3(0.64, -1.32, 0.2)]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.045, 8, false), amber));
      const dr = new THREE.Mesh(dropGeo, amber); dr.name = 'drop'; g.add(dr);
    }
    return g;
  }

  const jar = makeJar(true); scene.add(jar);
  const drop = jar.getObjectByName('drop');

  const row = new THREE.Group(); scene.add(row);
  const rowJars = [-2.35, 0, 2.35].map((x, i) => { const j = makeJar(i === 1); j.position.x = x; j.scale.setScalar(i === 1 ? 0.95 : 0.72); j.position.y = i === 1 ? 0 : -0.2; row.add(j); return j; });

  /* ---------- LA RUCHE + RAYON + ABEILLES ---------- */
  const hive = new THREE.Group(); scene.add(hive);
  const straw = new THREE.MeshStandardMaterial({ color: 0xd0a45a, roughness: 0.92 });
  const strawDark = new THREE.MeshStandardMaterial({ color: 0xb07f36, roughness: 0.95 });
  const skepPts = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12; skepPts.push(new THREE.Vector2(0.35 + Math.sin(t * Math.PI * 0.92) * 1.0, -1.0 + t * 2.0)); }
  hive.add(new THREE.Mesh(new THREE.LatheGeometry(skepPts, 40), straw));
  for (let i = 0; i < 5; i++) { const r = 1.25 * Math.sin(((i + 1) / 6.4) * Math.PI * 0.92) + 0.3; const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 8, 40), strawDark); ring.rotation.x = Math.PI / 2; ring.position.y = -0.95 + (i + 0.5) * 0.36; hive.add(ring); }
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), new THREE.MeshStandardMaterial({ color: 0x2a1a08, roughness: 1 }));
  hole.position.set(0, -0.45, 1.06); hive.add(hole);

  const comb = new THREE.Group(); hive.add(comb);
  const cellMat = new THREE.MeshStandardMaterial({ color: 0xe8a31b, roughness: 0.3, metalness: 0.05, emissive: 0x4a2400, emissiveIntensity: 0.25 });
  let cellGeo = null;
  const cellPos = [[0, 0], [0.62, 0], [-0.62, 0], [0.31, 0.54], [-0.31, 0.54], [0.31, -0.54], [-0.31, -0.54], [0, 1.08], [0, -1.08]];
  cellPos.forEach(([cx, cy], i) => {
    const sh = new THREE.Shape();
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + Math.PI / 6; const x = Math.cos(a) * 0.34, y = Math.sin(a) * 0.34; k ? sh.lineTo(x, y) : sh.moveTo(x, y); }
    if (!cellGeo) cellGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018 });
    const m = new THREE.Mesh(cellGeo, cellMat);
    m.position.set(cx, cy, 0.1 + (i % 2) * 0.06); m.rotation.z = 0.52; comb.add(m);
  });
  comb.position.set(2.1, -0.1, 0.6); comb.rotation.y = -0.5; comb.scale.setScalar(0.9);

  const bees = [];
  for (let i = 0; i < 7; i++) {
    const b = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: 0x2a1a08, roughness: 0.6 }));
    body.scale.set(1.25, 0.9, 0.9); b.add(body);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 8, 16), new THREE.MeshStandardMaterial({ color: 0xe8a31b, roughness: 0.6 }));
    band.rotation.y = Math.PI / 2; b.add(band);
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.3, side: THREE.DoubleSide });
    const wl = new THREE.Mesh(new THREE.CircleGeometry(0.16, 12), wingMat); wl.position.set(0, 0.12, 0.12); wl.rotation.x = -0.9; b.add(wl);
    const wr = wl.clone(); wr.position.z = -0.12; b.add(wr);
    b.userData = { r: 1.9 + Math.random() * 1.1, ph: Math.random() * Math.PI * 2, sp: 0.5 + Math.random() * 0.5, y: (Math.random() - 0.5) * 1.6, w: [wl, wr] };
    hive.add(b); bees.push(b);
  }

  /* ---------- LA CUILLÈRE ET LE MIEL ---------- */
  const dip = new THREE.Group(); scene.add(dip);
  const wood = new THREE.MeshStandardMaterial({ color: 0xc79a5e, roughness: 0.72 });
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.4, 0.3, 56), new THREE.MeshPhysicalMaterial({ color: 0xd98706, roughness: 0.1, metalness: 0.05, emissive: 0x5a2c00, emissiveIntensity: 0.45, clearcoat: 1 }));
  pool.position.y = -0.75; dip.add(pool);
  const ripple = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.05, 10, 48), amber.clone());
  ripple.material.transparent = true; ripple.rotation.x = Math.PI / 2; ripple.position.y = -0.58; dip.add(ripple);

  const spoon = new THREE.Group(); dip.add(spoon);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.0, 16), wood); handle.position.y = 1.6; spoon.add(handle);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.44, 28, 18, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), wood); bowl.scale.y = 0.62; bowl.position.y = 0.02; spoon.add(bowl);
  const groove = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 32), new THREE.MeshStandardMaterial({ color: 0xa87a3e, roughness: 0.8 })); groove.rotation.x = Math.PI / 2; groove.scale.set(1, 1, 0.4); groove.position.y = 0.02; spoon.add(groove);
  spoon.position.set(0, 1.5, 0.2); spoon.rotation.z = 0.35;
  const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 1, 18), amber.clone()); dip.add(strand);

  /* ---------- PARTICULES ---------- */
  const N = 260, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const r = 2.6 + Math.random() * 6, t = Math.random() * Math.PI * 2, y = (Math.random() - 0.5) * 6; pos[i * 3] = Math.cos(t) * r; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(t) * r; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const particles = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xe8a31b, size: 0.055, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(particles);

  /* ---------- PILOTAGE AU SCROLL ---------- */
  const st = { p: 0, tx: 0, mx: 0, my: 0, done: false };
  function readP() {
    const r = section.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    return total > 0 ? clamp(-r.top / total, 0, 1) : 0;
  }
  st.tx = readP();
  function onScroll() {
    st.tx = readP();
    const doc = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + clamp(window.scrollY / Math.max(1, doc), 0, 1) + ')';
    const r = section.getBoundingClientRect();
    st.done = r.bottom <= window.innerHeight * 0.5;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', (e) => { st.mx = (e.clientX / window.innerWidth - 0.5) * 2; st.my = (e.clientY / window.innerHeight - 0.5) * 2; }, { passive: true });
  window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight, false); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); });

  const m = () => window.innerWidth < 720;
  const CAM = [
    { p: 0.07, pos: [0, 0.25, 7.4], tgt: [0, 0.02, 0], z: 1.32 },
    { p: 0.23, pos: [0, 0.1, 6.6], tgt: [0, -0.05, 0], z: 1.28 },
    { p: 0.405, pos: [0, 0.5, 5.4], tgt: [0.1, 0.1, 0], z: 1.24 },
    { p: 0.585, pos: [0, 1.15, 4.9], tgt: [0, -0.35, 0], z: 1.2 },
    { p: 0.77, pos: [0, 0.15, 8.4], tgt: [0, 0.0, 0], z: 1.22 },
    { p: 0.93, pos: [0, 0.3, 9.2], tgt: [0, 0.1, 0], z: 1.18 }
  ];
  function camAt(p) {
    let a = CAM[0], b = CAM[CAM.length - 1];
    for (let i = 0; i < CAM.length - 1; i++) if (p >= CAM[i].p && p <= CAM[i + 1].p) { a = CAM[i]; b = CAM[i + 1]; break; }
    const k = ss(a.p, b.p, p);
    return {
      pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * k, a.pos[1] + (b.pos[1] - a.pos[1]) * k, (a.pos[2] + (b.pos[2] - a.pos[2]) * k) * (m() ? 1.1 : 1)],
      tgt: [a.tgt[0] + (b.tgt[0] - a.tgt[0]) * k, a.tgt[1] + (b.tgt[1] - a.tgt[1]) * k, a.tgt[2] + (b.tgt[2] - a.tgt[2]) * k],
      z: a.z + (b.z - a.z) * k
    };
  }
  const camPos = new THREE.Vector3(0, 0.25, 7.4), camTgt = new THREE.Vector3(0, 0, 0), vP = new THREE.Vector3(), vT = new THREE.Vector3();

  function applyActs(p) {
    for (let i = 0; i < acts.length; i++) {
      const [a, b] = RANGES[i];
      const inK = ss(a - 0.004, a + 0.022, p), outK = ss(b - 0.022, b + 0.004, p);
      const on = i === 0 ? (1 - outK) : inK * (1 - outK);
      const el = acts[i];
      el.style.opacity = on.toFixed(3);
      el.style.transform = 'translate3d(0,' + ((1 - inK) * 46 - outK * 46).toFixed(2) + 'px,0) scale(' + (0.96 + 0.04 * on).toFixed(4) + ')';
      el.classList.toggle('is-on', on > 0.5);
      el.setAttribute('aria-hidden', on < 0.05 ? 'true' : 'false');
    }
  }

  function draw(now) {
    const t = now / 1000;
    st.p += (st.tx - st.p) * 0.12;
    const p = st.p;
    const wide = !m();

    applyActs(p);
    canvas.classList.toggle('off', st.done);
    if (!st.done) document.body.style.backgroundColor = bgColor(p);

    const c = camAt(p);
    vP.set((c.pos[0] + st.mx * 0.35) * c.z, (c.pos[1] - st.my * 0.25) * c.z, c.pos[2]);
    vT.set(c.tgt[0], c.tgt[1], c.tgt[2]);
    camPos.lerp(vP, 0.1); camTgt.lerp(vT, 0.1);
    camera.position.copy(camPos); camera.lookAt(camTgt);

    const a0 = 1 - ss(0.13, 0.17, p), a1 = ss(0.13, 0.17, p) * (1 - ss(0.29, 0.33, p));
    jar.visible = a0 > 0.01 || a1 > 0.01;
    if (jar.visible) {
      const sweep = ss(0.155, 0.315, p);
      const heroX = wide ? 1.95 : 0, heroY = wide ? 0.05 : 1.0;
      const span = wide ? 4.6 : 3.2;
      const x = a0 * heroX + a1 * (span - 2 * span * sweep);
      jar.position.set(x, a0 * heroY + a1 * 0.0 + Math.sin(t * 0.9) * 0.04, 0);
      jar.rotation.y = a0 * (0.55 + t * 0.1) + a1 * (0.4 + sweep * 4.4);
      jar.rotation.z = Math.sin(t * 0.6) * 0.03 + a1 * (sweep - 0.5) * 0.45;
      jar.scale.setScalar(a0 ? (wide ? 1.0 : 0.92) : 0.86);
      if (drop) { drop.position.set(0.63, H / 2 - 0.15 - ((t * 0.7) % 1) * (H + 0.3), 0.22); drop.scale.setScalar(0.9 + Math.sin(t * 4) * 0.1); }
    }

    const a2 = ss(0.30, 0.34, p) * (1 - ss(0.47, 0.51, p));
    hive.visible = a2 > 0.01;
    if (hive.visible) {
      const k = ss(0.30, 0.34, p) * (1 - ss(0.47, 0.51, p));
      hive.scale.setScalar((wide ? 1.0 : 0.85) * (0.86 + 0.14 * k));
      hive.rotation.y = -0.5 + (p - 0.30) * 3.2;
      hive.position.set(wide ? -1.1 : 0, wide ? 0.05 : 0.55, 0);
      bees.forEach((b, i) => {
        const u = b.userData, ang = t * u.sp + u.ph;
        b.position.set(Math.cos(ang) * u.r + (wide ? 0.4 : 0), 0.35 + u.y + Math.sin(t * 1.7 + i) * 0.22, Math.sin(ang) * u.r * 0.55 + 0.7);
        b.rotation.y = -ang + Math.PI / 2;
        const flap = 0.4 + Math.abs(Math.sin(t * 26 + i)) * 0.9; u.w[0].scale.set(1, flap, 1); u.w[1].scale.set(1, flap, 1);
      });
    }

    const a3 = ss(0.48, 0.52, p) * (1 - ss(0.65, 0.69, p));
    dip.visible = a3 > 0.01;
    if (dip.visible) {
      const u = clamp((p - 0.50) / 0.16, 0, 1);
      const dive = Math.sin(u * Math.PI);
      dip.scale.setScalar(wide ? 1 : 0.86);
      pool.rotation.y = t * 0.05;
      spoon.position.set(0, 2.15 - dive * 2.35, 0.3);
      spoon.rotation.z = 0.34 - dive * 0.5;
      spoon.rotation.x = dive * 0.22;
      const px = clamp((u - 0.42) / 0.2, 0, 1) * (1 - clamp((u - 0.68) / 0.22, 0, 1));
      ripple.scale.setScalar(0.5 + px * 2.4); ripple.material.opacity = 0.55 * (1 - px);
      strand.visible = dive > 0.55;
      strand.position.set(0, -0.5 - (1 - dive) * 0.2, 0.25);
      strand.scale.y = clamp((dive - 0.5) * 1.7, 0.02, 1) + Math.sin(t * 3) * 0.01;
    }

    const a4 = ss(0.66, 0.70, p);
    row.visible = a4 > 0.01;
    if (row.visible) {
      const turn = ss(0.66, 0.86, p);
      row.position.x = wide ? (1 - turn) * 7.2 : (turn - 0.5) * 2.6;
      row.position.y = wide ? 0.1 : 0.45;
      row.scale.setScalar((wide ? 1 : 0.86) * (0.9 + 0.1 * a4));
      rowJars.forEach((j, i) => { j.rotation.y = t * 0.15 + i * 0.7 + p * 4; j.position.y = (i === 1 ? 0 : -0.2) + Math.sin(t * 0.9 + i) * 0.04; });
    }

    particles.rotation.y = t * 0.02;
    renderer.render(scene, camera);
  }

  if (reduce) {
    onScroll(); st.p = st.tx; draw(performance.now());
    window.addEventListener('scroll', () => { onScroll(); st.p = st.tx; draw(performance.now()); }, { passive: true });
  } else {
    const loop = (now) => { if (!document.hidden) draw(now); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  if (cursor && window.matchMedia('(pointer:fine)').matches) {
    document.documentElement.classList.add('has-cursor');
    window.addEventListener('pointermove', (e) => { cursor.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)'; }, { passive: true });
    document.addEventListener('pointerover', (e) => { cursor.classList.toggle('hot', !!e.target.closest('a,button,.quick-add')); });
  }
}

try { start(); } catch (e) { document.body.classList.add('no-webgl'); if (canvas) canvas.style.display = 'none'; }
