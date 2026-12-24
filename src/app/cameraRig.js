// Posisi kamera untuk tiap adegan, dan perpindahan di antaranya.
import { THREE, V } from '../world/kit.js';
import { calm } from './motion.js';
import { run } from './tweens.js';

const DEFAULT_FOV = 45;
// Seberapa jauh kamera ikut bergeser mengikuti kursor
const SWAY = { desa: 7, halaman: 1.3, dalam: 0.5, laptop: 0.06 };

// p = posisi kamera, t = titik yang dilihat, f = sudut pandang. aspect < 1 berarti layar tegak (HP).
const VIEWS = {
  // eagle shot: tinggi, sumbu lurus, greenhouse di tengah layar
  desa(aspect) {
    const d = aspect < 1 ? 225 : 212,
      e = (70 * Math.PI) / 180;
    return { p: V(0, Math.sin(e) * d, -6 + Math.cos(e) * d), t: V(0, 0, aspect < 1 ? -4 : -5), f: 36 };
  },
  halaman(aspect) {
    const d = Math.min(40, Math.max(19.5, 27.5 / aspect));
    return { p: V(0, 2.6 + d * 0.12, d), t: V(0, aspect < 1 ? 2 : 2.7, -2) };
  },
  dalam(aspect) {
    if (aspect < 1) return { p: V(0, 5.3, 8), t: V(0, 0.2, -7.5), f: 54 };
    return { p: V(0, 2.95, -0.4), t: V(0, 0.8, -8.5), f: Math.min(70, 56 * Math.max(1, 1.5 / aspect)) };
  },
  laptop(aspect, actor) {
    actor.updateMatrixWorld(true);
    const center = V(0, 3.55, 3.3).applyMatrix4(actor.matrixWorld),
      normal = V(0, 0.34, 0.94).applyQuaternion(actor.quaternion).normalize(),
      d = Math.max(2.35, 1.62 / aspect);
    return {
      p: center.clone().addScaledVector(normal, d),
      t: center.add(V(0, -0.22 * Math.min(1.6, d / 2.35), 0)),
    };
  },
};

export function createCameraRig(camera, actor) {
  const position = V(0, 0, 0),
    target = V(0, 0, 0),
    sway = new THREE.Vector2();
  let fov = DEFAULT_FOV,
    swayAmount = 0;
  const view = (scene) => VIEWS[scene](camera.aspect, actor);

  return {
    view,
    snapTo(to) {
      position.copy(to.p);
      target.copy(to.t);
      fov = to.f || DEFAULT_FOV;
    },
    // via: titik lewat opsional, supaya jalurnya melengkung
    moveTo(to, duration, via) {
      const from = { p: position.clone(), t: target.clone(), f: fov },
        toFov = to.f || DEFAULT_FOV,
        path = via && new THREE.CatmullRomCurve3([from.p, via, to.p]);
      return run(duration, (k) => {
        if (path) position.copy(path.getPoint(k));
        else position.lerpVectors(from.p, to.p, k);
        target.lerpVectors(from.t, to.t, k);
        fov = from.f + (toFov - from.f) * k;
      });
    },
    update(dt, time, { stage, busy, pointer }) {
      sway.lerp(pointer, Math.min(1, dt * 2.5));
      const wanted = calm || busy ? 0 : SWAY[stage];
      swayAmount += (wanted - swayAmount) * Math.min(1, dt * 2);
      const drift = stage === 'desa' && !busy && !calm ? Math.sin(time * 0.1) * 5 * (swayAmount / 7) : 0;
      camera.position.copy(position);
      camera.position.x += sway.x * swayAmount + drift;
      camera.position.y += sway.y * swayAmount * 0.35;
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(target);
      camera.updateMatrixWorld();
    },
  };
}
