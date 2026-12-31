// DJALLON — scène 3D (Three.js via CDN) : pot de miel qui tourne au scroll, miel qui coule, particules, caméra qui plonge.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('gl');
const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const bar = document.getElementById('progressBar');

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 120);
  camera.position.set(0, 0.35, 7.3);

  scene.add(new THREE.HemisphereLight(0xfff3dc, 0x4a2d0c, 1.3));
  const key = new THREE.DirectionalLight(0xffe2a8, 2.3); key.position.set(3.5, 5, 5.5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffb347, 1.8); rim.position.set(-4.5, 1.5, -3); scene.add(rim);
  const fill = new THREE.PointLight(0xffc46b, 14, 14); fill.position.set(0, -2.2, 3.2); scene.add(fill);

  const world = new THREE.Group(); scene.add(world);
  const jar = new THREE.Group(); world.add(jar);
  const wide = window.innerWidth > 900;
  world.position.x = wide ? 1.55 : 0;
  world.position.y = wide ? 0.05 : 1.15;

  const H = 2.0;
  const profile = [
    [0.001, -H / 2], [0.86, -H / 2], [0.98, -H / 2 + 0.16], [1.02, -H / 2 + 0.5],
    [1.0, H / 2 - 0.5], [0.86, H / 2 - 0.22], [0.8, H / 2 - 0.12], [0.78, H / 2 - 0.02]
  ].map(([x, y]) => new THREE.Vector2(x, y));

  const glass = new THREE.Mesh(
    new THREE.LatheGeometry(profile, 72),
    new THREE.MeshPhysicalMaterial({ color: 0xfff8ec, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.26, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide, depthWrite: false })
  );
  jar.add(glass);

  const hp = profile.map((p) => new THREE.Vector2(Math.max(0.001, p.x - 0.05), p.y * 0.9));
  hp[0].x = 0.001;
  const honey = new THREE.Mesh(
    new THREE.LatheGeometry(hp, 56),
    new THREE.MeshPhysicalMaterial({ color: 0xd98706, roughness: 0.16, metalness: 0.05, emissive: 0x5a2c00, emissiveIntensity: 0.55, transparent: true, opacity: 0.95, clearcoat: 0.9 })
  );
  honey.position.y = -0.08;
  jar.add(honey);

  const cloth = new THREE.MeshStandardMaterial({ color: 0xf4e7cf, roughness: 0.95 });
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.87, 0.85, 0.26, 56), cloth);
  lid.position.y = H / 2 + 0.02; jar.add(lid);
  const lidTop = new THREE.Mesh(new THREE.SphereGeometry(0.86, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), cloth);
  lidTop.scale.y = 0.2; lidTop.position.y = H / 2 + 0.14; jar.add(lidTop);
  const twine = new THREE.Mesh(new THREE.TorusGeometry(0.87, 0.035, 12, 64), new THREE.MeshStandardMaterial({ color: 0x9a7a4e, roughness: 0.9 }));
  twine.rotation.x = Math.PI / 2; twine.position.y = H / 2 - 0.1; jar.add(twine);

  const amber = new THREE.MeshPhysicalMaterial({ color: 0xe39a12, roughness: 0.09, emissive: 0x7a3e00, emissiveIntensity: 0.55, clearcoat: 1 });
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.6, H / 2 - 0.12, 0.22), new THREE.Vector3(0.68, H / 2 - 0.95, 0.26),
    new THREE.Vector3(0.6, -0.35, 0.27), new THREE.Vector3(0.64, -1.32, 0.2)
  ]);
  jar.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.045, 10, false), amber));
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 18), amber);
  jar.add(drop);
  const puddle = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.84, 0.05, 56), amber.clone());
  puddle.position.set(0.32, -H / 2 - 0.29, 0.1); puddle.scale.set(1, 1, 0.72); world.add(puddle);

  const hex = new THREE.Shape();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const x = Math.cos(a) * 0.34, y = Math.sin(a) * 0.34; i ? hex.lineTo(x, y) : hex.moveTo(x, y); }
  const comb = new THREE.Mesh(new THREE.ExtrudeGeometry(hex, { depth: 0.12, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }),
    new THREE.MeshStandardMaterial({ color: 0xe8a31b, roughness: 0.35, metalness: 0.05, emissive: 0x4a2400, emissiveIntensity: 0.3 }));
  comb.position.set(-1.35, -0.85, 0.45); comb.rotation.set(0.45, -0.6, 0.25); world.add(comb);

  const N = 340, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 2.4 + Math.random() * 5, t = Math.random() * Math.PI * 2, y = (Math.random() - 0.5) * 5.5;
    pos[i * 3] = Math.cos(t) * r; pos[i * 3 + 1] = y; pos[i * 3 + 2] = Math.sin(t) * r;
  }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xe8a31b, size: 0.05, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  scene.add(particles);

  const st = { p: 0, tx: 0, mx: 0, my: 0 };
  function scrollP() { const h = document.documentElement.scrollHeight - window.innerHeight; return h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0; }
  st.tx = scrollP();
  window.addEventListener('scroll', () => {
    st.tx = scrollP();
    if (bar) bar.style.transform = 'scaleX(' + st.tx + ')';
  }, { passive: true });
  window.addEventListener('pointermove', (e) => { st.mx = (e.clientX / window.innerWidth - 0.5) * 2; st.my = (e.clientY / window.innerHeight - 0.5) * 2; }, { passive: true });
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  });

  const K = [
    { p: 0.00, cam: [0, 0.35, 7.3], tgt: [0, 0.1, 0], jy: 0.1, rot: 0.5, s: 1.0 },
    { p: 0.16, cam: [2.3, 1.25, 4.7], tgt: [0, 0.35, 0], jy: 0.05, rot: 1.8, s: 1.05 },
    { p: 0.34, cam: [-1.9, -0.3, 4.9], tgt: [0, -0.1, 0], jy: 0.0, rot: 3.0, s: 1.08 },
    { p: 0.52, cam: [0.2, -1.35, 5.7], tgt: [0, -0.5, 0], jy: 0.06, rot: 4.2, s: 1.0 },
    { p: 0.72, cam: [0, 0.1, 8.4], tgt: [0, 0.0, 0], jy: 0.05, rot: 5.2, s: 0.86 },
    { p: 1.00, cam: [0, 0.5, 8.9], tgt: [0, 0.1, 0], jy: 0.05, rot: 6.2, s: 0.8 }
  ];
  function sample(p) {
    let a = K[0], b = K[K.length - 1];
    for (let i = 0; i < K.length - 1; i++) { if (p >= K[i].p && p <= K[i + 1].p) { a = K[i]; b = K[i + 1]; break; } }
    const t = b.p === a.p ? 0 : (p - a.p) / (b.p - a.p), e = t * t * (3 - 2 * t);
    const L = (x, y) => x + (y - x) * e;
    return { cam: [L(a.cam[0], b.cam[0]), L(a.cam[1], b.cam[1]), L(a.cam[2], b.cam[2])], tgt: [L(a.tgt[0], b.tgt[0]), L(a.tgt[1], b.tgt[1]), L(a.tgt[2], b.tgt[2])], jy: L(a.jy, b.jy), rot: L(a.rot, b.rot), s: L(a.s, b.s) };
  }

  const camPos = new THREE.Vector3().fromArray(K[0].cam);
  const tgt = new THREE.Vector3().fromArray(K[0].tgt);
  const vCam = new THREE.Vector3(), vTgt = new THREE.Vector3();
  const zoom = () => (window.innerWidth < 720 ? 1.22 : 1);
  let t0 = performance.now(), last = t0;

  function draw(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = (now - t0) / 1000;
    st.p += (st.tx - st.p) * Math.min(1, dt * 5.5);
    const q = sample(st.p);
    const z = zoom();
    vCam.set((q.cam[0] + st.mx * 0.4) * z, (q.cam[1] - st.my * 0.3) * z, q.cam[2] * z);
    vTgt.set(q.tgt[0], q.tgt[1], q.tgt[2]);
    camPos.lerp(vCam, Math.min(1, dt * 3.4)); tgt.lerp(vTgt, Math.min(1, dt * 3.4));
    camera.position.copy(camPos); camera.lookAt(tgt);

    jar.rotation.y = q.rot + st.p * 3.5 + t * 0.12;
    jar.rotation.z = Math.sin(t * 0.6) * 0.03;
    jar.position.y = q.jy + Math.sin(t * 0.9) * 0.045;
    jar.scale.setScalar(q.s);

    drop.position.set(0.63, H / 2 - 0.15 - ((t * 0.75) % 1) * (H + 0.35), 0.22);
    drop.scale.setScalar(0.9 + Math.sin(t * 4) * 0.1);
    comb.rotation.z = 0.25 + Math.sin(t * 0.5) * 0.1;
    particles.rotation.y = t * 0.03;
    particles.position.y = Math.sin(t * 0.3) * 0.15;

    renderer.render(scene, camera);
  }

  if (reduce) {
    draw(performance.now());
  } else {
    const loop = (now) => { if (!document.hidden) draw(now); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
}

try { start(); } catch (e) { document.body.classList.add('no-webgl'); if (canvas) canvas.style.display = 'none'; }
