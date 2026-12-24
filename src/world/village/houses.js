// Empat tipe rumah desa, beserta cahaya jendela dan titik asap cerobongnya.
import { V, rr, any, addLight, box, cyl, ball, tri, Kit, placeMany } from '../kit.js';

export function buildHouses(scene, { homes }) {
  const kits = [0, 1, 2, 3].map((v) => {
    const w = [5, 5.8, 4.6, 6.2][v],
      d = [4.6, 4.2, 5, 4.6][v],
      h = [2.6, 2.4, 2.5, 2.7][v],
      wall = ['wall', 'bamboo', 'plank', 'wall'][v],
      roof = ['tile', 'thatch', 'tileD', 'tile'][v],
      rh = [2.1, 2.5, 2.2, 1.9][v],
      c = new Kit();
    c.add('stone', box(w + 0.5, 0.4, d + 0.5), 0, 0.2, 0).add(wall, box(w, h, d), 0, 0.4 + h / 2, 0);
    const rk = new Kit();
    rk.roof(roof, d, w, rh, h + 0.4, 0.75);
    for (const [key, l] of Object.entries(rk.parts))
      for (const g of l) c.add(key, g, 0, 0, 0, 0, Math.PI / 2);
    c.add(wall, tri(d, rh, w - 0.02), 0, h + 0.4, 0, 0, Math.PI / 2);
    for (const x of [-1, 1])
      for (const z of [-1, 1]) c.add('dark', box(0.2, h, 0.2), (x * w) / 2, 0.4 + h / 2, (z * d) / 2);
    // teras
    c.add('plank', box(w * 0.8, 0.14, 1.7), 0, 0.42, d / 2 + 0.85);
    c.add(roof, box(w * 0.86, 0.12, 2.1, 1.7), 0, h + 0.12, d / 2 + 0.85, 0.24);
    for (const x of [-0.38, 0.38])
      c.add('dark', box(0.15, h - 0.1, 0.15), x * w, 0.4 + h / 2 - 0.1, d / 2 + 1.6);
    c.add('stone', box(1.4, 0.22, 0.6), 0, 0.11, d / 2 + 2);
    c.add('dark', box(1.05, 1.95, 0.12), 0, 1.4, d / 2 + 0.03).add(
      'plank',
      box(0.86, 1.8, 0.16),
      0,
      1.36,
      d / 2 + 0.04,
    );
    for (const s of [-1, 1]) c.window(s * w * 0.31, 1.75, d / 2, 0.72, 0.86);
    for (const s of [-1, 1]) {
      c.window((s * w) / 2, 1.75, 0, 0.9, 0.9, (s * Math.PI) / 2);
    }
    c.window(-w * 0.22, 1.75, -d / 2, 0.8, 0.85, Math.PI);
    if (v % 2) c.window(w * 0.25, 1.75, -d / 2, 0.8, 0.85, Math.PI);
    c.add('bulb', ball(0.13, 8), 0.9, h - 0.15, d / 2 + 1.1);
    c.add('clay', cyl(0.24, 0.16, 0.42), -w * 0.42, 0.62, d / 2 + 1.3).add(
      'leaf',
      ball(0.36, 7),
      -w * 0.42,
      1,
      d / 2 + 1.3,
    );
    if (v !== 1) c.add('stone', box(0.55, 2, 0.55), w * 0.28, h + 1.9, -d * 0.22);
    if (v % 2) c.add('clay', cyl(0.36, 0.3, 0.8), w / 2 + 0.6, 0.4, -0.8);
    else
      for (let i = 0; i < 9; i++)
        c.add(
          'trunk',
          cyl(0.11, 0.11, 1.1, 6),
          w / 2 + 0.55,
          0.15 + ((i / 3) | 0) * 0.2,
          -1.2 + (i % 3) * 0.22,
          0,
          0,
          0,
        );
    return c;
  });
  kits.forEach((kit, v) =>
    placeMany(
      scene,
      kit,
      homes
        .filter((h) => h.v === v)
        .map((h) => ({
          p: [h.x, 0, h.z],
          r: h.r,
          s: rr(0.92, 1.1),
          c: any(['#ffffff', '#f0dcc8', '#dfe4e4', '#f5e6c4']),
        })),
    ),
  );
  const smoke = [];
  homes.forEach((h, i) => {
    const f = (a, b) => [
      h.x + a * Math.cos(h.r) + b * Math.sin(h.r),
      h.z - a * Math.sin(h.r) + b * Math.cos(h.r),
    ];
    addLight(...f(0, 4), 7.2, 0.95);
    for (const s of [-1, 1]) addLight(...f(s * 4, 0), 4.8, 0.6);
    addLight(...f(0, -3.6), 4.5, 0.5);
    if (i % 5 === 0) smoke.push(V(...[f(1.4, -1)[0], 5.6, f(1.4, -1)[1]]));
  });

  const glows = homes.flatMap((h) => {
    const f = (a, b) =>
      V(h.x + a * Math.cos(h.r) + b * Math.sin(h.r), 2.6, h.z - a * Math.sin(h.r) + b * Math.cos(h.r));
    return [f(-1.5, 3.5), f(1.5, 3.5), f(3.2, 0), f(-3.2, 0)];
  });
  return { smoke, glows };
}
