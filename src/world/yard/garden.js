// Pagar tanaman, pohon buah, dan lampu taman di tepi halaman.
import { rr, any, addLight, cyl, ball, Kit, inst, placeMany } from '../kit.js';
import { yard } from '../village/layout.js';

export function buildGarden(scene, near, { crown, leafM }) {
  const X = yard.x;
  const hedge = [],
    hb = crown(
      30,
      [
        [0, 0.45, 0, 0.6],
        [0.45, 0.4, 0, 0.5],
      ],
      0.5,
    );
  for (const s of [-1, 1])
    for (let z = yard.z0 + 0.6; z < yard.z1 + 0.4; z += 0.95)
      hedge.push({
        p: [s * (X - 0.1), 0, z],
        r: Math.PI / 2 + rr(-0.3, 0.3),
        s: rr(0.9, 1.15),
        c: any(['#5d8a47', '#4c7a42', '#6a8f49']),
      });
  for (let x = 2.9; x < X; x += 0.95)
    for (const s of [-1, 1])
      hedge.push({
        p: [s * x, 0, yard.z1 + 0.3],
        r: rr(-0.3, 0.3),
        s: rr(0.8, 1),
        c: any(['#5d8a47', '#4c7a42', '#6a8f49']),
      });
  near.add(inst(scene, hb, leafM, hedge));
  const tb = [
      [0, 2.5, 0, 1.2],
      [0.8, 2.2, 0.2, 0.9],
      [-0.8, 2.2, 0.3, 0.9],
      [0, 3.2, -0.1, 0.85],
    ],
    tc = crown(230, tb, 0.6),
    tp = [
      { p: [-9, 0, -11], s: 1.25 },
      { p: [10.4, 0, -11.5], s: 1.35, r: 2 },
      { p: [14.6, 0, 7.6], s: 1, r: 1 },
      { p: [-14.2, 0, 7.4], s: 1.05, r: 4 },
    ];
  near.add(
    inst(
      scene,
      tc,
      leafM,
      tp.map((q) => ({ ...q, c: '#6d9a4c' })),
      true,
    ),
  );
  placeMany(
    scene,
    new Kit()
      .add('trunk', cyl(0.16, 0.28, 2, 10), 0, 1, 0)
      .add('trunk', cyl(0.07, 0.1, 1.2, 7), 0.4, 1.9, 0, 0, 0, -0.7),
    tp,
    true,
  );
  const gl = new Kit();
  gl.add('dark', cyl(0.07, 0.1, 1.5, 8), 0, 0.75, 0)
    .add('iron', cyl(0.05, 0.22, 0.16, 8), 0, 1.75, 0)
    .add('bulb', ball(0.12, 12), 0, 1.58, 0)
    .add('iron', cyl(0.15, 0.15, 0.05, 10), 0, 1.45, 0);
  const gp = [
    [-2.7, 6.4],
    [2.7, 8.6],
    [-2.7, 11.6],
    [7.2, 3.9],
  ];
  placeMany(
    scene,
    gl,
    gp.map(([x, z]) => ({ p: [x, 0, z] })),
    true,
  );
  gp.forEach(([x, z]) => addLight(x, z, 6, 0.9));
}
