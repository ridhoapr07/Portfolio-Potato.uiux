// Rumah utama kecil di sebelah kanan greenhouse.
import { THREE, addLight, box, cyl, ball, tri, Kit, place } from '../kit.js';

export function buildMainHouse(scene, near, bushG) {
  const h = new Kit(),
    hw = 5.2,
    hd = 4.4,
    hh = 2.7;
  h.add('stone', box(hw + 0.5, 0.5, hd + 0.5), 0, 0.25, 0)
    .add('wall', box(hw, hh, hd), 0, 0.5 + hh / 2, 0)
    .add('plank', box(hw + 0.06, 0.8, hd + 0.06), 0, 0.9, 0)
    .roof('tile', hw, hd, 2.4, 0.5 + hh, 0.6)
    .add('wall', tri(hw, 2.4, hd - 0.02), 0, 0.5 + hh, 0);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) h.add('dark', box(0.24, hh, 0.24), (x * hw) / 2, 0.5 + hh / 2, (z * hd) / 2);
  h.add('dark', box(hw + 0.1, 0.18, 0.1), 0, 0.5 + hh, hd / 2 + 0.03);
  for (const s of [-1, 1])
    h.add('dark', box(0.12, 1.5, 0.1), s * 0.8, 0.5 + hh + 0.72, hd / 2 + 0.03, 0, 0, s * 0.5);
  h.window(0, 4.35, hd / 2, 0.7, 0.7)
    .window(-1.6, 1.95, hd / 2, 0.85, 1)
    .window(1.65, 1.95, hd / 2, 0.85, 1);
  for (const s of [-1, 1]) h.window((s * hw) / 2, 1.95, 0, 1, 1, (s * Math.PI) / 2);
  h.add('dark', box(1.2, 2.1, 0.12), 0, 1.55, hd / 2 + 0.04)
    .add('plank', box(1, 1.95, 0.16), 0, 1.48, hd / 2 + 0.05)
    .add('win', new THREE.CircleGeometry(0.2, 20), 0, 2, hd / 2 + 0.15)
    .add('iron', ball(0.05, 8), 0.36, 1.45, hd / 2 + 0.17);
  h.add('plank', box(3.2, 0.14, 1.7), 0, 0.44, hd / 2 + 1).add(
    'tile',
    box(3.5, 0.14, 2.1, 1.7),
    0,
    3.02,
    hd / 2 + 0.95,
    0.3,
  );
  for (const s of [-1, 1]) {
    h.add('dark', box(0.15, 2.4, 0.15), s * 1.45, 1.65, hd / 2 + 1.7).add(
      'dark',
      box(0.1, 0.1, 1.5),
      s * 1.45,
      1.05,
      hd / 2 + 1,
    );
    for (let i = 0; i < 5; i++) h.add('dark', box(0.05, 0.55, 0.05), s * 1.45, 0.78, hd / 2 + 0.45 + i * 0.3);
    h.add('clay', cyl(0.26, 0.18, 0.42, 14), s * 1.95, 0.3, hd / 2 + 2).add(
      'leaf',
      bushG,
      s * 1.95,
      0.48,
      hd / 2 + 2,
      0,
      s,
      0,
      0.9,
    );
    h.add('dark', box(1.1, 0.24, 0.3), s * 1.62, 1.28, hd / 2 + 0.2);
    for (let i = 0; i < 4; i++)
      h.add('leaf', bushG, s * 1.62 - 0.36 + i * 0.24, 1.36, hd / 2 + 0.22, 0, i, 0, 0.45);
  }
  for (let i = 0; i < 2; i++)
    h.add('stone', box(1.6, 0.18, 0.45), 0, 0.3 - i * 0.16, hd / 2 + 2.05 + i * 0.4);
  h.add('iron', cyl(0.015, 0.015, 0.4, 4), 0.9, 2.55, hd / 2 + 1.3).add(
    'bulb',
    ball(0.13, 10),
    0.9,
    2.3,
    hd / 2 + 1.3,
  );
  h.add('stone', box(0.75, 2.4, 0.75), 1.5, 5, -0.8).add('stone', box(0.95, 0.18, 0.95), 1.5, 6.2, -0.8);
  for (let r = 0; r < 4; r++)
    for (let i = 0; i < 6 - r; i++)
      h.add(
        'trunk',
        cyl(0.12, 0.12, 0.9, 8),
        -hw / 2 - 0.75,
        0.16 + r * 0.2,
        -1.2 + i * 0.25 + r * 0.12,
        0,
        0,
        Math.PI / 2,
      );
  near.add(place(scene, h, 11.7, 0, -2, -0.2));
  addLight(11.2, 2.6, 8, 1);
  addLight(7.6, -2, 4.5, 0.55);
  addLight(15.4, -2.5, 5, 0.55);
}
