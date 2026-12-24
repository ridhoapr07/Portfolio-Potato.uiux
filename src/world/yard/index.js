// Halaman: greenhouse, kentang proyek, bunga, rumah utama, dan kandang ayam.
import { THREE, V } from '../kit.js';
import { buildGround } from './ground.js';
import { buildGreenhouse } from './greenhouse.js';
import { createLeafBush, buildPotatoes } from './potatoes.js';
import { buildFlowers, buildLawn } from './flowers.js';
import { buildMainHouse } from './mainHouse.js';
import { buildCoop, buildHens } from './coop.js';
import { buildGarden } from './garden.js';

// Urutannya menentukan angka acak, jadi menukar baris akan mengubah susunan halaman.
export function buildYard(scene, foliage, projects, signText) {
  const near = new THREE.Group();
  scene.add(near);
  buildGround(scene);
  const { front, doors } = buildGreenhouse(scene, near, signText);
  const { bushG, foli } = createLeafBush(foliage.frond);
  const { spots, spuds } = buildPotatoes(scene, near, projects, bushG, foli);
  buildFlowers(scene, near, bushG, foli);
  const lawn = buildLawn(scene, near);
  buildMainHouse(scene, near, bushG);
  buildCoop(scene, near);
  const hens = buildHens(scene);
  buildGarden(scene, near, foliage);
  return { front, doors, spots, spuds, lawn, hens, chimney: V(13.3, 6.8, -2.6) };
}
