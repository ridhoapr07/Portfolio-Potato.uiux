// Pohon, kelapa, pisang, dan semak.
import { THREE, rnd, rr, any, cyl, ball, Kit, instGrid, placeFar, farMaterial, withSeed } from '../kit.js';
import { height, yard } from './layout.js';

const TREE_CELL = 60,
  DETAIL_DISTANCE = 40;

export function buildPlants(scene, layout, lamps, foliage) {
  const { roadD, wetD, field, inYard, homes } = layout;
  const { leafM, coreM, crown, core, frond } = foliage;
  const SH = [
    [
      [0, 3.3, 0, 1.35],
      [0.8, 2.7, 0.3, 0.95],
      [-0.7, 2.8, 0.5, 0.95],
      [0.1, 2.8, -0.8, 0.95],
    ],
    [
      [0, 3, 0, 1.15],
      [0.1, 4.1, 0.1, 0.9],
      [0.4, 2.3, -0.3, 0.9],
    ],
    [
      [0, 2.6, 0, 1.25],
      [1, 2.9, -0.5, 0.9],
      [-1, 2.5, -0.3, 1],
    ],
  ];
  const spots = [];
  const free = (x, z, m) =>
    roadD(x, z) > 3.4 + m &&
    wetD(x, z) > 6.4 &&
    !field(x, z, 0.5) &&
    !inYard(x, z, 1.5) &&
    !(Math.abs(x) < 7 && z > 10 && z < 34) &&
    !homes.some((h) => Math.hypot(h.x - x, h.z - z) < 5.4) &&
    !lamps.some((h) => Math.hypot(h.x - x, h.z - z) < 1.7);
  for (let i = 0; i < 60000 && spots.length < 4300; i++) {
    const x = rr(-176, 176),
      z = rr(-176, 150),
      r = Math.hypot(x, z),
      c = Math.sin(x * 0.09 + 1) * Math.cos(z * 0.08) + Math.sin(x * 0.031 - z * 0.05);
    if (r < 112 && c < -0.5 && rnd() < 0.5) continue;
    if (free(x, z, rr(0, 1.5)))
      spots.push({
        x,
        z,
        r: rnd() * 6,
        s: rr(0.75, 1.5) * (r > 112 ? 1.4 : 1),
        c: any(['#5d8a47', '#4c7a42', '#739448', '#3f6b43', '#86974a', '#54804f']),
      });
  }
  // barisan pohon di belakang halaman
  for (let i = 0; i < 24; i++)
    spots.push({
      x: -20 + i * 1.75,
      z: yard.z0 - 2.6 + rr(-1.4, 0.6),
      r: rnd() * 6,
      s: rr(1.15, 1.7),
      c: any(['#5d8a47', '#4c7a42', '#739448']),
    });
  const tk = new Kit();
  tk.add('trunk', new THREE.CylinderGeometry(0.13, 0.24, 2.3, 6, 1, true), 0, 1.1, 0).add(
    'trunk',
    new THREE.CylinderGeometry(0.06, 0.1, 1.3, 4, 1, true),
    0.35,
    2.1,
    0.1,
    0,
    0,
    -0.7,
  );
  const yOf = (t) => height(t.x, t.z) - 0.05;
  const trunks = tk.build().flatMap((part) =>
    instGrid(
      scene,
      part.geo,
      farMaterial(part.mat),
      spots.map((t) => ({ p: [t.x, yOf(t), t.z], r: t.r, s: t.s })),
      TREE_CELL,
    ),
  );
  const farLeaf = farMaterial(leafM),
    farCore = farMaterial(coreM),
    crowns = [];
  SH.forEach((sh, v) => {
    const l = spots.filter((_, i) => i % 3 === v);
    // Dari jauh, tajuk memakai lebih sedikit daun yang lebih besar
    const detailed = crown(52, sh, 1.25),
      simple = withSeed(7 + v, () => crown(16, sh, 2.1));
    for (const mesh of instGrid(
      scene,
      detailed,
      farLeaf,
      l.map((t) => ({ p: [t.x, yOf(t), t.z], r: t.r, s: t.s, c: t.c })),
      TREE_CELL,
    )) {
      mesh.computeBoundingSphere();
      crowns.push({ mesh, detailed, simple, bounds: mesh.boundingSphere });
    }
    instGrid(
      scene,
      core(sh),
      farCore,
      l.map((t) => ({ p: [t.x, yOf(t), t.z], r: t.r, s: t.s, c: new THREE.Color(t.c).multiplyScalar(0.62) })),
      TREE_CELL,
    );
  });
  // kelapa & pisang
  const pk = new Kit();
  for (let i = 0; i < 8; i++)
    pk.add(
      'trunk',
      cyl(0.13 + (7 - i) * 0.012, 0.15 + (7 - i) * 0.012, 0.92, 7),
      (i / 7) ** 2 * 0.9,
      0.4 + i * 0.86,
      0,
      0,
      0,
      -i * 0.035,
    );
  for (let i = 0; i < 22; i++)
    pk.add(
      'palm',
      frond(rr(2.6, 3.3), 0.16, 0.42, 5),
      0.95 + rr(-0.04, 0.04),
      6.75,
      0,
      0,
      (i / 11) * 6.28 + rr(-0.12, 0.12),
      rr(-0.15, 0.42) + (i > 10 ? 0.35 : 0),
    );
  for (let i = 0; i < 5; i++)
    pk.add('clay', ball(0.19, 5), 0.95 + Math.cos(i * 1.26) * 0.27, 6.5, Math.sin(i * 1.26) * 0.27);
  const palms = [];
  for (let i = 0; i < 6000 && palms.length < 170; i++) {
    const x = rr(-125, 125),
      z = rr(-122, 118),
      d = Math.min(...homes.map((h) => Math.hypot(h.x - x, h.z - z)));
    if (d > 5.5 && (d < 11 || field(x, z, 5)) && free(x, z, 0))
      palms.push({ p: [x, 0, z], r: rnd() * 6, s: rr(0.85, 1.25) });
  }
  placeFar(scene, pk, palms);
  const bk = new Kit();
  for (let i = 0; i < 9; i++)
    bk.add(
      'leaf',
      frond(rr(1.5, 2.1), 0.33, 0.5, 7),
      0,
      1.35 + (i % 3) * 0.12,
      0,
      0,
      i * 0.72,
      0.85 - (i % 3) * 0.2,
    );
  bk.add('palm', cyl(0.12, 0.17, 1.5, 7), 0, 0.7, 0);
  const bananas = [];
  for (const h of homes)
    for (let i = 0; i < 3; i++) {
      const a = rr(0, 6.3),
        x = h.x + Math.cos(a) * rr(5, 6.6),
        z = h.z + Math.sin(a) * rr(5, 6.6);
      if (roadD(x, z) > 3 && !inYard(x, z, 1)) bananas.push({ p: [x, 0, z], r: rnd() * 6, s: rr(0.8, 1.3) });
    }
  placeFar(scene, bk, bananas);
  // semak, tumpukan jerami, sumur, gubuk sawah
  const bush = crown(20, [[0, 0.35, 0, 0.55]], 0.62),
    shrubs = [];
  for (let i = 0; i < 15000 && shrubs.length < 1500; i++) {
    const x = rr(-130, 130),
      z = rr(-130, 125),
      d = roadD(x, z);
    if (
      d < 2.9 ||
      wetD(x, z) < 5.6 ||
      field(x, z) ||
      inYard(x, z, 0.6) ||
      (d > 7 && rnd() < 0.6) ||
      homes.some((h) => Math.hypot(h.x - x, h.z - z) < 4.4)
    )
      continue;
    shrubs.push({
      p: [x, 0, z],
      r: rnd() * 6,
      s: rr(0.6, 1.7),
      c: any(['#5d8a47', '#4c7a42', '#7f9a4a', '#6f7f3d']),
    });
  }
  // jalan masuk ke halaman tetap bersih, tidak ada semak di depan maskot
  const onPath = ({ p: [x, , z] }) => Math.abs(x) < 2.4 && z > 12 && z < 34;
  instGrid(
    scene,
    bush,
    farLeaf,
    shrubs.filter((q) => !onPath(q)),
    TREE_CELL,
  );
  // Tajuk lengkap hanya untuk petak pohon yang dekat dengan kamera
  function updateTrees(camera) {
    for (const { mesh, detailed, simple, bounds } of crowns)
      mesh.geometry = bounds.distanceToPoint(camera.position) < DETAIL_DISTANCE ? detailed : simple;
  }
  return { trunks, updateTrees };
}
