// Alat bersama: tekstur lukis, material dengan cahaya lampu yang dilukis, dan penggabung bentuk.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
let seed = 23;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  rr = (a, b) => a + (b - a) * rnd(),
  any = (a) => a[Math.floor(rnd() * a.length)];
// Menjalankan fn dengan deret acak sendiri, supaya susunan desa yang lain tidak ikut berubah
export const withSeed = (value, fn) => {
  const saved = seed;
  seed = value;
  const result = fn();
  seed = saved;
  return result;
};
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const paint = (w, h, fn, o = {}) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (!o.data) t.colorSpace = THREE.SRGBColorSpace;
  if (o.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
};

// Peta cahaya: semua lampu desa dilukis dari atas, lalu dibaca setiap material. Ringan walau lampunya ratusan.
export const LM = 360,
  lights = [],
  U = { uT: { value: 0 }, uL: { value: null }, uPow: { value: 1 } };
export const addLight = (x, z, r, a = 1, c = '255,150,62') => lights.push([x, z, r, a, c]);
export function bakeLights() {
  const S = 2048,
    k = S / LM;
  U.uL.value = paint(
    S,
    S,
    (g) => {
      g.fillStyle = '#000';
      g.fillRect(0, 0, S, S);
      g.globalCompositeOperation = 'lighter';
      for (const [x, z, r, a, c] of lights) {
        const X = (x + LM / 2) * k,
          Z = (z + LM / 2) * k,
          f = g.createRadialGradient(X, Z, 0, X, Z, r * k);
        for (const [p, q] of [
          [0, 1],
          [0.15, 0.78],
          [0.35, 0.4],
          [0.6, 0.13],
          [0.8, 0.035],
          [1, 0],
        ])
          f.addColorStop(p, `rgba(${c},${q * a})`);
        g.fillStyle = f;
        g.fillRect(X - r * k, Z - r * k, 2 * r * k, 2 * r * k);
      }
    },
    { data: 1 },
  );
  U.uL.value.flipY = false;
}
const NO_LAMPS = THREE.ShaderChunk.lights_fragment_begin.replaceAll('NUM_POINT_LIGHTS', '0');
// o.wind: bergoyang; o.soft: kulit lembut maskot; o.ground/o.water: detail prosedural; o.top: seberapa tinggi cahaya naik
// o.far: untuk benda di luar halaman; lampu halaman tidak dihitung karena cahayanya sudah ada di peta cahaya
export function lit(m, o = {}) {
  m.userData.lit = o;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform float uT;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      ${
        o.wind
          ? `vec3 ip = vec3(0.);
        #ifdef USE_INSTANCING
          ip = instanceMatrix[3].xyz;
        #endif
        float sw = max(0., transformed.y) * ${o.wind.toFixed(3)}; transformed.x += sin(uT * 1.5 + ip.x * .35 + ip.z * .2 + transformed.y) * sw; transformed.z += cos(uT * 1.2 + ip.z * .4 + transformed.x) * sw * .6;`
          : ''
      }`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 wq = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          wq = instanceMatrix * wq;
        #endif
        vWP = (modelMatrix * wq).xyz;`,
      );
    if (o.far) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', NO_LAMPS);
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
      varying vec3 vWP; uniform float uT, uPow; uniform sampler2D uL;
      float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }`,
      )
      .replace(
        '#include <normal_fragment_begin>',
        `#include <normal_fragment_begin>
      ${o.leafy ? 'normal = normalize(vNormal); // daun disinari seperti gumpalan, bukan kartu' : ''}`,
      )
      .replace(
        '#include <opaque_fragment>',
        `
      ${o.leafy ? 'outgoingLight += diffuseColor.rgb * vec3(.13, .19, .33) * pow(saturate(inverseTransformDirection(normal, viewMatrix).y), 1.5);' : ''}
      ${o.ground ? 'float gn = vn(vWP.xz * 1.1) * .45 + mix(.5, vn(vWP.xz * 4.3), saturate(1.4 - fwidth(vWP.x) * 6.)) * .35 + mix(.5, vn(vWP.xz * 17.), saturate(1.4 - fwidth(vWP.x) * 24.)) * .3; diffuseColor.rgb *= .5 + gn; outgoingLight *= .5 + gn;' : ''}
      vec3 lamp = texture2D(uL, vWP.xz / ${LM.toFixed(1)} + .5).rgb; lamp *= lamp * .6 + .55;${o.soft ? ' lamp *= .4;' : ''}
      outgoingLight += diffuseColor.rgb * lamp * uPow * exp(-max(0., vWP.y - ${(o.top ?? 2.6).toFixed(2)}) * .55);
      ${
        o.water
          ? `float wv = vn(vWP.xz * vec2(.9, 1.6) + uT * vec2(.25, .4)) * .6 + vn(vWP.xz * vec2(3.1, 4.7) - uT * .5) * .4;
        outgoingLight += vec3(.16, .23, .42) * smoothstep(.6, .95, wv) * .28 + lamp * smoothstep(.45, .8, wv) * .35;`
          : ''
      }
      ${o.soft ? `outgoingLight += diffuseColor.rgb * (vec3(.30, .22, .20) * (lamp.r * 1.3 + .1)) * pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.6) * 2.;` : ''}
      #include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => JSON.stringify(o);
  return m;
}
const std = (o, k) => lit(new THREE.MeshStandardMaterial({ roughness: 0.85, ...o }), k);
export const plain = (c, o = {}, k = {}) => std({ color: c, ...o }, k);
export const glow = (c, p = 2.4) =>
  new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(p) });

