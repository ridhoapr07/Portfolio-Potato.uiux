// Isi sawah dan kebun: jerami, gubuk, rumpun padi, dan pagar bambu.
import {
  THREE,
  rnd,
  rr,
  any,
  addLight,
  plain,
  box,
  cyl,
  ball,
  Kit,
  inst,
  placeFar,
  farMaterial,
  mergeGeometries,
} from '../kit.js';
import { FIELDS } from './layout.js';

export function buildFields(scene, layout) {
  const { roadD, wetD, field, inYard, homes } = layout;
  const hk = new Kit();
  hk.add('straw', new THREE.SphereGeometry(1, 14, 8, 0, 6.3, 0, 1.6), 0, 0, 0, 0, 0, 0, 1, 1.5, 1).add(
    'dark',
    cyl(0.05, 0.06, 2.3, 5),
    0,
    1.1,
    0,
  );
  const hut = new Kit();
  hut.add('plank', box(2, 0.12, 2), 0, 1, 0).roof('thatch', 2, 2, 1, 2.5, 0.4);
  for (const x of [-0.9, 0.9])
    for (const z of [-0.9, 0.9]) hut.add('dark', cyl(0.06, 0.06, 2.6, 6), x, 1.3, z);
  hut.add('bulb', ball(0.1, 8), 0, 2.4, 0);
  const hay = [];
  FIELDS.forEach(([x, z, w, d]) => {
    for (let j = 0; j < 4; j++) {
      const a = rr(0, 6.3),
        X = x + Math.cos(a) * (w + 2),
        Z = z + Math.sin(a) * (d + 2);
      if (roadD(X, Z) > 3 && wetD(X, Z) > 6 && !inYard(X, Z, 1))
        hay.push({ p: [X, 0, Z], r: a, s: rr(0.8, 1.3) });
    }
  });
  placeFar(scene, hk, hay);
  const huts = FIELDS.map(([x, z]) => ({ p: [x + rr(-3, 3), 0, z + rr(-3, 3)], r: rr(-0.5, 0.5) }));
  placeFar(scene, hut, huts);
  huts.forEach((h) => addLight(h.p[0], h.p[2], 6.5, 0.7));
  // rumpun padi
  const rice = [],
    tuft = mergeGeometries(
      [0, 1, 2].map((i) => {
        const g = new THREE.ConeGeometry(0.14, 0.62, 3, 1, true);
        g.translate(0.06, 0.3, 0);
        g.rotateY(i * 2.1);
        return g;
      }),
    );
  for (let i = 0; i < 22000 && rice.length < 5200; i++) {
    const [x, z, w, d] = any(FIELDS),
      X = x + rr(-w, w),
      Z = z + rr(-d, d);
    if (Math.hypot(X, Z) < 122 && field(X, Z, -1.5))
      rice.push({ p: [X, 0, Z], r: rnd() * 6, s: rr(0.7, 1.2), c: any(['#7fa548', '#93ad4d', '#6b9440']) });
  }
  const riceI = inst(
    scene,
    tuft,
    farMaterial(plain('#fff', { side: THREE.DoubleSide }, { wind: 0.06 })),
    rice,
  );
  // pagar bambu di beberapa rumah
  const fence = [];
  homes.forEach((h, i) => {
    if (i % 2) return;
    for (const s of [-1, 1])
      for (let j = 0; j < 7; j++) {
        const a = s * 4.4,
          b = -3 + j * 1.1;
        fence.push({
          p: [h.x + a * Math.cos(h.r) + b * Math.sin(h.r), 0.45, h.z - a * Math.sin(h.r) + b * Math.cos(h.r)],
          r: h.r,
        });
      }
  });
  const fk = new Kit();
  fk.add('pale', box(0.05, 0.08, 1.12), 0, 0.1, 0).add('pale', box(0.05, 0.08, 1.12), 0, -0.2, 0);
  for (let j = 0; j < 4; j++)
    fk.add('pale', cyl(0.045, 0.045, 0.9 + (j % 2) * 0.1, 5), 0, 0, -0.42 + j * 0.28);
  placeFar(scene, fk, fence);
  return { rice: riceI };
}
