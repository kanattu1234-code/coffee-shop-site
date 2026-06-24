import * as THREE from 'three';

/* ---------- Background ambient particle scene ---------- */
const bgCanvas = document.getElementById('bg');
const bgRenderer = new THREE.WebGLRenderer({ canvas: bgCanvas, antialias: true, alpha: true });
bgRenderer.setPixelRatio(window.devicePixelRatio);
bgRenderer.setSize(window.innerWidth, window.innerHeight);

const bgScene = new THREE.Scene();
bgScene.fog = new THREE.FogExp2(0x1e3932, 0.03);

const bgCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
bgCamera.position.z = 12;

bgScene.background = new THREE.Color(0x1e3932);

const ambient = new THREE.AmbientLight(0xffffff, 0.6);
bgScene.add(ambient);
const dirLight = new THREE.DirectionalLight(0xc6a15b, 0.8);
dirLight.position.set(5, 5, 5);
bgScene.add(dirLight);

// Floating coffee bean particles
const beanGeo = new THREE.SphereGeometry(0.12, 8, 8);
beanGeo.scale(1, 0.7, 1);
const beanMat = new THREE.MeshStandardMaterial({ color: 0x3b2418, roughness: 0.6 });
const beanCount = 120;
const beans = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
const beanData = [];
for (let i = 0; i < beanCount; i++) {
  const pos = new THREE.Vector3(
    (Math.random() - 0.5) * 30,
    (Math.random() - 0.5) * 20,
    (Math.random() - 0.5) * 20 - 5
  );
  const speed = 0.2 + Math.random() * 0.3;
  const rotSpeed = (Math.random() - 0.5) * 0.02;
  beanData.push({ pos, speed, rotSpeed, rot: Math.random() * Math.PI });
  const m = new THREE.Matrix4().compose(pos, new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
  beans.setMatrixAt(i, m);
}
bgScene.add(beans);

function animateBg() {
  requestAnimationFrame(animateBg);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < beanCount; i++) {
    const b = beanData[i];
    b.pos.y -= b.speed * 0.02;
    if (b.pos.y < -10) b.pos.y = 10;
    b.rot += b.rotSpeed;
    dummy.position.copy(b.pos);
    dummy.rotation.set(b.rot, b.rot * 0.5, 0);
    dummy.updateMatrix();
    beans.setMatrixAt(i, dummy.matrix);
  }
  beans.instanceMatrix.needsUpdate = true;
  bgRenderer.render(bgScene, bgCamera);
}
animateBg();

/* ---------- Hero coffee cup scene ---------- */
const cupContainer = document.getElementById('cup-canvas');
const cupRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
cupRenderer.setPixelRatio(window.devicePixelRatio);
cupContainer.appendChild(cupRenderer.domElement);

const cupScene = new THREE.Scene();
const cupCamera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
cupCamera.position.set(0, 1.2, 5);
cupCamera.lookAt(0, 0.5, 0);

const hemi = new THREE.HemisphereLight(0xffffff, 0x223322, 1.0);
cupScene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 1.2);
key.position.set(3, 5, 4);
cupScene.add(key);
const rim = new THREE.DirectionalLight(0xc6a15b, 0.8);
rim.position.set(-4, 2, -3);
cupScene.add(rim);

const cupGroup = new THREE.Group();

// Cup body (white paper cup, tapered)
const cupGeo = new THREE.CylinderGeometry(0.62, 0.5, 1.6, 32, 1, true);
const cupMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.05, side: THREE.DoubleSide });
const cupMesh = new THREE.Mesh(cupGeo, cupMat);
cupMesh.position.y = 0;
cupGroup.add(cupMesh);

// Green sleeve band
const bandGeo = new THREE.CylinderGeometry(0.585, 0.55, 0.55, 32, 1, true);
const bandMat = new THREE.MeshStandardMaterial({ color: 0x00704A, roughness: 0.6, side: THREE.DoubleSide });
const band = new THREE.Mesh(bandGeo, bandMat);
band.position.y = -0.25;
cupGroup.add(band);

// Lid
const lidGeo = new THREE.CylinderGeometry(0.66, 0.66, 0.18, 32);
const lidMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
const lid = new THREE.Mesh(lidGeo, lidMat);
lid.position.y = 0.89;
cupGroup.add(lid);

// Lid sip hole detail
const holeGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.05, 16);
const holeMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
const hole = new THREE.Mesh(holeGeo, holeMat);
hole.position.set(0.3, 0.95, 0);
cupGroup.add(hole);

// Coffee surface (visible from top, slight steam below)
const coffeeGeo = new THREE.CircleGeometry(0.58, 32);
const coffeeMat = new THREE.MeshStandardMaterial({ color: 0x3b2418, roughness: 0.3 });
const coffeeTop = new THREE.Mesh(coffeeGeo, coffeeMat);
coffeeTop.rotation.x = -Math.PI / 2;
coffeeTop.position.y = 0.8;
cupGroup.add(coffeeTop);

cupGroup.position.y = -0.3;
cupScene.add(cupGroup);

// Simple steam particles
const steamGeo = new THREE.SphereGeometry(0.05, 6, 6);
const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 });
const steamCount = 12;
const steamGroup = new THREE.Group();
const steamData = [];
for (let i = 0; i < steamCount; i++) {
  const s = new THREE.Mesh(steamGeo, steamMat.clone());
  s.position.set((Math.random() - 0.5) * 0.3, 0.9 + Math.random() * 0.5, (Math.random() - 0.5) * 0.3);
  steamGroup.add(s);
  steamData.push({ mesh: s, speed: 0.3 + Math.random() * 0.3, offset: Math.random() * 10 });
}
cupGroup.add(steamGroup);

function resizeCupRenderer() {
  const w = cupContainer.clientWidth;
  const h = cupContainer.clientHeight;
  cupRenderer.setSize(w, h);
  cupCamera.aspect = w / h;
  cupCamera.updateProjectionMatrix();
}
resizeCupRenderer();

let targetRotY = 0;
let mouseX = 0;
window.addEventListener('mousemove', (e) => {
  mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
});

const clock = new THREE.Clock();
function animateCup() {
  requestAnimationFrame(animateCup);
  const t = clock.getElapsedTime();

  targetRotY += (mouseX * 0.8 - targetRotY) * 0.05;
  cupGroup.rotation.y = t * 0.25 + targetRotY;
  cupGroup.position.y = -0.3 + Math.sin(t * 1.2) * 0.05;

  steamData.forEach((s) => {
    s.mesh.position.y += 0.004;
    s.mesh.position.x += Math.sin(t * 2 + s.offset) * 0.001;
    s.mesh.material.opacity = 0.35 * (1 - ((s.mesh.position.y - 0.9) % 0.8) / 0.8);
    if (s.mesh.position.y > 1.7) s.mesh.position.y = 0.9;
  });

  cupRenderer.render(cupScene, cupCamera);
}
animateCup();

/* ---------- Resize handling ---------- */
window.addEventListener('resize', () => {
  bgRenderer.setSize(window.innerWidth, window.innerHeight);
  bgCamera.aspect = window.innerWidth / window.innerHeight;
  bgCamera.updateProjectionMatrix();
  resizeCupRenderer();
});

/* ---------- Scroll-based section reveal ---------- */
const sections = document.querySelectorAll('.section');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.2 });
sections.forEach((s) => observer.observe(s));