const planks = (a, lines) =>
  paint(
    512,
    512,
    (g) => {
      const n = 6,
        w = 512 / n;
      for (let i = 0; i < n; i++) {
        g.fillStyle = a[i % a.length];
        g.fillRect(i * w, 0, w, 512);
        for (let k = 0; k < 46; k++) {
          g.strokeStyle = any(['#0000001c', '#ffffff14', '#0000002a']);
          g.lineWidth = rr(0.6, 2.4);
          const x = i * w + rnd() * w,
            d = rr(-5, 5);
          g.beginPath();
          g.moveTo(x, 0);
          g.bezierCurveTo(x + d, 170, x - d, 340, x, 512);
          g.stroke();
        }
        if (rnd() < 0.7) {
          g.fillStyle = '#0003';
          g.beginPath();
          g.ellipse(i * w + w / 2, rr(60, 450), 6, 13, 0, 0, 7);
          g.fill();
        }
        g.fillStyle = lines;
        g.fillRect(i * w, 0, 4, 512);
        g.fillStyle = '#ffffff22';
        g.fillRect(i * w + 4, 0, 2, 512);
      }
    },
    { repeat: 1 },
  );
const tiles = (cols) =>
  paint(
    512,
    512,
    (g) => {
      g.fillStyle = '#1c0f0c';
      g.fillRect(0, 0, 512, 512);
      for (let r = 8; r >= -1; r--)
        for (let c = -1; c < 9; c++) {
          const x = r * 64,
            y = c * 64 + (r & 1 ? 32 : 0);
          const f = g.createLinearGradient(0, y, 0, y + 62);
          const col = any(cols);
          f.addColorStop(0, col[0]);
          f.addColorStop(0.4, col[1]);
          f.addColorStop(1, col[2]);
          g.fillStyle = f;
          g.beginPath();
          g.roundRect(x - 14, y + 1, 84, 61, [4, 26, 26, 4]);
          g.fill();
          g.strokeStyle = '#0006';
          g.lineWidth = 3;
          g.stroke();
        }
    },
    { repeat: 1 },
  );
