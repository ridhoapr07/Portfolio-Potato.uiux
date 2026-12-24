// Efek hidup: sinar lampu dari jauh, kunang-kunang, asap cerobong, dan ayam.
import { THREE, V, O, rr } from '../world/kit.js';
import { calm } from '../app/motion.js';
import { addGlowPoints, glowTexture } from './sprites.js';

// Sinar lampu yang tetap terlihat dari ketinggian, memudar saat kamera turun
export function buildDistantGlows(scene, village) {
  const street = addGlowPoints(scene, village.lampGlows, 11, '#ff9d45', { opacity: 0.85 });
  const homes = addGlowPoints(scene, village.homeGlows, 10, '#ff9238', { opacity: 0.6 });
  const greenhouse = addGlowPoints(scene, [V(0, 5, -3), V(0, 5, -7.7), V(0, 5, -12.5)], 30, '#ffb257', {
    opacity: 0.5,
  });
  return {
    update(cameraHeight) {
      const h = Math.min(1, Math.max(0, (cameraHeight - 14) / 60));
      street.material.opacity = 0.12 + 0.88 * h;
      homes.material.opacity = 0.75 * h;
      greenhouse.material.opacity = 0.5 * h;
    },
  };
}

export function buildFireflies(scene) {
  const points = Array.from({ length: 70 }, () => V(rr(-17, 17), rr(0.5, 4), rr(1, 14)));
  const flies = addGlowPoints(scene, points, 0.3, new THREE.Color('#d8ff7a').multiplyScalar(1.6));
  const position = flies.geometry.attributes.position;
  return {
    update(time) {
      if (calm) return;
      points.forEach((p, i) =>
        position.setXYZ(
          i,
          p.x + Math.sin(time * 0.5 + i) * 1.2,
          p.y + Math.sin(time * 0.9 + i * 2) * 0.5,
          p.z + Math.cos(time * 0.4 + i) * 1.2,
        ),
      );
      position.needsUpdate = true;
    },
  };
}

export function buildSmoke(scene, chimneys) {
  const PER_CHIMNEY = 7;
  const puffs = chimneys.flatMap((origin) =>
    Array.from({ length: PER_CHIMNEY }, (_, i) => ({ origin, offset: i / PER_CHIMNEY })),
  );
  const mesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(3, 3),
    new THREE.MeshBasicMaterial({
      map: glowTexture,
      color: '#59607f',
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
    puffs.length,
  );
  mesh.frustumCulled = false;
  scene.add(mesh);
  return {
    update(time, camera) {
      puffs.forEach(({ origin, offset }, i) => {
        const t = calm ? offset : (offset + time * 0.11) % 1;
        O.position.set(origin.x + t * 2.2, origin.y + t * 5, origin.z);
        O.quaternion.copy(camera.quaternion);
        O.scale.setScalar(Math.sin(t * Math.PI) * (0.6 + t * 1.6) + 0.001);
        O.updateMatrix();
        mesh.setMatrixAt(i, O.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

// Ayam berjalan ke titik acak di dalam pagar, lalu mematuk sebentar
const step = V(0, 0, 0);
export function updateHens(hens, dt, time) {
  if (calm) return;
  for (const hen of hens) {
    hen.w -= dt;
    if (hen.w <= 0) {
      hen.to.set(rr(-10.1, -8.5), 0.05, rr(-4.5, 1.4));
      hen.w = rr(2.5, 6);
    }
    step.copy(hen.to).sub(hen.g.position);
    const distance = step.length();
    if (distance > 0.15) {
      hen.g.position.addScaledVector(step, (dt * 0.9) / distance);
      hen.g.rotation.y = Math.atan2(step.x, step.z);
      hen.g.position.y = 0.05 + Math.abs(Math.sin(time * 11 + hen.p)) * 0.07;
      hen.n.rotation.x = Math.sin(time * 11 + hen.p) * 0.12;
    } else hen.n.rotation.x = Math.max(0, Math.sin(time * 5 + hen.p)) * 1.35;
  }
}
