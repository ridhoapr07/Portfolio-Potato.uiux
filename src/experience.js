// Merakit seluruh dunia 3D dan menjalankannya.
import { THREE, bakeLights, U } from './world/kit.js';
import { buildVillage } from './world/village/index.js';
import { buildYard } from './world/yard/index.js';
import { createStage } from './scene/stage.js';
import { buildSky } from './scene/sky.js';
import { buildDistantGlows, buildFireflies, buildSmoke, updateHens } from './scene/effects.js';
import { buildMascot, fetchMascot } from './scene/mascot.js';
import { createCameraRig } from './app/cameraRig.js';
import { createHud } from './app/hud.js';
import { createTour } from './app/tour.js';
import { updateTweens } from './app/tweens.js';
import { calm } from './app/motion.js';
import { PROJECTS, SITE } from './content.js';

const MAX_PROJECTS = 6;
// Kamera di atas ketinggian ini tidak melihat rumput dan batang pohon, jadi tidak digambar
const HIGH = 110,
  TOP = 150;
// Beri browser waktu untuk menampilkan teks loading sebelum pekerjaan berat berikutnya
const breathe = () => new Promise((r) => setTimeout(r, 30));

export async function startExperience(setStatus) {
  const main = document.querySelector('main'),
    canvas = document.getElementById('c'),
    projects = PROJECTS.slice(0, MAX_PROJECTS);
  const mascotFile = fetchMascot(); // diunduh sambil desanya dibangun
  mascotFile.catch(() => {}); // kegagalannya ditangani di await di bawah

  const stage = createStage(canvas),
    { scene, camera } = stage,
    sky = buildSky(scene);
  setStatus('Menata desa…');
  await breathe();
  const village = buildVillage(scene);
  setStatus('Menyalakan greenhouse…');
  await breathe();
  const yard = buildYard(scene, village.foliage, projects, SITE.sign);
  bakeLights();
  const glows = buildDistantGlows(scene, village),
    fireflies = buildFireflies(scene),
    smoke = buildSmoke(scene, [...village.smoke, yard.chimney]);
  setStatus('Membangunkan si kentang…');
  const mascot = buildMascot(scene, await mascotFile);

  const rig = createCameraRig(camera, mascot.actor),
    tour = createTour({ rig, camera, mascot, yard, projects }),
    { state, actions } = tour,
    hud = createHud(projects, actions);
  tour.connect(hud);

  // ---------- kursor dan sentuhan ----------
  const pointer = new THREE.Vector2(),
    ray = new THREE.Raycaster();
  function potatoUnder(event) {
    const r = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - r.left) / r.width) * 2 - 1, 1 - ((event.clientY - r.top) / r.height) * 2);
    if (state.busy || state.stage !== 'dalam' || event.target !== canvas) return -1;
    ray.setFromCamera(pointer, camera);
    return ray.intersectObjects(yard.spuds.map((s) => s.hit))[0]?.object.userData.i ?? -1;
  }
  addEventListener('pointermove', (event) => {
    const hovered = potatoUnder(event);
    yard.spuds.forEach((spud, i) => (spud.hov = i === hovered ? 1 : 0));
    canvas.style.cursor = hovered >= 0 ? 'pointer' : '';
  });
  canvas.addEventListener('click', (event) => {
    const i = potatoUnder(event);
    if (i >= 0) actions.pick(i);
  });

  // ---------- setiap frame ----------
  const point = new THREE.Vector3();
  const tinyFromAbove = [mascot.actor, ...yard.spuds.map((s) => s.g), ...yard.hens.map((h) => h.g)];
  let time = 0,
    startDrawn = 0;

  function updatePotatoes() {
    yard.spuds.forEach((spud, i) => {
      const hover = spud.hov && !state.busy ? 0.16 : 0,
        bounce = calm ? 0 : Math.abs(Math.sin(time * 2 + i)) * 0.04;
      spud.g.position.y = 0.8 + spud.up * 0.75 + hover + bounce;
      spud.g.rotation.z = calm ? 0 : Math.sin(time * 1.7 + i * 2) * 0.04;
    });
  }
  const tagPoints = () =>
    yard.spots.map((spot) => {
      point.set(spot.x, 2.75, spot.z).project(camera);
      return { x: ((point.x + 1) / 2) * main.clientWidth, y: ((1 - point.y) / 2) * main.clientHeight };
    });

  function step(dt) {
    time += dt;
    updateTweens(dt);
    mascot.update(dt);
    updatePotatoes();
    updateHens(yard.hens, dt, time);
    fireflies.update(time);
    smoke.update(time, camera);
    rig.update(dt, time, { ...state, pointer });
    if (!state.busy && state.stage === 'dalam') hud.placeTags(tagPoints());
    // Rumput di tombol cukup digambar 12 kali per detik
    if (!state.busy && state.stage === 'desa' && time - startDrawn > 1 / 12) {
      startDrawn = time;
      hud.animateStart(time);
    }

    const height = camera.position.y;
    yard.lawn.forEach((patch) => (patch.visible = height < HIGH));
    // Dari puncak eagle shot, maskot, kentang, dan ayam lebih kecil dari beberapa piksel
    for (const small of tinyFromAbove) small.visible = height < TOP;
    village.updateTrees(camera);
    village.trunks.forEach((trunk) => (trunk.visible = height < HIGH));
    village.rice.visible = height > 25;
    glows.update(height);
    sky.update(time, camera);
    U.uT.value = calm ? 0 : time;
    stage.setMoving(state.busy);
    stage.render(height);
  }

  const resize = () => {
    stage.resize(main.clientWidth, main.clientHeight);
    tour.reframe();
  };
  // Pemanasan: siapkan shader, lalu gambar tiap adegan sekali dalam ukuran kecil selagi masih loading.
  // Tanpa ini, pekerjaan itu terjadi di tengah animasi dan membuatnya patah-patah.
  main.classList.add('warming');
  stage.resize(main.clientWidth, main.clientHeight);
  await stage.compile();
  stage.resize(320, 180);
  for (const name of ['halaman', 'dalam', 'laptop', 'desa']) {
    actions.jump(name);
    step(0);
    await breathe();
  }
  resize();
  main.classList.remove('warming');
  new ResizeObserver(resize).observe(main);

  let last = performance.now();
  stage.renderer.setAnimationLoop((now) => {
    if (stage.shouldSkipFrame()) return;
    stage.adaptQuality(now - last);
    const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
    last = now;
    step(dt);
  });

  // Pegangan untuk pengujian; tidak ikut ke versi produksi
  if (import.meta.env.MODE !== 'production')
    window.sketch = { step, stage, renderer: stage.renderer, scene, camera, state, ...actions };
}