const T = {
  plank: planks(['#8b5e3a', '#7d5233', '#966740', '#855836'], '#2b1a10'),
  dark: planks(['#523624', '#4a301f', '#5a3c28'], '#1a0f09'),
  pale: planks(['#c4a071', '#b8946a', '#ceaa7b'], '#6b4d30'),
  tile: tiles([
    ['#a8705a', '#8a5644', '#5a382e'],
    ['#9b6550', '#7c4d3e', '#533329'],
    ['#b57e66', '#93604d', '#623f34'],
  ]),
  tileD: tiles([
    ['#7d6257', '#624a42', '#3d2d29'],
    ['#75594d', '#5a433b', '#382925'],
    ['#876c5e', '#6b5148', '#43322d'],
  ]),
  thatch: paint(
    512,
    512,
    (g) => {
      g.fillStyle = '#7b6238';
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 5200; i++) {
        g.strokeStyle = any(['#a98a51aa', '#5e4826aa', '#c4a466aa', '#46341baa', '#8f7341aa']);
        g.lineWidth = rr(1, 3);
        const x = rnd() * 512,
          y = rnd() * 512;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + rr(22, 60), y + rr(-6, 6));
        g.stroke();
      }
      for (let i = 0; i < 4; i++) {
        g.fillStyle = '#2c1f1055';
        g.fillRect(i * 128, 0, 12, 512);
      }
    },
    { repeat: 1 },
  ),
  wall: paint(
    512,
    512,
    (g) => {
      g.fillStyle = '#e6d6b8';
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 1800; i++) {
        g.fillStyle = any(['#cbb79222', '#fff4dc22', '#a8916822', '#b49c7418']);
        g.beginPath();
        g.ellipse(rnd() * 512, rnd() * 512, rr(3, 34), rr(2, 14), rnd() * 3, 0, 7);
        g.fill();
      }
    },
    { repeat: 1 },
  ),
  bamboo: paint(
    512,
    512,
    (g) => {
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < 16; x++) {
          const h = (x + y) % 4 < 2;
          g.fillStyle = any(h ? ['#c9a868', '#bd9b5c'] : ['#a58348', '#987740']);
          g.fillRect(x * 32, y * 32, 32, 32);
          g.fillStyle = '#0002';
          for (let k = 0; k < 4; k++)
            h ? g.fillRect(x * 32, y * 32 + k * 8, 32, 1.6) : g.fillRect(x * 32 + k * 8, y * 32, 1.6, 32);
        }
    },
    { repeat: 1 },
  ),
  stone: paint(
    512,
    512,
    (g) => {
      g.fillStyle = '#4c4742';
      g.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 8; y++)
        for (let x = -1; x < 6; x++) {
          const w = 100,
            X = x * w + (y & 1 ? 50 : 0) + rr(-4, 4);
          g.fillStyle = any(['#8f8a84', '#7d7872', '#9d968c', '#857b72']);
          g.beginPath();
          g.roundRect(X + 3, y * 64 + 3, w - 6 + rr(-5, 3), 58, 16);
          g.fill();
          g.fillStyle = '#ffffff16';
          g.beginPath();
          g.roundRect(X + 8, y * 64 + 6, w - 22, 16, 8);
          g.fill();
        }
    },
    { repeat: 1 },
  ),
  soil: paint(
    512,
    512,
    (g) => {
      g.fillStyle = '#4a2c1c';
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 3800; i++) {
        g.fillStyle = any(['#6b4229', '#301a10', '#5a3723', '#7a5034', '#24130b']);
        g.beginPath();
        g.ellipse(rnd() * 512, rnd() * 512, rr(1, 7), rr(1, 5), rnd() * 3, 0, 7);
        g.fill();
      }
    },
    { repeat: 1 },
  ),
  window: paint(256, 256, (g) => {
    const f = g.createRadialGradient(128, 110, 10, 128, 128, 180);
    f.addColorStop(0, '#fff3cf');
    f.addColorStop(0.5, '#ffc76a');
    f.addColorStop(1, '#d9822f');
    g.fillStyle = f;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#c9662f99';
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(96, 60, 34, 256);
    g.lineTo(0, 256);
    g.moveTo(256, 0);
    g.quadraticCurveTo(160, 60, 222, 256);
    g.lineTo(256, 256);
    g.fill();
    g.fillStyle = '#6e3a1c';
    g.beginPath();
    g.ellipse(128, 236, 26, 24, 0, 0, 7);
    g.fill();
    g.fillStyle = '#6f7d34';
    for (const a of [-0.6, 0, 0.6]) {
      g.beginPath();
      g.ellipse(128 + a * 34, 196, 8, 28, a, 0, 7);
      g.fill();
    }
  }),
};
const both = { side: THREE.DoubleSide };
export const M = {
  plank: std({ map: T.plank, bumpMap: T.plank, bumpScale: 1.2 }),
  dark: std({ map: T.dark, bumpMap: T.dark, bumpScale: 1 }),
  pale: std({ map: T.pale, bumpMap: T.pale, bumpScale: 1 }),
  tile: std({ map: T.tile, bumpMap: T.tile, bumpScale: 2.5, roughness: 0.7 }),
  tileD: std({ map: T.tileD, bumpMap: T.tileD, bumpScale: 2.5, roughness: 0.75 }),
  thatch: std({ map: T.thatch, bumpMap: T.thatch, bumpScale: 2, roughness: 1 }),
  wall: std({ map: T.wall }),
  bamboo: std({ map: T.bamboo, bumpMap: T.bamboo, bumpScale: 0.8 }),
  stone: std({ map: T.stone, bumpMap: T.stone, bumpScale: 2 }),
  soil: std({ map: T.soil, bumpMap: T.soil, bumpScale: 3, roughness: 1 }),
  frame: plain('#d8ddd2', { roughness: 0.5 }),
  iron: plain('#23242a', { roughness: 0.45, metalness: 0.5 }),
  clay: plain('#a9583a'),
  straw: std({ map: T.thatch, color: '#ffe0a0', roughness: 1 }),
  leaf: plain('#4f8f43', both, { wind: 0.03 }),
  leafD: plain('#33683a', both, { wind: 0.03 }),
  palm: plain('#4b7f42', both, { wind: 0.012, top: 3 }),
  trunk: std({ map: T.dark, color: '#c9a88a' }),
  win: new THREE.MeshBasicMaterial({ map: T.window, color: new THREE.Color(1.75, 1.6, 1.35) }),
  bulb: glow('#ffc873', 4),
  ember: glow('#ffb35a', 2),
};

