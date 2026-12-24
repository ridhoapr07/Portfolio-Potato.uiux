// Alur pengunjung: desa -> halaman -> dalam greenhouse -> laptop.
import { V } from '../world/kit.js';
import { cancelAll, run, smooth, wait } from './tweens.js';

const DOOR_ANGLE = 1.75,
  FLOOR = 0.06,
  OUTSIDE_Z = 4.4,
  INSIDE_Z = -5.2;

export function createTour({ rig, camera, mascot, yard, projects }) {
  const { actor, pose } = mascot,
    { front, doors, spots, spuds } = yard;
  const state = { stage: 'desa', busy: false, chosen: -1 };
  let hud = null;

  const isPortrait = () => camera.aspect < 1;
  const isInside = (scene) => scene === 'dalam' || scene === 'laptop';
  // Di layar tegak kamera berada di luar, jadi dinding depan disembunyikan saat di dalam
  const updateFront = () => {
    front.visible = !isInside(state.stage) || !isPortrait();
  };
  const setDoors = (k) =>
    doors.forEach((door, i) => {
      door.rotation.y = (i ? 1 : -1) * k * DOOR_ANGLE;
    });

  function begin() {
    state.busy = true;
    hud.hideAll();
  }
  function arrive(scene) {
    state.busy = false;
    state.stage = scene;
    hud.showScene(scene, projects[state.chosen]);
  }
  const standAtLaptop = (i) => ({ x: spots[i].s * 1.15, z: spots[i].z, turn: -spots[i].s * 0.35 });

  async function start() {
    if (state.busy) return;
    begin();
    await rig.moveTo(rig.view('halaman'), 5.2, V(0, 46, 52));
    arrive('halaman');
  }

  async function enter() {
    if (state.busy) return;
    begin();
    const approach = rig.moveTo({ p: V(0, 2.7, 11), t: V(0, 1.6, 0) }, 1.6);
    await mascot.turn(Math.PI, 0.6);
    run(0.8, setDoors);
    await approach;
    const walk = mascot.walkTo(0, INSIDE_Z);
    await wait(1.4);
    front.visible = !isPortrait();
    await Promise.all([walk, rig.moveTo(rig.view('dalam'), 2.4)]);
    await mascot.turn(0, 0.6);
    arrive('dalam');
  }

  async function pick(i) {
    if (state.busy || state.stage !== 'dalam') return;
    begin();
    state.chosen = i;
    mascot.screen.show(projects[i]);
    const stand = standAtLaptop(i),
      spud = spuds[i];
    await mascot.walkTo(0, stand.z);
    await mascot.walkTo(stand.x, stand.z);
    await run(0.6, (k) => (spud.up = k), smooth);
    await wait(0.35);
    await mascot.turn(stand.turn, 0.5);
    await Promise.all([
      run(0.8, (k) => (pose.out = k)),
      run(1.25, (k) => (pose.lid = k)),
      wait(0.3).then(() => rig.moveTo(rig.view('laptop'), 1.6)),
    ]);
    arrive('laptop');
  }

  async function back() {
    if (state.busy) return;
    begin();
    const spud = spuds[state.chosen];
    await Promise.all([
      rig.moveTo(rig.view('dalam'), 1.4),
      run(0.6, (k) => (pose.lid = 1 - k)),
      run(1, (k) => (pose.out = spud.up = 1 - k)),
    ]);
    await mascot.walkTo(0, actor.position.z);
    await mascot.turn(0, 0.4);
    arrive('dalam');
  }

  // Lompat langsung ke satu adegan lewat menu di bawah, tanpa animasi
  function jump(scene) {
    cancelAll();
    mascot.stop();
    hud.hideAll();
    const inside = isInside(scene),
      open = scene === 'laptop' ? 1 : 0;
    setDoors(inside ? 1 : 0);
    pose.out = pose.lid = open;
    spuds.forEach((spud) => (spud.up = 0));
    actor.position.set(0, FLOOR, inside ? INSIDE_Z : OUTSIDE_Z);
    actor.rotation.y = 0;
    if (open) {
      if (state.chosen < 0) state.chosen = 0;
      const stand = standAtLaptop(state.chosen);
      mascot.screen.show(projects[state.chosen]);
      spuds[state.chosen].up = 1;
      actor.position.set(stand.x, FLOOR, stand.z);
      actor.rotation.y = stand.turn;
    }
    arrive(scene);
    updateFront();
    rig.snapTo(rig.view(scene));
  }

  return {
    state,
    actions: { start, enter, pick, back, jump },
    connect(value) {
      hud = value;
    },
    // Setelah ukuran layar berubah, pasang ulang kamera untuk adegan yang sedang tampil
    reframe() {
      if (state.busy) return;
      updateFront();
      rig.snapTo(rig.view(state.stage));
    },
  };
}
