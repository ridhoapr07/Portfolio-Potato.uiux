// Bedeng bunga di depan dan samping greenhouse, dan rumput halaman.
import {
  THREE,
  rnd,
  rr,
  any,
  plain,
  box,
  cyl,
  ball,
  Kit,
  place,
  inst,
  instGrid,
  mergeGeometries,
} from '../kit.js';
import { yard } from '../village/layout.js';
import { GH } from './greenhouse.js';

export function buildFlowers(scene, near, bushG, foli) {
  const L = GH.l;
  const petal = (n, r, w, up, inner = 0) => {
    const l = [];
    for (let i = 0; i < n; i++) {
      const g = new THREE.CircleGeometry(1, 8);
      g.scale(w, r, 1);
      g.translate(0, r + inner, 0);
      g.rotateX(-Math.PI / 2 + up);
      g.rotateY((i / n) * 6.283);
      l.push(g);
    }
    return mergeGeometries(l);
  };
  const daisy = petal(9, 0.1, 0.042, 0.25, 0.03),
    cup = mergeGeometries([petal(5, 0.11, 0.075, 1.05), petal(5, 0.1, 0.07, 1.25).rotateY(0.6)]),
    rose = mergeGeometries([
      petal(6, 0.1, 0.08, 0.35),
      petal(5, 0.08, 0.07, 0.8).rotateY(0.5),
      petal(4, 0.055, 0.05, 1.2).rotateY(0.2),
    ]);
  const stem = [],
    d = [[], [], []],
    eyes = [],
    bushes = [],
    fl = (x, z, y = 0.22) => {
      const h = rr(0.32, 0.72),
        t = (rnd() * 3) | 0,
        r = rnd() * 6;
      stem.push({ p: [x, y + h / 2, z], s: [1, h, 1] });
      d[t].push({
        p: [x, y + h, z],
        r,
        rx: rr(-0.35, 0.35),
        s: rr(1, 1.55),
        c: any(
          [
            ['#ffffff', '#ffe3ef', '#fff0b8'],
            ['#ff5f7e', '#ffc93d', '#c77bff', '#ff8a4a'],
            ['#ff7ba6', '#ff4f63', '#ffd0dc', '#ffb35c'],
          ][t],
        ),
      });
      if (!t) eyes.push({ p: [x, y + h + 0.02, z] });
      if (rnd() < 0.75)
        bushes.push({
          p: [x + rr(-0.1, 0.1), y - 0.04, z + rr(-0.1, 0.1)],
          r: rnd() * 6,
          s: rr(0.4, 0.75),
          c: any(['#4f8f43', '#5fa04a', '#3f7a3d']),
        });
    };
  const bk = new Kit();
  const bedAt = (x, z, w, l) => {
    const g = box(w - 0.1, 0.2, l - 0.1);
    bk.add('soil', g, x, 0.11, z);
    for (const s of [-1, 1]) {
      for (let i = 0; i < l / 0.42; i++)
        bk.add(
          'stone',
          ball(0.2, 7),
          x + (s * w) / 2,
          0.1,
          z - l / 2 + 0.2 + i * 0.42,
          0,
          rnd() * 6,
          0,
          1,
          0.8,
          1.05,
        );
      for (let i = 0; i < w / 0.42; i++)
        bk.add(
          'stone',
          ball(0.2, 7),
          x - w / 2 + 0.2 + i * 0.42,
          0.1,
          z + (s * l) / 2,
          0,
          rnd() * 6,
          0,
          1.05,
          0.8,
          1,
        );
    }
    for (let i = 0; i < w * l * 11; i++) fl(x + rr(-w, w) * 0.46, z + rr(-l, l) * 0.47);
  };
  for (const s of [-1, 1]) {
    bedAt(s * 3.65, 1.15, 3.7, 1.5);
    bedAt(s * 6.1, -L / 2 + 1, 1.15, L + 1.8);
    for (let i = 0; i < 46; i++) fl(s * rr(1.85, 2.35), rr(4, 13.6), 0.03);
  }
  near.add(
    place(scene, bk),
    inst(scene, cyl(0.012, 0.016, 1, 4), plain('#4d8a42', {}, {}), stem),
    ...instGrid(scene, bushG, foli, bushes, 8),
  );
  const pm = plain('#fff', { side: THREE.DoubleSide, roughness: 0.6 }, { top: 2.6 });
  [daisy, cup, rose].forEach((g, i) => near.add(inst(scene, g, pm, d[i])));
  near.add(inst(scene, ball(0.036, 7), plain('#f0b429'), eyes));
}

export function buildLawn(scene, near) {
  const X = yard.x,
    L = GH.l;
  const bladeG = mergeGeometries(
    Array.from({ length: 4 }, (_, i) => {
      const h = rr(0.16, 0.32),
        g = new THREE.BufferGeometry();
      g.setAttribute(
        'position',
        new THREE.Float32BufferAttribute([-0.022, 0, 0, 0.022, 0, 0, 0.01, h * 0.6, 0.03, 0.0, h, 0.09], 3),
      );
      g.setAttribute(
        'normal',
        new THREE.Float32BufferAttribute([0, 1, 0.2, 0, 1, 0.2, 0, 1, 0.2, 0, 1, 0.2], 3),
      );
      g.setIndex([0, 1, 2, 0, 2, 3]);
      g.rotateY(i * 1.7 + rnd());
      g.translate(rr(-0.09, 0.09), 0, rr(-0.09, 0.09));
      return g;
    }),
  );
  const lawn = [];
  for (let i = 0; i < 60000 && lawn.length < 17000; i++) {
    const x = rr(-X + 0.3, X - 0.3),
      z = rr(yard.z0 + 0.5, yard.z1 + 3);
    if (
      (Math.abs(x) < 1.9 && z > 0) ||
      (Math.abs(x) < 6.9 && z > -L - 0.4 && z < 2.1) ||
      (x < -7.3 && x > -14.9 && Math.abs(z + 1.6) < 4) ||
      (x > 1.7 && x < 11.2 && Math.abs(z - 5.2) < 0.85) ||
      (x > 8 && x < 14.8 && z > -5.6 && z < 3)
    )
      continue;
    lawn.push({
      p: [x, 0.04, z],
      r: rnd() * 6,
      s: rr(0.7, 1.35),
      c: any(['#5f8f42', '#6d9c4a', '#4d7c3a', '#7da552']),
    });
  }
  const lawnMeshes = instGrid(
    scene,
    bladeG,
    plain('#fff', { side: THREE.DoubleSide }, { wind: 0.1 }),
    lawn,
    12,
  );
  near.add(...lawnMeshes);

  return lawnMeshes;
}
