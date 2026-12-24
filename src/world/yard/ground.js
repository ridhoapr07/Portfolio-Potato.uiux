// Tanah halaman dengan jalan setapak batu.
import { THREE, rnd, rr, any, paint, lit } from '../kit.js';
import { yard } from '../village/layout.js';

export function buildGround(scene) {
  const X = yard.x;
  {
    const k = 48,
      w = X * 2,
      d = yard.z1 - yard.z0 + 4,
      px = (v) => (v + X) * k,
      pz = (v) => (v - yard.z0) * k;
    const t = paint(w * k, d * k, (g) => {
      g.fillStyle = '#4d713a';
      g.beginPath();
      g.roundRect(8, 8, w * k - 16, d * k - 16, 70);
      g.fill();
      g.save();
      g.clip();
      for (let i = 0; i < 9000; i++) {
        g.fillStyle = any(['#5f864555', '#3d5f3055', '#71944b44', '#33522c55']);
        g.beginPath();
        g.ellipse(rnd() * w * k, rnd() * d * k, rr(2, 18), rr(2, 9), rnd() * 3, 0, 7);
        g.fill();
      }
      const dirt = (x, z, a, b) => {
        for (let i = 0; i < a * b * 26; i++) {
          g.fillStyle = any(['#8d7049', '#7c6140', '#9b7d54', '#6d5538']);
          g.beginPath();
          g.ellipse(
            px(x + rr(-a, a) * 0.52),
            pz(z + rr(-b, b) * 0.52),
            rr(4, 22),
            rr(3, 12),
            rnd() * 3,
            0,
            7,
          );
          g.fill();
        }
      };
      dirt(0, 9, 3.6, 19);
      dirt(6.2, 5.2, 10, 1.6);
      dirt(-11, -1.6, 7.4, 7.6);
      const stones = (n, x0, x1, z0, z1) => {
        const l = [];
        for (let i = 0; i < n * 30 && l.length < n; i++) {
          const x = rr(x0, x1),
            z = rr(z0, z1),
            r = rr(0.2, 0.42);
          if (l.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2] + r + 0.04)) continue;
          l.push([x, z, r]);
          const c = rr(120, 170) | 0;
          g.fillStyle = '#2c231888';
          g.beginPath();
          g.ellipse(px(x) + 3, pz(z) + 4, r * k * 1.05, r * k * 0.9, 0, 0, 7);
          g.fill();
          g.fillStyle = `rgb(${c},${(c * 0.94) | 0},${(c * 0.84) | 0})`;
          g.beginPath();
          const s = rnd() * 6;
          for (let a = 0; a < 6.28; a += 0.5)
            g.lineTo(
              px(x) + Math.cos(a) * r * k * (1 + 0.12 * Math.sin(a * 3 + s)),
              pz(z) + Math.sin(a) * r * k * (0.9 + 0.1 * Math.cos(a * 2 + s)),
            );
          g.fill();
          g.fillStyle = '#ffffff1c';
          g.beginPath();
          g.ellipse(px(x) - 3, pz(z) - 4, r * k * 0.6, r * k * 0.4, 0, 0, 7);
          g.fill();
        }
      };
      stones(150, -1.5, 1.5, 0.5, 17.6);
      stones(26, 1.8, 10.8, 4.7, 5.7);
      g.restore();
    });
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      lit(new THREE.MeshStandardMaterial({ map: t, roughness: 1, transparent: true }), { ground: 1 }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, 0.04, (yard.z0 + yard.z1 + 4) / 2);
    m.receiveShadow = true;
    scene.add(m);
  }
}
