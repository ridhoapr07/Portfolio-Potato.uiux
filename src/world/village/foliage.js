// Bahan dasar tanaman: material daun, tajuk pohon, dan pelepah.
import { THREE, V, rnd, rr, paint, lit, plain, mergeGeometries } from '../kit.js';

export function createFoliage() {
  const leafT = paint(256, 256, (g) => {
    for (let i = 0; i < 70; i++) {
      const a = rnd() * 6.3,
        d = Math.sqrt(rnd()) * 96,
        x = 128 + Math.cos(a) * d,
        y = 128 + Math.sin(a) * d,
        v = (120 + rnd() * 120) | 0;
      g.save();
      g.translate(x, y);
      g.rotate(rnd() * 6.3);
      g.fillStyle = `rgb(${(v * 0.82) | 0},${v},${(v * 0.6) | 0})`;
      g.beginPath();
      g.moveTo(0, -23);
      g.quadraticCurveTo(13, -5, 0, 23);
      g.quadraticCurveTo(-13, -5, 0, -23);
      g.fill();
      g.strokeStyle = '#0003';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(0, -20);
      g.lineTo(0, 20);
      g.stroke();
      g.restore();
    }
  });
  leafT.generateMipmaps = false;
  leafT.minFilter = THREE.LinearFilter;
  const leafM = lit(new THREE.MeshLambertMaterial({ map: leafT, alphaTest: 0.32, side: THREE.DoubleSide }), {
      wind: 0.012,
      top: 3,
      leafy: 1,
    }),
    coreM = plain('#fff', { roughness: 1 }, { top: 3, leafy: 1 });
  const crown = (n, blobs, size) => {
    const l = [];
    for (let i = 0; i < n; i++) {
      const b = blobs[i % blobs.length],
        d = V(rr(-1, 1), rr(-0.75, 1), rr(-1, 1)).normalize(),
        c = V(b[0], b[1], b[2]).addScaledVector(d, b[3] * rr(0.72, 1.02)),
        g = new THREE.PlaneGeometry(size, size);
      g.applyMatrix4(
        new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6)),
      );
      g.translate(c.x, c.y, c.z);
      const q = g.attributes.normal;
      for (let j = 0; j < 4; j++) q.setXYZ(j, d.x, d.y * 0.8 + 0.35, d.z);
      l.push(g);
    }
    return mergeGeometries(l);
  };
  const core = (blobs) =>
    mergeGeometries(
      blobs.map((b) => {
        const g = new THREE.IcosahedronGeometry(b[3] * 0.72, 0);
        g.translate(b[0], b[1], b[2]);
        return g;
      }),
    );
  const frond = (L, w, droop, n = 9) => {
    const pos = [],
      idx = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = L * t * (1 - t * 0.12),
        y = Math.sin(t * 2.1) * L * 0.22 - t * t * L * droop,
        q = w * Math.sin(Math.min(1, t * 1.25 + 0.12) * Math.PI * 0.92) + 0.02;
      pos.push(x, y - q * 0.35, -q, x, y, 0, x, y - q * 0.35, q);
      if (i) {
        const a = i * 3;
        for (const j of [0, 1]) idx.push(a - 3 + j, a + j, a - 2 + j, a - 2 + j, a + j, a + 1 + j);
      }
    }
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
    return g;
  };
  return { leafM, coreM, crown, core, frond };
}
