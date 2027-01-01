// DJALLON — pot de miel 3D flottant au-dessus des montagnes (Three.js via CDN, sans build).
// Scène transparente posée sur la photo du Fouta Djallon : pot en verre, miel ambré, couvercle en tissu, gouttes, particules d'or, brume.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('gl');
const hero = document.getElementById('accueil');
const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.3, 7.4);

  scene.add(new THREE.HemisphereLight(0xfff3dc, 0x3a2410, 1.4));
  const key = new THREE.DirectionalLight(0xffe9c0, 2.6); key.position.set(4, 5.5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff9f3a, 2.2); rim.position.set(-5, 2, -3); scene.add(rim);
  const fill = new THREE.PointLight(0xffc46b, 14, 18); fill.position.set(0, -2.2, 3.4); scene.add(fill);

  /* ---------- LE POT ---------- */
  const H = 2.0;
  const profile = [[0.001, -H / 2], [0.86, -H / 2], [0.98, -H / 2 + 0.16], [1.02, -H / 2 + 0.5], [1.0, H / 2 - 0.5], [0.86, H / 2 - 0.22], [0.8, H / 2 - 0.12], [0.78, H / 2 - 0.02]].map(([x, y]) => new THREE.Vector2(x, y));
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xfff8ec, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.34, clearcoat: 1, clearcoatRoughness: 0.03, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.4 });
  const hp = profile.map((p) => new THREE.Vector2(Math.max(0.001, p.x - 0.05), p.y * 0.9)); hp[0].x = 0.001;
  const honeyMat = new THREE.MeshPhysicalMaterial({ color: 0xd98706, roughness: 0.13, metalness: 0.05, emissive: 0x6a3300, emissiveIntensity: 0.6, transparent: true, opacity: 0.97, clearcoat: 1 });
  const cloth = new THREE.MeshStandardMaterial({ color: 0xf4e7cf, roughness: 0.95 });
  const amber = new THREE.MeshPhysicalMaterial({ color: 0xe39a12, roughness: 0.07, emissive: 0x8a4600, emissiveIntensity: 0.65, clearcoat: 1 });

  const jar = new THREE.Group(); scene.add(jar);
  jar.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 56), glassMat));
  const hny = new THREE.Mesh(new THREE.LatheGeometry(hp, 44), honeyMat); hny.position.y = -0.08; jar.add(hny);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.87, 0.85, 0.26, 36), cloth); lid.position.y = H / 2 + 0.02; jar.add(lid);
  const lt = new THREE.Mesh(new THREE.SphereGeometry(0.86, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), cloth); lt.scale.y = 0.2; lt.position.y = H / 2 + 0.14; jar.add(lt);
  const tw = new THREE.Mesh(new THREE.TorusGeometry(0.87, 0.035, 10, 44), new THREE.MeshStandardMaterial({ color: 0x9a7a4e, roughness: 0.9 })); tw.rotation.x = Math.PI / 2; tw.position.y = H / 2 - 0.1; jar.add(tw);
  const stream = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.6, H / 2 - 0.12, 0.22), new THREE.Vector3(0.68, H / 2 - 0.95, 0.26), new THREE.Vector3(0.6, -0.35, 0.27), new THREE.Vector3(0.64, -1.32, 0.2)]), 32, 0.045, 8, false), amber); jar.add(stream);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), amber); jar.add(drop);
  const drop2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), amber); jar.add(drop2);

  /* ---------- PARTICULES D'OR + BRUME ---------- */
  const small = window.innerWidth < 720 || (navigator.deviceMemory && navigator.deviceMemory <= 4);
  const N = small ? 110 : 240;
  const pos = new Float32Array(N * 3);
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { const r = 1.4 + rnd() * 5.5, t = rnd() * 6.28; pos[i * 3] = Math.cos(t) * r; pos[i * 3 + 1] = (rnd() - 0.5) * 6; pos[i * 3 + 2] = Math.sin(t) * r * 0.7; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const particles = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffc24d, size: 0.055, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(particles);

  const glow = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,196,110,.9)'); gr.addColorStop(0.4, 'rgba(255,180,90,.3)'); gr.addColorStop(1, 'rgba(255,170,60,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 }));
  halo.scale.set(7, 7, 1); halo.position.set(0, -0.1, -1.2); jar.add(halo);

  /* ---------- PILOTAGE ---------- */
  const st = { mx: 0, my: 0, sy: 0, vis: true };
  window.addEventListener('pointermove', (e) => { st.mx = (e.clientX / window.innerWidth - 0.5) * 2; st.my = (e.clientY / window.innerHeight - 0.5) * 2; }, { passive: true });
  window.addEventListener('scroll', () => { st.sy = Math.min(1, (window.scrollY || 0) / window.innerHeight); }, { passive: true });
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  });
  if ('IntersectionObserver' in window && hero) {
    new IntersectionObserver((es) => { st.vis = es[0].isIntersecting; }, { threshold: 0.02 }).observe(hero);
  }

  const wide = () => window.innerWidth >= 900;
  function place(t) {
    const w = wide();
    jar.position.x = w ? 2.05 : 0;
    jar.position.y = (w ? -0.05 : 1.05) - st.sy * 1.1 + Math.sin(t * 0.8) * 0.06;
    jar.scale.setScalar(w ? 1.05 : 0.8);
    jar.rotation.y = 0.55 + st.mx * 0.5 + Math.sin(t * 0.22) * 0.25 + st.sy * 1.2;
    jar.rotation.z = Math.sin(t * 0.6) * 0.025 - st.mx * 0.04;
    jar.rotation.x = -st.my * 0.06;
    drop.position.set(0.63, H / 2 - 0.15 - ((t * 0.7) % 1) * (H + 0.3), 0.22); drop.scale.setScalar(0.9 + Math.sin(t * 4) * 0.1);
    drop2.position.set(0.63, H / 2 - 0.15 - (((t + 0.42) * 0.7) % 1) * (H + 0.3), 0.22); drop2.scale.setScalar(0.8 + Math.cos(t * 3.3) * 0.1);
    halo.material.opacity = 0.42 + Math.sin(t * 1.1) * 0.1;
    camera.position.x = st.mx * 0.35; camera.position.y = 0.3 - st.my * 0.2;
    camera.lookAt(0, 0.15, 0);
    particles.rotation.y = t * 0.035; particles.position.y = Math.sin(t * 0.35) * 0.1;
  }

  if (reduce) { place(0); renderer.render(scene, camera); return; }
  let last = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden || !st.vis) return;
    if (now - last < 30) return; // ~33 fps max, économe sur mobile
    last = now;
    place(now / 1000);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);
}

try { start(); } catch (e) { document.body.classList.add('no-webgl'); if (canvas) canvas.parentNode.removeChild(canvas); }
