// Greenhouse: rangka, kaca, papan nama, pintu, dan bedeng di dalamnya.
import { THREE, rnd, rr, any, paint, addLight, lit, M, box, cyl, ball, tri, Kit, place } from '../kit.js';

export const GH = { w: 10, l: 15.5, h: 3.7, r: 2.6 };

export function buildGreenhouse(scene, near, signText) {
  const { w: W, l: L, h: H, r: R } = GH;
  const glass = new THREE.MeshStandardMaterial({
    color: '#ffe1a8',
    emissive: '#ff9d3c',
    emissiveIntensity: 0.1,
    transparent: true,
    opacity: 0.11,
    roughness: 0.06,
    metalness: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false,
    envMapIntensity: 2.2,
  });
  const pane = (g, x, y, z, rz = 0, p = near) => {
    const m = new THREE.Mesh(g, glass);
    m.position.set(x, y, z);
    m.rotation.z = rz;
    p.add(m);
    return m;
  };
  const S = Math.hypot(W / 2, R),
    A = Math.atan2(R, W / 2),
    k = new Kit(),
    f = new Kit(),
    bay = 7;
  for (const s of [-1, 1]) {
    pane(box(0.03, H - 0.7, L), (s * W) / 2, (H + 0.7) / 2, -L / 2);
    pane(box(S, 0.03, L), (s * W) / 4, H + R / 2, -L / 2, -s * A);
    k.add('stone', box(0.34, 0.7, L + 0.3), (s * W) / 2, 0.35, -L / 2)
      .add('frame', box(0.2, 0.16, L + 0.2), (s * W) / 2, H, -L / 2)
      .add('frame', box(0.24, 0.1, L + 0.2), (s * W) / 2, 0.74, -L / 2)
      .add('iron', box(0.14, 0.1, L + 0.4), s * (W / 2 + 0.18), H - 0.06, -L / 2);
    for (let i = 1; i <= bay; i++) {
      const z = (-i / bay) * L;
      k.add('frame', box(0.13, H, 0.13), (s * W) / 2, H / 2, z).add(
        'frame',
        box(S, 0.12, 0.1),
        (s * W) / 4,
        H + R / 2,
        z,
        0,
        0,
        -s * A,
      );
      if (i < bay + 1)
        k.add('frame', box(0.05, H - 0.8, 0.05), (s * W) / 2, H / 2 + 0.4, z + L / bay / 2).add(
          'frame',
          box(S, 0.05, 0.05),
          (s * W) / 4,
          H + R / 2 + 0.02,
          z + L / bay / 2,
          0,
          0,
          -s * A,
        );
    }
    for (const u of [0.25, 0.5, 0.75])
      k.add('frame', box(0.06, 0.06, L), ((s * W) / 2) * (1 - u), H + R * u + 0.02, -L / 2);
    k.add('frame', box(0.05, 0.05, L), (s * W) / 2, 2.2, -L / 2);
    f.add('frame', box(S + 0.1, 0.16, 0.16), (s * W) / 4, H + R / 2, 0, 0, 0, -s * A);
  }
  k.add('frame', box(0.2, 0.24, L + 0.5), 0, H + R + 0.04, -L / 2);
  for (let i = 0; i < 16; i++) k.add('iron', ball(0.06, 6), 0, H + R + 0.22, (-i * L) / 15);
  for (const x of [-3.3, -1.65, 0, 1.65, 3.3]) {
    const h = H + R * (1 - Math.abs(x) / (W / 2));
    k.add('frame', box(0.08, h, 0.1), x, h / 2, -L);
    if (x) f.add('frame', box(0.07, h - H, 0.1), x, (h + H) / 2, 0);
  }
  k.add('stone', box(W, 0.7, 0.3), 0, 0.35, -L).add('frame', box(W, 0.14, 0.14), 0, H, -L);
  f.add('frame', box(W, 0.18, 0.18), 0, H, 0);
  pane(tri(W, R, 0.02), 0, H, -L);
  pane(box(W, H, 0.02), 0, H / 2, -L);
  const front = new THREE.Group();
  scene.add(front);
  pane(tri(W, R, 0.02), 0, H, 0, 0, front);
  for (const s of [-1, 1]) {
    pane(box(W / 2 - 1.5, H - 0.7, 0.02), s * (W / 4 + 0.75), (H + 0.7) / 2, 0, 0, front);
    f.add('stone', box(W / 2 - 1.6, 0.7, 0.34), s * (W / 4 + 0.8), 0.35, 0)
      .add('frame', box(0.16, H, 0.18), (s * W) / 2, H / 2, 0)
      .add('plank', box(0.24, 3.4, 0.28), s * 1.55, 1.7, 0);
    for (const x of [2.65, 3.8]) f.add('frame', box(0.06, H - 0.7, 0.08), s * x, (H + 0.7) / 2, 0);
    f.add('frame', box(W / 2 - 1.6, 0.06, 0.08), s * (W / 4 + 0.8), 2.2, 0);
    f.add('iron', box(0.05, 0.05, 0.4), s * 1.55, 2.95, 0.25)
      .add('iron', cyl(0.05, 0.17, 0.14, 8), s * 1.55, 2.84, 0.42)
      .add('bulb', ball(0.12, 12), s * 1.55, 2.68, 0.42)
      .add('iron', cyl(0.13, 0.13, 0.04, 8), s * 1.55, 2.53, 0.42);
  }
  f.add('plank', box(3.6, 0.28, 0.34), 0, 3.38, 0);
  front.add(place(scene, f));
  near.add(place(scene, k));
  // papan nama
  {
    const t = paint(1024, 256, (g) => {
      g.fillStyle = '#7a4f2e';
      g.fillRect(0, 0, 1024, 256);
      for (let i = 0; i < 120; i++) {
        g.strokeStyle = any(['#0002', '#fff1', '#0001']);
        g.lineWidth = rr(1, 5);
        const y = rnd() * 256;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(300, y + rr(-12, 12), 700, y + rr(-12, 12), 1024, y);
        g.stroke();
      }
      g.strokeStyle = '#3a2210';
      g.lineWidth = 16;
      g.strokeRect(8, 8, 1008, 240);
      g.fillStyle = '#ffe9c2';
      g.font = '800 132px "Baloo 2", system-ui';
      g.textAlign = 'center';
      g.fillText(signText, 512, 172);
    });
    const m = new THREE.Mesh(box(2.5, 0.62, 0.08), [
      M.dark,
      M.dark,
      M.dark,
      M.dark,
      lit(new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), { top: 5 }),
      M.dark,
    ]);
    const u = m.geometry.attributes.uv;
    [
      [0, 1],
      [1, 1],
      [0, 0],
      [1, 0],
    ].forEach((q, i) => u.setXY(16 + i, ...q));
    m.position.set(0, 4.15, 0.16);
    front.add(m);
    const r = new Kit();
    for (const x of [-1, 1]) r.add('iron', cyl(0.015, 0.015, 0.4, 5), x, 4.65, 0.1);
    front.add(place(scene, r));
  }
  const doors = [-1, 1].map((s) => {
    const d = new THREE.Group();
    d.position.set(s * 1.43, 0, 0.05);
    scene.add(d);
    pane(box(1.2, 2.9, 0.03), -s * 0.71, 1.7, 0, 0, d);
    const q = new Kit();
    for (const y of [0.18, 1.25, 3.12]) q.add('plank', box(1.4, y < 1 ? 0.3 : 0.13, 0.1), -s * 0.71, y, 0);
    for (const x of [0.07, 1.35]) q.add('plank', box(0.13, 3.1, 0.1), -s * x, 1.62, 0);
    q.add('plank', box(0.05, 2.8, 0.06), -s * 0.71, 1.7, 0)
      .add('iron', cyl(0.025, 0.025, 0.34, 6), -s * 1.28, 1.6, 0.1)
      .add('iron', box(0.3, 0.05, 0.12), -s * 0.16, 0.5, 0)
      .add('iron', box(0.3, 0.05, 0.12), -s * 0.16, 2.7, 0);
    d.add(place(scene, q));
    return d;
  });
  // lantai bata, bedeng, perkakas
  const floor = new THREE.Mesh(
    box(4, 0.08, L - 0.1, 1.5),
    lit(
      new THREE.MeshStandardMaterial({
        map: M.stone.map,
        bumpMap: M.stone.map,
        bumpScale: 1.5,
        color: '#e0b48f',
        roughness: 0.9,
      }),
      {},
    ),
  );
  floor.position.set(0, 0.05, -L / 2);
  floor.receiveShadow = true;
  near.add(floor);
  const bed = new Kit();
  for (const s of [-1, 1]) {
    const c = s * 3.35;
    for (const x of [-1.33, 1.33])
      for (let i = 0; i < 3; i++)
        bed.add('plank', box(0.1, 0.22, L - 1.4, 1.4).rotateX(0), c + x, 0.16 + i * 0.235, -L / 2 - 0.2);
    for (const z of [-0.5, -L + 0.3])
      for (let i = 0; i < 3; i++) bed.add('plank', box(2.75, 0.22, 0.1), c, 0.16 + i * 0.235, z);
    for (let i = 0; i <= 4; i++)
      for (const x of [-1.42, 1.42])
        bed.add('dark', box(0.12, 0.86, 0.14), c + x, 0.42, -0.6 - (i * (L - 1.6)) / 4);
    const g = new THREE.PlaneGeometry(2.6, L - 1.5, 26, 120);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, 0.06 * Math.sin(p.getZ(i) * 5.7) + 0.05 * rnd());
    const u = g.attributes.uv;
    for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 1.6, u.getY(i) * 8);
    g.computeVertexNormals();
    bed.add('soil', g, c, 0.72, -L / 2 - 0.2);
  }
  // kaleng siram, peti, karung, pot gantung
  bed
    .add('iron', cyl(0.24, 0.27, 0.46, 16), 1.55, 0.32, -1.3)
    .add('iron', cyl(0.03, 0.05, 0.55, 8), 1.2, 0.42, -1.3, 0, 0, 0.9)
    .add('iron', new THREE.TorusGeometry(0.2, 0.025, 6, 16), 1.62, 0.58, -1.3);
  for (let i = 0; i < 4; i++)
    bed
      .add('pale', box(0.85, 0.13, 0.06), -1.55, 0.17 + i * 0.15, -14.4)
      .add('pale', box(0.85, 0.13, 0.06), -1.55, 0.17 + i * 0.15, -13.8)
      .add('pale', box(0.06, 0.13, 0.6), -1.96, 0.17 + i * 0.15, -14.1)
      .add('pale', box(0.06, 0.13, 0.6), -1.14, 0.17 + i * 0.15, -14.1);
  for (const s of [-1, 1])
    for (const z of [-3.4, -7.8, -12.2]) {
      bed.add('clay', cyl(0.27, 0.17, 0.32, 14), s * 1.75, 3.5, z);
      for (let i = 0; i < 14; i++)
        bed.add(
          'leaf',
          new THREE.ConeGeometry(0.045, rr(0.4, 0.8), 4),
          s * 1.75 + Math.cos(i * 0.45) * 0.24,
          3.45 - rr(0, 0.15),
          z + Math.sin(i * 0.45) * 0.24,
          Math.sin(i * 0.45) * 2.2,
          0,
          -Math.cos(i * 0.45) * 2.2,
        );
      for (let i = 0; i < 3; i++)
        bed.add(
          'iron',
          cyl(0.008, 0.008, 1.1, 4),
          s * 1.75 + Math.cos(i * 2.1) * 0.12,
          4.15,
          z + Math.sin(i * 2.1) * 0.12,
          -Math.sin(i * 2.1) * 0.2,
          0,
          Math.cos(i * 2.1) * 0.2,
        );
    }
  // lampu gantung kecil
  for (const s of [-1, 1])
    for (let i = 0; i < 34; i++) {
      const u = (i / 33) * 6,
        y = 4.75 - Math.abs(Math.sin(u * Math.PI)) * 0.42;
      bed
        .add('bulb', ball(0.065, 7), s * 2.6, y - 0.07, -0.3 - (i / 33) * (L - 0.6))
        .add(
          'iron',
          box(0.015, 0.015, 0.5),
          s * 2.6,
          y,
          -0.3 - (i / 33) * (L - 0.6),
          Math.cos(u * Math.PI) * Math.sign(Math.sin(u * Math.PI)) * 0.7,
        );
    }
  near.add(place(scene, bed));

  addLight(0, -L / 2, 15, 0.9, '255,168,84');
  addLight(0, -3, 8, 0.55);
  addLight(0, -12, 8, 0.55);
  addLight(0, 1.6, 7, 0.8);
  return { front, doors };
}
