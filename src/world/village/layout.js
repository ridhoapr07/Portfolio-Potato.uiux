// Denah desa: jalan, sungai, sawah, posisi rumah, dan pembantu untuk mengecek apakah sebuah titik kosong.
import { rnd, rr, LM, curve } from '../kit.js';

export const height = (x, z) => {
  const r = Math.hypot(x, z * 0.95),
    t = Math.max(0, Math.min(1, (r - 118) / 75));
  return t * t * (3 - 2 * t) * (20 + 9 * Math.sin(x * 0.045) + 7 * Math.cos(z * 0.05 + x * 0.02));
};
// Titik-titik jalan [x, z]. Pusat desa ada di 0,0 (greenhouse).
const ROADS = [
  [
    [10, 165],
    [-6, 118],
    [8, 82],
    [-5, 50],
    [0, 19],
  ],
  [
    [-165, 44],
    [-112, 24],
    [-72, 37],
    [-36, 23],
    [0, 19],
    [30, 25],
    [60, 11],
    [98, 25],
    [165, 6],
  ],
  [
    [-36, 23],
    [-44, -8],
    [-31, -38],
    [-49, -72],
    [-38, -120],
    [-52, -175],
  ],
  [
    [60, 11],
    [50, -18],
    [64, -48],
    [46, -84],
    [60, -130],
    [52, -175],
  ],
  [
    [-31, -38],
    [-10, -45],
    [20, -37],
    [64, -48],
  ],
  [
    [-112, 24],
    [-103, -22],
    [-120, -62],
    [-106, -110],
  ],
  [
    [8, 82],
    [44, 71],
    [82, 86],
    [165, 72],
  ],
  [
    [-6, 118],
    [-46, 88],
    [-90, 97],
    [-165, 80],
  ],
  [
    [-49, -72],
    [-10, -86],
    [46, -84],
  ],
];
const RIVER = [
  [92, -180],
  [110, -120],
  [90, -66],
  [109, -12],
  [94, 44],
  [112, 104],
  [98, 180],
];
// Sawah: [x, z, setengah lebar, setengah panjang, putaran]
export const FIELDS = [
  [-79, 1, 24, 17, 0.2],
  [-83, -62, 25, 30, -0.3],
  [3, -65, 21, 13, 0.1],
  [82, 53, 17, 13, 0.4],
  [-36, 60, 25, 17, -0.15],
  [36, 48, 17, 15, 0.3],
  [76, -76, 13, 20, 0],
  [10, -112, 30, 17, 0.1],
  [134, -45, 17, 28, 0.1],
  [-70, 125, 30, 18, 0],
  [50, 112, 30, 16, -0.2],
];
// Batas halaman greenhouse
export const yard = { x: 17, z0: -21, z1: 14 };

export function createLayout() {
  const rc = ROADS.map(curve),
    rs = rc.map((c) => c.getSpacedPoints(Math.ceil(c.getLength() / 1.5))),
    river = curve(RIVER),
    rv = river.getSpacedPoints(180);
  // jarak terdekat ke jalan memakai kisi
  const N = 180,
    near = new Float32Array(N * N).fill(99),
    wet = new Float32Array(N * N).fill(99),
    cell = LM / N;
  const stamp = (arr, p) => {
    const R = 9,
      cx = Math.floor((p.x + LM / 2) / cell),
      cz = Math.floor((p.z + LM / 2) / cell);
    for (let i = -R; i <= R; i++)
      for (let j = -R; j <= R; j++) {
        const X = cx + i,
          Z = cz + j;
        if (X < 0 || Z < 0 || X >= N || Z >= N) continue;
        const d = Math.hypot((X + 0.5) * cell - LM / 2 - p.x, (Z + 0.5) * cell - LM / 2 - p.z);
        if (d < arr[Z * N + X]) arr[Z * N + X] = d;
      }
  };
  rs.flat().forEach((p) => stamp(near, p));
  rv.forEach((p) => stamp(wet, p));
  const at = (arr, x, z) => {
    const X = Math.floor((x + LM / 2) / cell),
      Z = Math.floor((z + LM / 2) / cell);
    return X < 0 || Z < 0 || X >= N || Z >= N ? 99 : arr[Z * N + X];
  };
  const roadD = (x, z) => at(near, x, z),
    wetD = (x, z) => at(wet, x, z);
  const field = (x, z, m = 0) =>
    FIELDS.some(([a, b, w, d, r]) => {
      const X = (x - a) * Math.cos(r) + (z - b) * Math.sin(r),
        Z = -(x - a) * Math.sin(r) + (z - b) * Math.cos(r);
      return Math.hypot(X / (w + m), Z / (d + m)) < 1;
    });
  const inYard = (x, z, m = 0) => Math.abs(x) < yard.x + m && z > yard.z0 - m && z < yard.z1 + m;

  // Rumah: menghadap jalan terdekat, jaraknya tidak teratur
  const homes = [],
    all = rs.flat();
  for (let i = 0; i < 16000 && homes.length < 74; i++) {
    const x = rr(-132, 132),
      z = rr(-128, 118),
      d = roadD(x, z),
      hub = Math.min(
        Math.hypot(x + 36, z - 23),
        Math.hypot(x - 58, z - 4),
        Math.hypot(x + 40, z + 55),
        Math.hypot(x - 50, z + 68),
        Math.hypot(x - 4, z - 88),
        Math.hypot(x + 104, z - 20),
      );
    if (
      d < 5 ||
      d > 15 ||
      wetD(x, z) < 9 ||
      field(x, z, 4) ||
      inYard(x, z, 7) ||
      rnd() > Math.exp(-hub / 26) + 0.05 ||
      homes.some((h) => Math.hypot(h.x - x, h.z - z) < 9.6)
    )
      continue;
    let b = all[0],
      bd = 1e9;
    for (const p of all) {
      const q = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (q < bd) {
        bd = q;
        b = p;
      }
    }
    homes.push({ x, z, r: Math.atan2(b.x - x, b.z - z) + rr(-0.35, 0.35), v: i % 4, y: 0 });
  }

  return { roads: rc, roadPoints: rs, river, riverPoints: rv, roadD, wetD, field, inYard, homes };
}
