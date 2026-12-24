// Permukaan desa: tanah lukis (sawah, jalan, halaman), sungai, dan jembatan.
import { THREE, rnd, rr, any, paint, LM, addLight, lit, box, Kit, placeFar, DRAW_ORDER } from '../kit.js';
import { FIELDS, height } from './layout.js';

export function buildTerrain(scene, layout) {
  const { roads: rc, roadPoints: rs, river, riverPoints: rv, wetD, homes } = layout;
  const S = 4096,
    k = S / LM,
    px = (v) => (v + LM / 2) * k;
  const blob = (g, x, z, r, c, n) => {
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.3,
        d = Math.sqrt(rnd()) * r;
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(
        px(x + Math.cos(a) * d),
        px(z + Math.sin(a) * d),
        rr(0.12, 0.42) * k,
        rr(0.1, 0.34) * k,
        rnd() * 3,
        0,
        7,
      );
      g.fill();
    }
  };
  const map = paint(S, S, (g) => {
    g.fillStyle = '#4b6b3a';
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = any(['#5a7a4230', '#3b592f38', '#6d834628', '#2f4c2a38', '#77703f22']);
      g.beginPath();
      g.ellipse(rnd() * S, rnd() * S, rr(8, 80), rr(8, 50), rnd() * 3, 0, 7);
      g.fill();
    }
    // sawah berteras
    for (const [x, z, w, d, r] of FIELDS) {
      g.save();
      g.translate(px(x), px(z));
      g.rotate(-r);
      g.beginPath();
      for (let a = 0; a <= 6.3; a += 0.1) {
        const q = 1 + 0.09 * Math.sin(a * 3 + x) + 0.05 * Math.sin(a * 5 + z);
        g.lineTo(Math.cos(a) * w * q * k, Math.sin(a) * d * q * k);
      }
      g.closePath();
      g.fillStyle = '#6d6a3a';
      g.fill();
      g.clip();
      let y = -d * 1.2;
      while (y < d * 1.2) {
        const h = rr(3, 5.2);
        let X = -w * 1.2;
        while (X < w * 1.2) {
          const L = rr(8, 19),
            t = rnd(),
            wave = (u) => Math.sin(u * 0.13 + x) * 2.6;
          g.fillStyle =
            t < 0.3
              ? any(['#33443f', '#3a4c4a'])
              : t < 0.74
                ? any(['#6f9a3f', '#7fa548', '#5f8c3c'])
                : any(['#a59a48', '#8a7a3e']);
          g.beginPath();
          for (let u = 0; u <= 8; u++)
            g.lineTo((X + 0.3 + (u / 8) * (L - 0.6)) * k, (y + wave(X + (u / 8) * L) + 0.3) * k);
          for (let u = 8; u >= 0; u--)
            g.lineTo((X + 0.3 + (u / 8) * (L - 0.6)) * k, (y + h - 0.3 + wave(X + (u / 8) * L)) * k);
          g.fill();
          for (let q = 0.8; q < h - 0.5; q += 0.62) {
            g.strokeStyle = t < 0.3 ? '#7ea05688' : '#40622d77';
            g.lineWidth = 2.2;
            g.setLineDash([3, 4]);
            g.beginPath();
            for (let u = 0; u <= 8; u++)
              g.lineTo((X + 0.7 + (u / 8) * (L - 1.4)) * k, (y + q + wave(X + (u / 8) * L)) * k);
            g.stroke();
          }
          g.setLineDash([]);
          X += L;
        }
        y += h;
      }
      g.restore();
    }
    // tepi sungai, halaman tanah rumah, jalan tanah dengan bekas roda
    for (const p of rv) blob(g, p.x, p.z, 7.6, any(['#7a6a48', '#6b6242', '#58603a']), 20);
    for (const h of homes) {
      blob(g, h.x, h.z, 5.6, '#80674477', 150);
      blob(g, h.x + Math.sin(h.r) * 5, h.z + Math.cos(h.r) * 5, 2.4, '#8a704b88', 60);
    }
    for (const [R, cs, n] of [
      [2.7, ['#6f5a3b99', '#66603a99', '#7a634099'], 26],
      [1.9, ['#92764f', '#8a6f48', '#9a7e55'], 30],
    ])
      for (const l of rs) for (const p of l) blob(g, p.x, p.z, R, any(cs), n);
    for (const c of rc)
      for (const s of [-0.75, 0.75]) {
        g.strokeStyle = '#6d543599';
        g.lineWidth = 0.42 * k;
        g.lineCap = 'round';
        g.beginPath();
        const n = Math.ceil(c.getLength());
        for (let i = 0; i <= n; i++) {
          const p = c.getPointAt(i / n),
            t = c.getTangentAt(i / n);
          g.lineTo(px(p.x - t.z * s), px(p.z + t.x * s));
        }
        g.stroke();
      }
  });
  const gg = new THREE.PlaneGeometry(LM, LM, 150, 150);
  gg.rotateX(-Math.PI / 2);
  {
    const p = gg.attributes.position;
    for (let i = 0; i < p.count; i++)
      p.setY(i, height(p.getX(i), p.getZ(i)) - (wetD(p.getX(i), p.getZ(i)) < 3 ? 0.4 : 0));
    gg.computeVertexNormals();
  }
  const ground = new THREE.Mesh(
    gg,
    lit(new THREE.MeshLambertMaterial({ map }), { ground: 1, top: 3, far: 1 }),
  );
  ground.renderOrder = DRAW_ORDER.ground;
  scene.add(ground);
  {
    const pos = [],
      idx = [];
    rv.forEach((p, i) => {
      const t = river.getTangentAt(i / 180),
        w = 4.6 + Math.sin(i * 0.3) * 0.7;
      pos.push(
        p.x - t.z * w,
        0.06 + height(p.x, p.z) + 0.3,
        p.z + t.x * w,
        p.x + t.z * w,
        0.06 + height(p.x, p.z) + 0.3,
        p.z - t.x * w,
      );
      if (i) {
        const a = i * 2;
        idx.push(a - 2, a, a - 1, a - 1, a, a + 1);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute(
      'uv',
      new THREE.Float32BufferAttribute(
        pos.filter((_, i) => i % 3 < 2),
        2,
      ),
    );
    g.setIndex(idx);
    g.computeVertexNormals();
    scene.add(
      new THREE.Mesh(
        g,
        lit(new THREE.MeshStandardMaterial({ color: '#14283a', roughness: 0.18, side: THREE.DoubleSide }), {
          water: 1,
        }),
      ),
    );
  }
  // jembatan
  for (const [x, z, r] of [
    [96.5, 24.6, 0.05],
    [97, 82, 0.1],
  ]) {
    const b = new Kit();
    for (let i = -9; i <= 9; i++)
      b.add('plank', box(0.62, 0.16, 4), i * 0.68, 0.75 + (1 - (i / 9) ** 2) * 0.9, 0, 0, 0, -i * 0.025);
    for (const s of [-1, 1]) {
      for (let i = -3; i <= 3; i++)
        b.add('dark', box(0.2, 1.3, 0.2), i * 2, 1.3 + (1 - (i / 3) ** 2) * 0.9, s * 1.9);
      for (let i = -9; i < 9; i++)
        b.add(
          'dark',
          box(0.75, 0.12, 0.12),
          (i + 0.5) * 0.68,
          1.9 + (1 - ((i + 0.5) / 9) ** 2) * 0.9,
          s * 1.9,
          0,
          0,
          -i * 0.025,
        );
    }
    placeFar(scene, b, [{ p: [x, 0, z], r }]);
    for (const s of [-1, 1]) addLight(x + s * 7, z, 8);
  }
}