// Bentuk dengan UV seukuran dunia
export const box = (w, h, d, s = 2) => {
  const g = new THREE.BoxGeometry(w, h, d),
    u = g.attributes.uv;
  [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h],
  ].forEach(([a, b], f) => {
    for (let i = 0; i < 4; i++) u.setXY(f * 4 + i, (u.getX(f * 4 + i) * a) / s, (u.getY(f * 4 + i) * b) / s);
  });
  return g;
};
export const cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n),
  ball = (r, n = 14) => new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7));
export const tri = (w, h, d) => {
  const s = new THREE.Shape([
      new THREE.Vector2(-w / 2, 0),
      new THREE.Vector2(w / 2, 0),
      new THREE.Vector2(0, h),
    ]),
    g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  const u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 2, u.getY(i) / 2);
  return g;
};
export class Kit {
  constructor() {
    this.parts = {};
  }
  add(k, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    g = g.index ? g.toNonIndexed() : g.clone();
    for (const n of Object.keys(g.attributes))
      if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
    g.applyMatrix4(
      new THREE.Matrix4().compose(
        V(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
        V(sx, sy, sz),
      ),
    );
    (this.parts[k] ??= []).push(g);
    return this;
  }
  // Atap pelana dua sisi dengan bubungan; w = lebar, d = panjang, h = tinggi puncak
  roof(k, w, d, h, y, over = 0.5) {
    const W = w / 2 + over,
      H = (h * W) / (w / 2),
      L = Math.hypot(W, H),
      a = Math.atan2(H, W);
    for (const s of [-1, 1]) {
      const g = box(L + 0.06, 0.16, d + over * 2, 1.7);
      if (s < 0) g.rotateY(Math.PI);
      this.add(k, g, (s * W) / 2, y + h - H / 2 + 0.06, 0, 0, 0, -s * a);
    }
    const b = cyl(0.13, 0.13, d + over * 2 + 0.1, 8);
    this.add(k, b, 0, y + h + 0.1, 0, Math.PI / 2);
    return this;
  }
  window(x, y, z, w, h, ry = 0) {
    const c = Math.cos(ry),
      s = Math.sin(ry),
      p = (k, g, a, b, d) => this.add(k, g, x + a * c + d * s, y + b, z - a * s + d * c, 0, ry);
    p('win', new THREE.PlaneGeometry(w, h), 0, 0, 0.03);
    for (const q of [-1, 1]) {
      p('dark', box(0.09, h + 0.18, 0.14), q * (w / 2 + 0.04), 0, 0.04);
      p('dark', box(w + 0.24, 0.09, 0.16), 0, q * (h / 2 + 0.04), 0.04);
    }
    p('dark', box(0.05, h, 0.09), 0, 0, 0.04);
    p('dark', box(w, 0.05, 0.09), 0, 0.06, 0.04);
    for (const q of [-1, 1]) p('plank', box(w * 0.48, h + 0.08, 0.06), q * (w * 0.77 + 0.08), 0, 0.07);
    return this;
  }
  build(mats = M) {
    return Object.entries(this.parts).map(([k, l]) => ({ key: k, mat: mats[k], geo: mergeGeometries(l) }));
  }
}
const O = new THREE.Object3D();
O.rotation.order = 'YXZ';
export const place = (scene, kit, x = 0, y = 0, z = 0, r = 0, o = {}) => {
  const g = new THREE.Group();
  for (const p of kit.build()) {
    const m = new THREE.Mesh(p.geo, p.mat);
    const s = !['win', 'bulb', 'ember'].includes(p.key);
    m.castShadow = s && o.shadow !== false;
    m.receiveShadow = s;
    g.add(m);
  }
  g.position.set(x, y, z);
  g.rotation.y = r;
  scene.add(g);
  return g;
};
export const inst = (scene, geo, mat, list, shadow = false) => {
  const I = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
  I.count = list.length;
  const c = new THREE.Color();
  list.forEach((q, i) => {
    O.position.set(...q.p);
    O.rotation.set(q.rx || 0, q.r || 0, q.rz || 0);
    typeof q.s === 'number' ? O.scale.setScalar(q.s) : O.scale.set(...(q.s || [1, 1, 1]));
    O.updateMatrix();
    I.setMatrixAt(i, O.matrix);
    if (q.c) I.setColorAt(i, c.set(q.c));
  });
  I.castShadow = shadow;
  I.receiveShadow = shadow;
  if (mat.userData.lit?.far)
    I.renderOrder = mat.userData.lit.leafy && mat.alphaTest ? DRAW_ORDER.leaves : DRAW_ORDER.village;
  scene.add(I);
  return I;
};
// Seperti inst, tapi dibagi per petak supaya petak di luar layar tidak ikut digambar
export const instGrid = (scene, geo, mat, list, cell) => {
  const cells = new Map();
  for (const q of list) {
    const key = `${Math.floor(q.p[0] / cell)},${Math.floor(q.p[2] / cell)}`;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(q);
  }
  return [...cells.values()].map((group) => inst(scene, geo, mat, group));
};
// Versi ringan sebuah material untuk benda di luar halaman, yang selalu terlihat dari jauh
const farMaterials = new Map();
// Urutan gambar dari yang biasanya paling depan, supaya bagian yang tertutup tidak dihitung percuma
export const DRAW_ORDER = { yard: 0, village: 1, leaves: 2, ground: 3, sky: 4 };
export const farMaterial = (m) => {
  if (m.isMeshBasicMaterial) return m;
  if (!farMaterials.has(m)) {
    const { map, side, alphaTest } = m;
    const color = m.color.clone().multiplyScalar(1 - (m.metalness ?? 0));
    const far = new THREE.MeshLambertMaterial({ map, side, alphaTest, color });
    farMaterials.set(m, lit(far, { ...m.userData.lit, far: 1 }));
  }
  return farMaterials.get(m);
};
export const placeFar = (scene, kit, list) =>
  placeMany(scene, { build: () => kit.build().map((p) => ({ ...p, mat: farMaterial(p.mat) })) }, list);
export const placeMany = (scene, kit, list, shadow) =>
  kit.build().map((p) =>
    inst(
      scene,
      p.geo,
      p.mat,
      list.map((q) => ({ ...q, c: ['win', 'bulb', 'ember'].includes(p.key) ? null : q.c })),
      shadow,
    ),
  );
export const curve = (pts) =>
  new THREE.CatmullRomCurve3(
    pts.map(([x, z]) => V(x, 0, z)),
    false,
    'centripetal',
  );
export { THREE, mergeGeometries, O };
