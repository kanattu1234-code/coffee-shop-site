import * as THREE from 'three';

/* ============================================================
   CYNEXIS — 3D Hero Scene + All Interactions
   ============================================================ */

// ── Custom Cursor ──────────────────────────────────────────
const cursor = document.querySelector('.cursor');
const follower = document.querySelector('.cursor-follower');

if (cursor && follower) {
  let mx = 0, my = 0, fx = 0, fy = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  function animateCursor() {
    cursor.style.left = mx + 'px';
    cursor.style.top = my + 'px';
    fx += (mx - fx) * 0.12;
    fy += (my - fy) * 0.12;
    follower.style.left = fx + 'px';
    follower.style.top = fy + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.querySelectorAll('a, button, .service-card, .product-card, .testi-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      follower.style.width = '60px';
      follower.style.height = '60px';
      follower.style.borderColor = 'rgba(0,201,107,0.8)';
    });
    el.addEventListener('mouseleave', () => {
      follower.style.width = '36px';
      follower.style.height = '36px';
      follower.style.borderColor = 'rgba(0,201,107,0.5)';
    });
  });
}

// ── Scroll Reveal ──────────────────────────────────────────
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealEls.forEach(el => io.observe(el));

// ── Three.js Scene ─────────────────────────────────────────
const canvas = document.getElementById('bg');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 0, 30);

// ── Lighting ────────────────────────────────────────────────
const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
scene.add(ambientLight);

const greenLight = new THREE.PointLight(0x00c96b, 3, 60);
greenLight.position.set(10, 10, 15);
scene.add(greenLight);

const goldLight = new THREE.PointLight(0xd4aa4f, 1.5, 50);
goldLight.position.set(-15, -5, 10);
scene.add(goldLight);

const rimLight = new THREE.DirectionalLight(0x00c96b, 0.4);
rimLight.position.set(-10, 10, -5);
scene.add(rimLight);

// ── Floating Geometric Shapes (Print-themed) ───────────────
const meshes = [];
const GREEN = 0x00c96b;
const GOLD  = 0xd4aa4f;
const WHITE = 0xffffff;

function makeMat(color, opacity = 1, wireframe = false) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: 0.6,
    roughness: 0.3,
    transparent: opacity < 1,
    opacity,
    wireframe,
  });
}

// Large thin flat sheets (printed papers)
const sheetGeo = new THREE.BoxGeometry(8, 11, 0.08);
const sheets = [
  { pos: [14, 4, -8],  rot: [0.2, -0.4, 0.1],  color: GREEN, op: 0.18 },
  { pos: [-16, -3, -12], rot: [-0.1, 0.5, -0.2], color: WHITE, op: 0.08 },
  { pos: [20, -8, -18], rot: [0.3, 0.2, 0.15],  color: GOLD,  op: 0.12 },
];
sheets.forEach(s => {
  const m = new THREE.Mesh(sheetGeo, makeMat(s.color, s.op));
  m.position.set(...s.pos);
  m.rotation.set(...s.rot);
  m.userData = { floatSpeed: 0.4 + Math.random() * 0.3, floatAmp: 0.6, rotSpeed: 0.0003 };
  scene.add(m); meshes.push(m);
});

// Wire-frame cubes (abstract geometric elements)
const cubeConfigs = [
  { size: 4,   pos: [-22, 10, -15], color: GREEN, op: 0.5, wire: true },
  { size: 2.5, pos: [24, -6, -10],  color: GOLD,  op: 0.6, wire: true },
  { size: 6,   pos: [-18, -12, -20],color: GREEN, op: 0.25, wire: true },
  { size: 3,   pos: [18, 14, -22],  color: WHITE, op: 0.2, wire: true },
];
cubeConfigs.forEach((c, i) => {
  const geo = new THREE.BoxGeometry(c.size, c.size, c.size);
  const m = new THREE.Mesh(geo, makeMat(c.color, c.op, c.wire));
  m.position.set(...c.pos);
  m.userData = { floatSpeed: 0.3 + i * 0.15, floatAmp: 1.2, rotSpeed: 0.001 + i * 0.0005 };
  scene.add(m); meshes.push(m);
});

