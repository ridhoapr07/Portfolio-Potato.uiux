// Desa yang terlihat dari eagle shot.
import { createLayout } from './layout.js';
import { buildTerrain } from './terrain.js';
import { buildHouses } from './houses.js';
import { buildStreetLamps } from './streetLamps.js';
import { createFoliage } from './foliage.js';
import { buildPlants } from './plants.js';
import { buildFields } from './fields.js';

// Urutannya menentukan angka acak, jadi menukar baris akan mengubah susunan desa.
export function buildVillage(scene) {
  const layout = createLayout();
  buildTerrain(scene, layout);
  const houses = buildHouses(scene, layout);
  const street = buildStreetLamps(scene, layout);
  const foliage = createFoliage();
  const { trunks, updateTrees } = buildPlants(scene, layout, street.lamps, foliage);
  const { rice } = buildFields(scene, layout);
  return {
    foliage,
    trunks,
    updateTrees,
    rice,
    smoke: houses.smoke,
    homeGlows: houses.glows,
    lampGlows: street.glows,
  };
}
