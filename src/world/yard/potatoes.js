// Kentang siap panen (satu kentang = satu proyek) dan daun kentang di bedeng.
import { THREE, rnd, rr, any, paint, lit, plain, M, ball, inst, mergeGeometries } from '../kit.js';
import { GH } from './greenhouse.js';

// Rumpun daun yang dipakai di bedeng, bunga, dan rumah utama
export function createLeafBush(frond) {
  const leafG = frond(0.62, 0.15, 0.55, 5);
  const bushG = mergeGeometries(
    Array.from({ length: 13 }, (_, i) => {
      const g = leafG.clone();
      g.rotateZ(rr(0.35, 1.15));
      g.rotateY((i / 13) * 12.6 + rnd());
      g.translate(0, rr(0, 0.14), 0);
      return g;
    }),
  );
  const foli = plain('#fff', { side: THREE.DoubleSide, roughness: 0.6 }, { wind: 0.04 });
  return { bushG, foli };
}

export function buildPotatoes(scene, near, projects, bushG, foli) {
  const L = GH.l;
  // Dua baris, kiri dan kanan. Bedengnya muat 6 kentang.
  const spots = projects.map((_, i) => ({
    s: i % 2 ? 1 : -1,
    x: i % 2 ? 3.05 : -3.05,
    z: -5.4 - (i >> 1) * 3.6,
  }));
  const rows = [];
  for (const s of [-1, 1])
    for (let z = -1.3; z > -L + 0.9; z -= 0.82)
      for (const x of [2.55, 3.45, 4.25])
        if (!spots.some((q) => q.s === s && Math.abs(q.z - z) < 1.05 && x < 4))
          rows.push({
            p: [s * x + rr(-0.1, 0.1), 0.72, z + rr(-0.1, 0.1)],
            r: rnd() * 6,
            s: rr(0.75, 1.15),
            c: any(['#5fa04a', '#73b256', '#4c8a41']),
          });
  near.add(inst(scene, bushG, foli, rows, true));
  const spudG = new THREE.SphereGeometry(0.62, 56, 40);
  {
    const p = spudG.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      let q = 1 + 0.035 * Math.sin(x * 6) * Math.cos(z * 5 + y * 4);
      for (const [a, b, c] of [
        [0.45, -0.1, 0.38],
        [-0.5, 0.3, 0.1],
        [0.2, -0.4, -0.5],
        [-0.2, -0.3, 0.5],
        [0.55, 0.3, -0.2],
      ])
        q -= 0.05 * Math.exp(-((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2) * 60);
      p.setXYZ(i, x * q * (1 - y * 0.15), y * q * 1.2, z * q);
    }
    spudG.computeVertexNormals();
  }
  const face = (x, y) => {
    const p = spudG.attributes.position;
    let b = 0.5,
      bd = 9;
    for (let i = 0; i < p.count; i++)
      if (p.getZ(i) > 0) {
        const d = Math.hypot(p.getX(i) - x, p.getY(i) + 0.25 - y);
        if (d < bd) {
          bd = d;
          b = p.getZ(i);
        }
      }
    return b;
  };
  const spudT = paint(512, 512, (g) => {
    g.fillStyle = '#dcab60';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = any(['#b8843f33', '#f2cf8d33', '#9a6a2e33']);
      g.beginPath();
      g.ellipse(rnd() * 512, rnd() * 512, rr(1, 9), rr(1, 4), 0, 0, 7);
      g.fill();
    }
    for (let i = 0; i < 60; i++) {
      g.fillStyle = '#7d522699';
      g.beginPath();
      g.ellipse(rnd() * 512, rnd() * 512, rr(1, 4), rr(1, 2.4), 0, 0, 7);
      g.fill();
    }
  });
  const spudM = lit(
      new THREE.MeshStandardMaterial({ map: spudT, bumpMap: spudT, bumpScale: 1.5, roughness: 0.55 }),
      { soft: 1 },
    ),
    ink = plain('#1a120f', { roughness: 0.15 }),
    pink = plain('#e8836a', { roughness: 0.7, transparent: true, opacity: 0.75 }),
    shine = new THREE.MeshBasicMaterial({ color: '#fff' });
  const spuds = spots.map((q, i) => {
    const g = new THREE.Group();
    g.position.set(q.x, 0.8, q.z);
    g.rotation.y = -q.s * 1.05;
    scene.add(g);
    const m = (a, b, x, y, z, sx = 1, sy = 1, sz = 1) => {
      const o = new THREE.Mesh(a, b);
      o.position.set(x, y, z);
      o.scale.set(sx, sy, sz);
      g.add(o);
      return o;
    };
    const b = m(spudG, spudM, 0, 0.25, 0);
    b.castShadow = b.receiveShadow = true;
    b.rotation.y = 0;
    for (const e of [-0.2, 0.2]) {
      m(ball(0.062, 16), ink, e, 0.44, face(e, 0.44) + 0.005, 1, 1.3, 0.6);
      m(ball(0.018, 8), shine, e - 0.015, 0.475, face(e, 0.44) + 0.038);
      m(ball(0.085, 14), pink, e * 1.75, 0.3, face(e * 1.75, 0.3) - 0.004, 1, 0.65, 0.25);
    }
    const mo = m(
      new THREE.TorusGeometry(0.09, 0.012, 8, 20, Math.PI),
      ink,
      0,
      0.275,
      face(0, 0.28) + 0.008,
      1,
      0.14,
      1,
    );
    mo.rotation.x = -0.05;
    const top = new THREE.Mesh(
      bushG,
      plain('#6bb052', { side: THREE.DoubleSide, roughness: 0.6 }, { wind: 0.04 }),
    );
    top.position.y = 0.92;
    top.scale.setScalar(0.8);
    top.castShadow = true;
    g.add(top);
    const r = new THREE.TorusGeometry(0.66, 0.2, 10, 36),
      rp = r.attributes.position;
    for (let j = 0; j < rp.count; j++) rp.setZ(j, rp.getZ(j) * (0.7 + 0.3 * Math.sin(j * 2.7)));
    r.computeVertexNormals();
    const pile = new THREE.Mesh(r, M.soil);
    pile.rotation.x = -Math.PI / 2;
    pile.position.set(q.x, 0.76, q.z);
    pile.receiveShadow = true;
    near.add(pile);
    const hit = m(ball(1.1, 8), new THREE.MeshBasicMaterial({ visible: false }), 0, 0.5, 0);
    hit.userData.i = i;
    return { g, hit, up: 0, hov: 0 };
  });

  return { spots, spuds };
}