// Solid accent cubes
const solidCubes = [
  { size: 1.2, pos: [-8, 8, -5],   color: GREEN },
  { size: 0.8, pos: [10, -7, -4],  color: GOLD  },
  { size: 1.5, pos: [-12, -4, -7], color: GREEN },
  { size: 0.6, pos: [6, 9, -6],    color: GOLD  },
];
solidCubes.forEach((c, i) => {
  const geo = new THREE.BoxGeometry(c.size, c.size, c.size);
  const m = new THREE.Mesh(geo, makeMat(c.color, 0.9));
  m.position.set(...c.pos);
  m.userData = { floatSpeed: 0.6 + i * 0.2, floatAmp: 0.8, rotSpeed: 0.006 + i * 0.002 };
  scene.add(m); meshes.push(m);
});

// Torus rings (press rollers)
const torusConfigs = [
  { R: 4, r: 0.18, pos: [-6, -10, -14], color: GREEN, op: 0.5 },
  { R: 6, r: 0.12, pos: [16, 8, -18],   color: GOLD,  op: 0.4 },
  { R: 3, r: 0.22, pos: [-20, 4, -10],  color: GREEN, op: 0.6 },
];
torusConfigs.forEach((t, i) => {
  const geo = new THREE.TorusGeometry(t.R, t.r, 16, 80);
  const m = new THREE.Mesh(geo, makeMat(t.color, t.op));
  m.rotation.set(Math.PI / 4, i * 0.8, 0);
  m.position.set(...t.pos);
  m.userData = { floatSpeed: 0.25 + i * 0.1, floatAmp: 1.0, rotSpeed: 0.002 + i * 0.001 };
  scene.add(m); meshes.push(m);
});

// Icosahedron gems
const icoConfigs = [
  { r: 2.2,  pos: [0, 0, -6],    color: GREEN, op: 0.55 },
  { r: 1.2,  pos: [12, 3, -8],   color: GOLD,  op: 0.7  },
  { r: 1.8,  pos: [-10, 5, -10], color: GREEN, op: 0.4  },
];
icoConfigs.forEach((c, i) => {
  const geo = new THREE.IcosahedronGeometry(c.r, 0);
  const m = new THREE.Mesh(geo, makeMat(c.color, c.op, false));
  m.position.set(...c.pos);
  m.userData = { floatSpeed: 0.5 + i * 0.2, floatAmp: 0.9, rotSpeed: 0.004 + i * 0.002 };
  scene.add(m); meshes.push(m);
});

// Central hero orb — the star piece
const orbGeo = new THREE.SphereGeometry(2.8, 64, 64);
const orbMat = new THREE.MeshStandardMaterial({
  color: GREEN, metalness: 0.9, roughness: 0.05,
  transparent: true, opacity: 0.35,
});
const orb = new THREE.Mesh(orbGeo, orbMat);
orb.position.set(18, 0, -2);
scene.add(orb);

// Orb wireframe overlay
const orbWireGeo = new THREE.SphereGeometry(2.85, 24, 24);
const orbWireMat = new THREE.MeshBasicMaterial({ color: GREEN, wireframe: true, transparent: true, opacity: 0.2 });
const orbWire = new THREE.Mesh(orbWireGeo, orbWireMat);
orbWire.position.set(18, 0, -2);
scene.add(orbWire);

// ── Particle System ─────────────────────────────────────────
const PARTICLE_COUNT = 1800;
const positions = new Float32Array(PARTICLE_COUNT * 3);
const pSizes   = new Float32Array(PARTICLE_COUNT);
const pColors  = new Float32Array(PARTICLE_COUNT * 3);

