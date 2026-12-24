// Kandang ayam kecil, pagar kayu pendek, dan ayam-ayamnya.
import { THREE, rnd, rr, addLight, plain, box, cyl, ball, tri, Kit, place } from '../kit.js';

export function buildCoop(scene, near) {
  const c = new Kit();
  for (const x of [-0.95, 0.95])
    for (const z of [-1.2, 1.2]) c.add('dark', box(0.16, 0.75, 0.16), x, 0.37, z);
  c.add('plank', box(2.2, 1.5, 2.8), 0, 1.45, 0);
  {
    const t = new Kit();
    t.roof('tileD', 2.2, 2.8, 1.1, 2.2, 0.35);
    for (const [q, l] of Object.entries(t.parts)) for (const g of l) c.add(q, g);
  }
  c.add('plank', tri(2.2, 1.1, 2.78), 0, 2.2, 0)
    .window(0, 1.55, 1.4, 0.55, 0.5)
    .window(1.1, 1.6, 0.75, 0.5, 0.5, Math.PI / 2);
  c.add('win', new THREE.PlaneGeometry(0.75, 0.95), 1.115, 1.25, -0.45, 0, Math.PI / 2);
  for (const z of [-0.87, -0.03]) c.add('dark', box(0.1, 1.1, 0.1), 1.13, 1.28, z);
  c.add('dark', box(0.1, 0.1, 0.95), 1.13, 1.82, -0.45).add(
    'plank',
    box(1.7, 0.08, 0.7),
    1.85,
    0.4,
    -0.45,
    0,
    0,
    -0.44,
  );
  for (let i = 0; i < 5; i++)
    c.add('dark', box(0.06, 0.06, 0.7), 1.25 + i * 0.3, 0.73 - i * 0.142, -0.45, 0, 0, -0.44);
  c.add('iron', cyl(0.03, 0.15, 0.12, 8), 1.45, 2.25, 0.2)
    .add('bulb', ball(0.11, 10), 1.45, 2.12, 0.2)
    .add('iron', box(0.4, 0.04, 0.04), 1.28, 2.33, 0.2);
  c.add('straw', ball(0.5, 12), 0.4, 0.06, 2.1, 0, 0, 0, 1.3, 0.5, 1).add(
    'straw',
    ball(0.35, 10),
    1.1,
    0.04,
    2.3,
    0,
    0,
    0,
    1.2,
    0.4,
    1,
  );
  c.add('clay', cyl(0.42, 0.34, 0.16, 18), 2.6, 0.1, 1.5).add(
    'ember',
    cyl(0.3, 0.3, 0.02, 18),
    2.6,
    0.15,
    1.5,
  );
  near.add(place(scene, c, -12.6, 0, -2));
  addLight(-10.6, -1.6, 6, 1);
  const fk = new Kit(),
    run = (x1, z1, x2, z2) => {
      const l = Math.hypot(x2 - x1, z2 - z1),
        n = Math.round(l / 0.34),
        a = Math.atan2(x2 - x1, z2 - z1);
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          x = x1 + (x2 - x1) * t,
          z = z1 + (z2 - z1) * t,
          H = rr(0.72, 0.84);
        fk.add('pale', box(0.05, H, 0.2, 1.3), x, H / 2, z, 0, a, rr(-0.03, 0.03)).add(
          'pale',
          new THREE.ConeGeometry(0.142, 0.13, 4).rotateY(Math.PI / 4).scale(0.25, 1, 1),
          x,
          H + 0.06,
          z,
          0,
          a,
        );
      }
      for (const y of [0.25, 0.58])
        fk.add(
          'plank',
          box(0.05, 0.09, l),
          (x1 + x2) / 2 - Math.cos(a) * 0.05,
          y,
          (z1 + z2) / 2 + Math.sin(a) * 0.05,
          0,
          a,
        );
      for (const [x, z] of [
        [x1, z1],
        [x2, z2],
      ])
        fk.add('dark', box(0.15, 1, 0.15), x, 0.5, z).add('dark', ball(0.1, 8), x, 1.05, z);
    };
  run(-7.9, 2, -7.9, -5.2);
  run(-14.6, 2, -7.9, 2);
  run(-14.6, -5.2, -7.9, -5.2);
  near.add(place(scene, fk));
}

