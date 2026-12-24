// Langit malam: gradasi, bintang, bulan, dan awan tipis di bawah kamera.
import { THREE, V, rnd, rr, paint, DRAW_ORDER } from '../world/kit.js';
import { calm } from '../app/motion.js';
import { addGlowPoints } from './sprites.js';

const buildDome = () =>
  new THREE.Mesh(
    new THREE.SphereGeometry(420, 32, 24),
    new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
      map: paint(16, 1024, (g) => {
        const f = g.createLinearGradient(0, 0, 0, 1024);
        f.addColorStop(0, '#03050f');
        f.addColorStop(0.3, '#070c22');
        f.addColorStop(0.47, '#131c40');
        f.addColorStop(0.52, '#1c2650');
        f.addColorStop(1, '#070b1c');
        g.fillStyle = f;
        g.fillRect(0, 0, 16, 1024);
      }),
    }),
  );

function addStars(sky) {
  for (const [count, size, color] of [
    [700, 2.2, '#b9c8ff'],
    [120, 4.6, '#ffffff'],
  ]) {
    const points = Array.from({ length: count }, () => {
      const a = rr(0, 6.3),
        e = Math.asin(rr(0.04, 1));
      return V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(400);
    });
    addGlowPoints(sky, points, size, color, { fog: false });
  }
}

function addMoon(sky) {
  const map = paint(256, 256, (g) => {
    g.fillStyle = '#f4ecd6';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) {
      g.fillStyle = '#b9b3a844';
      g.beginPath();
      g.arc(rnd() * 256, rnd() * 256, rr(6, 40), 0, 7);
      g.fill();
    }
  });
  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(13, 64),
    new THREE.MeshBasicMaterial({ fog: false, color: new THREE.Color(1.25, 1.2, 1.05), map }),
  );
  moon.position.set(-105, 86, -350);
  moon.lookAt(0, 0, 0);
  sky.add(moon);
  addGlowPoints(sky, [V(-104, 85.4, -346)], 130, '#4a5c96', { fog: false });
}

function addClouds(scene) {
  const map = paint(512, 256, (g) => {
    for (let i = 0; i < 70; i++) {
      const x = rr(90, 420),
        y = 128 + rr(-46, 46) * Math.sin(((x - 60) / 390) * Math.PI),
        r = rr(24, 74),
        f = g.createRadialGradient(x, y, 0, x, y, r);
      f.addColorStop(0, '#ffffff20');
      f.addColorStop(1, '#fff0');
      g.fillStyle = f;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
  return [
    [-62, 88, 34],
    [66, 82, -26],
    [-70, 78, -40],
    [58, 94, 52],
  ].map(([x, y, z]) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(78, 34),
      new THREE.MeshBasicMaterial({
        map,
        color: '#8d9dd0',
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
        fog: false,
      }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return { mesh, x };
  });
}

export function buildSky(scene) {
  const sky = new THREE.Group();
  scene.add(sky);
  const dome = buildDome();
  dome.renderOrder = DRAW_ORDER.sky;
  sky.add(dome);
  addStars(sky);
  addMoon(sky);
  const clouds = addClouds(scene);
  return {
    update(time, camera) {
      clouds.forEach((cloud, i) => {
        cloud.mesh.position.x = cloud.x + (calm ? 0 : Math.sin(time * 0.03 + i) * 9);
      });
      sky.position.copy(camera.position);
    },
  };
}