const c1 = new THREE.Color(GREEN);
const c2 = new THREE.Color(GOLD);
const c3 = new THREE.Color(0xffffff);

for (let i = 0; i < PARTICLE_COUNT; i++) {
  const r = 35 + Math.random() * 30;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
  positions[i * 3 + 2] = (Math.random() - 0.5) * 40 - 15;
  pSizes[i] = 0.5 + Math.random() * 1.5;

  const pick = Math.random();
  const col = pick < 0.6 ? c1 : pick < 0.8 ? c2 : c3;
  pColors[i * 3]     = col.r;
  pColors[i * 3 + 1] = col.g;
  pColors[i * 3 + 2] = col.b;
}

const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
pGeo.setAttribute('size', new THREE.BufferAttribute(pSizes, 1));
pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));

const pMat = new THREE.PointsMaterial({
  size: 0.12,
  vertexColors: true,
  transparent: true,
  opacity: 0.6,
  sizeAttenuation: true,
});
const particles = new THREE.Points(pGeo, pMat);
scene.add(particles);

// ── Inner particle ring (ink drops near hero) ──────────────
const RING_COUNT = 300;
const ringPos = new Float32Array(RING_COUNT * 3);
for (let i = 0; i < RING_COUNT; i++) {
  const a = (i / RING_COUNT) * Math.PI * 2;
  const r = 8 + Math.random() * 6;
  ringPos[i * 3]     = Math.cos(a) * r + 18;
  ringPos[i * 3 + 1] = Math.sin(a) * r;
  ringPos[i * 3 + 2] = -2 + (Math.random() - 0.5) * 4;
}
const ringGeo = new THREE.BufferGeometry();
ringGeo.setAttribute('position', new THREE.BufferAttribute(ringPos, 3));
const ringMat = new THREE.PointsMaterial({ size: 0.08, color: GREEN, transparent: true, opacity: 0.5 });
const ringParticles = new THREE.Points(ringGeo, ringMat);
scene.add(ringParticles);

// ── Mouse parallax ─────────────────────────────────────────
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;
document.addEventListener('mousemove', e => {
  mouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
  mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
});

// ── Scroll-based camera drift ──────────────────────────────
let scrollY = 0;
window.addEventListener('scroll', () => { scrollY = window.scrollY; });

// ── Resize ─────────────────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// ── Animation Loop ─────────────────────────────────────────
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  // Smooth mouse parallax
  targetX += (mouseX - targetX) * 0.05;
  targetY += (mouseY - targetY) * 0.05;

  // Camera subtle drift
  camera.position.x = targetX * 3;
  camera.position.y = -targetY * 2 - scrollY * 0.004;
  camera.lookAt(0, 0, 0);

  // Float and rotate each mesh
  meshes.forEach((m, i) => {
    const { floatSpeed, floatAmp, rotSpeed } = m.userData;
    m.position.y += Math.sin(t * floatSpeed + i) * floatAmp * 0.003;
    m.rotation.x += rotSpeed * 0.7;
    m.rotation.y += rotSpeed;
    m.rotation.z += rotSpeed * 0.4;
  });

  // Orb pulse & float
  orb.scale.setScalar(1 + Math.sin(t * 0.8) * 0.04);
  orb.rotation.y += 0.004;
  orb.rotation.x += 0.002;
  orbWire.rotation.y -= 0.003;
  orbWire.rotation.x += 0.001;

  // Pulse green glow light
  greenLight.intensity = 3 + Math.sin(t * 1.2) * 0.8;
  greenLight.position.x = 10 + Math.sin(t * 0.4) * 5;
  greenLight.position.y = 10 + Math.cos(t * 0.3) * 4;

  // Rotate particles slowly
  particles.rotation.y = t * 0.015;
  particles.rotation.x = t * 0.005;
  ringParticles.rotation.z = t * 0.1;

  renderer.render(scene, camera);
}

animate();
