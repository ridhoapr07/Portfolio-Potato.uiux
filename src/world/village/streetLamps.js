// Lampu jalan di sepanjang semua jalan desa.
import { V, addLight, box, cyl, ball, Kit, placeMany } from '../kit.js';

export function buildStreetLamps(scene, layout) {
  const { roads: rc, inYard, wetD, homes } = layout;
  const lamps = [];
  rc.forEach((c) => {
    const L = c.getLength(),
      n = Math.floor(L / 8.2);
    for (let i = 0; i <= n; i++) {
      const u = Math.min(1, i / n),
        p = c.getPointAt(u),
        t = c.getTangentAt(u),
        s = i % 2 ? 1 : -1,
        x = p.x - t.z * s * 2.7,
        z = p.z + t.x * s * 2.7;
      if (
        Math.hypot(x, z) > 128 ||
        inYard(x, z, 1) ||
        wetD(x, z) < 6 ||
        homes.some((h) => Math.hypot(h.x - x, h.z - z) < 4) ||
        lamps.some((l) => Math.hypot(l.x - x, l.z - z) < 5)
      )
        continue;
      lamps.push({ x, z, r: Math.atan2(t.z * s, -t.x * s) - Math.PI / 2 });
    }
  });
  const lk = new Kit();
  lk.add('dark', cyl(0.08, 0.12, 3.5, 7), 0, 1.75, 0)
    .add('stone', cyl(0.24, 0.3, 0.3, 8), 0, 0.15, 0)
    .add('dark', box(1.1, 0.09, 0.09), 0.45, 3.35, 0)
    .add('dark', box(0.6, 0.07, 0.07), 0.3, 3.1, 0, 0, 0, 0.75)
    .add('iron', cyl(0.03, 0.26, 0.2, 8), 0.85, 3.18, 0)
    .add('bulb', ball(0.17, 10), 0.85, 2.95, 0)
    .add('iron', cyl(0.2, 0.2, 0.05, 8), 0.85, 2.75, 0);
  placeMany(
    scene,
    lk,
    lamps.map((l) => ({ p: [l.x, 0, l.z], r: l.r })),
  );
  lamps.forEach((l) => addLight(l.x + Math.cos(l.r) * 0.85, l.z - Math.sin(l.r) * 0.85, 7.4, 0.95));

  const glows = lamps.map((l) => V(l.x + Math.cos(l.r) * 0.85, 3.9, l.z - Math.sin(l.r) * 0.85));
  return { lamps, glows };
}
