// Titik cahaya lembut untuk bintang, lampu dari jauh, kunang-kunang, dan asap.
import { THREE, paint } from '../world/kit.js';

export const glowTexture = paint(128, 128, (g) => {
  const f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  f.addColorStop(0, '#fff');
  f.addColorStop(0.25, '#ffffff80');
  f.addColorStop(0.6, '#ffffff1c');
  f.addColorStop(1, '#fff0');
  g.fillStyle = f;
  g.fillRect(0, 0, 128, 128);
});

export function addGlowPoints(parent, points, size, color, options = {}) {
  const mesh = new THREE.Points(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.PointsMaterial({
      map: glowTexture,
      size,
      color,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      ...options,
    }),
  );
  mesh.frustumCulled = false;
  parent.add(mesh);
  return mesh;
}