export function buildHens(scene) {
  const ink = plain('#1a120f', { roughness: 0.15 });
  const ham = plain('#d8372f', { roughness: 0.5 }),
    leg = plain('#e39a35');
  const hens = Array.from({ length: 6 }, (_, i) => {
    const g = new THREE.Group(),
      b = plain(['#fff1d8', '#c8763a', '#fff1d8', '#7d4a30', '#ffdf8a', '#ffdf8a'][i], { roughness: 0.8 }),
      w = plain(['#e8d5b4', '#8f4d26', '#e3cfae', '#51301f', '#f5cf70', '#f5cf70'][i], { roughness: 0.8 }),
      chick = i > 3;
    const m = (p, a, q, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => {
      const o = new THREE.Mesh(a, q);
      o.position.set(x, y, z);
      o.scale.set(sx, sy, sz);
      o.rotation.set(rx, 0, rz);
      o.castShadow = true;
      p.add(o);
      return o;
    };
    scene.add(g);
    const B = ball(1, 20);
    m(g, B, b, 0, 0.56, 0, 0.3, 0.3, 0.38);
    m(g, B, b, 0, 0.66, 0.2, 0.22, 0.25, 0.2, -0.3);
    if (!chick)
      for (let j = -2; j <= 2; j++)
        m(
          g,
          B,
          w,
          j * 0.045,
          0.82 - Math.abs(j) * 0.03,
          -0.42,
          0.045,
          0.22,
          0.1,
          -0.65 + Math.abs(j) * 0.08,
          j * -0.16,
        );
    else m(g, B, w, 0, 0.66, -0.36, 0.1, 0.09, 0.1);
    for (const s of [-1, 1]) {
      m(g, B, w, s * 0.28, 0.58, -0.03, 0.06, 0.19, 0.27, 0.15, s * 0.12);
      m(g, cyl(0.018, 0.018, 0.3, 6), leg, s * 0.1, 0.17, 0);
      for (const a of [-0.45, 0, 0.45]) {
        const t = m(
          g,
          cyl(0.012, 0.012, 0.14, 5),
          leg,
          s * 0.1 + Math.sin(a) * 0.06,
          0.025,
          0.06,
          1,
          1,
          1,
          Math.PI / 2,
        );
        t.rotation.z = -a;
      }
    }
    const n = new THREE.Group();
    n.position.set(0, 0.8, 0.28);
    g.add(n);
    m(n, B, b, 0, 0.05, 0, 0.13, 0.2, 0.13);
    m(n, B, b, 0, 0.24, 0.04, 0.15, 0.15, 0.15);
    m(n, new THREE.ConeGeometry(0.05, 0.14, 8), leg, 0, 0.22, 0.23, 1, 1, 1, Math.PI / 2);
    if (!chick) {
      for (const z of [-0.05, 0.03, 0.1])
        m(n, B, ham, 0, 0.39 - Math.abs(z - 0.03) * 0.3, z, 0.022, 0.06, 0.045);
      m(n, B, ham, 0, 0.12, 0.18, 0.025, 0.055, 0.03);
    }
    for (const s of [-1, 1]) {
      m(n, B, ink, s * 0.118, 0.27, 0.11, 0.02, 0.024, 0.02);
    }
    g.scale.setScalar(chick ? 0.5 : 0.95);
    g.position.set(rr(-10.2, -8.6), 0.05, rr(-4, 1.2));
    return { g, n, to: g.position.clone(), w: rnd() * 3, p: rnd() * 6 };
  });

  return hens;
}
