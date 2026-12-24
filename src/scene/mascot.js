// Maskot kentang: model, langkah kaki, dan laptop yang bisa dibuka.
import { THREE, V, lit } from '../world/kit.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import modelUrl from '../assets/mascot.glb?url';
import { calm } from '../app/motion.js';
import { linear, run } from '../app/tweens.js';
import { createLaptopScreen } from './laptopScreen.js';

const SCALE = 0.37,
  WALK_SPEED = 3.1,
  LID_ANGLE = 1.85;
// Engsel laptop di koordinat model
const HINGE = { y: 0.03, z: 0.515 };
// Posisi laptop saat diperlihatkan ke pengunjung
const OPEN = {
  position: V(0, 1.75, 4.2),
  quaternion: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.16, Math.PI, 0)),
  scale: 2,
};

export const fetchMascot = () => new GLTFLoader().loadAsync(modelUrl);

const facing = (right, up, normal) =>
  new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, normal));

function buildKeyboard() {
  const canvas = document.createElement('canvas');
  canvas.width = 820;
  canvas.height = 528;
  const g = canvas.getContext('2d');
  g.fillStyle = '#c9cace';
  g.fillRect(0, 0, 820, 528);
  g.fillStyle = '#26262b';
  for (let row = 0; row < 5; row++)
    for (let col = 0; col < 13; col++) g.fillRect(88 + col * 50, 47 + row * 48, 44, 42);
  g.fillStyle = '#b4b6bc';
  g.fillRect(270, 320, 280, 180);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.61, 1.026),
    lit(new THREE.MeshStandardMaterial({ map, roughness: 0.6 }), {}),
  );
  mesh.position.y = 0.0385;
  mesh.quaternion.copy(facing(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0)));
  return mesh;
}

// Laptop di model dipisah menjadi alas dan tutup supaya tutupnya bisa berputar
function buildLaptop(find, screenTexture) {
  const laptop = new THREE.Group(),
    lid = new THREE.Group(),
    closed = find('LaptopTutup').quaternion.clone(),
    original = find('Laptop');
  const rest = new THREE.Matrix4().compose(original.position, closed, V(1, 1, 1));
  for (const name of ['LaptopBawah', 'LaptopCelah', 'LaptopTutup', 'Logo']) {
    const part = find(name);
    part.position.applyQuaternion(closed.clone().invert());
    part.quaternion.identity();
    if (name === 'LaptopTutup' || name === 'Logo') {
      part.position.y -= HINGE.y;
      part.position.z -= HINGE.z;
      lid.add(part);
    } else laptop.add(part);
  }
  lid.position.set(0, HINGE.y, HINGE.z);
  laptop.add(lid);
  original.removeFromParent();

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.54, 0.9625),
    new THREE.MeshBasicMaterial({ map: screenTexture, color: '#c4c4c4' }),
  );
  screen.position.set(0, -0.0065, -HINGE.z);
  screen.quaternion.copy(facing(V(-1, 0, 0), V(0, 0, -1), V(0, -1, 0)));
  lid.add(screen);
  laptop.add(buildKeyboard());
  return { laptop, lid, rest };
}

function groupFeet(find, body) {
  return ['Kiri', 'Kanan'].map((side) => {
    const foot = new THREE.Group();
    body.add(foot);
    for (const name of [`Lidah${side}`, `Sepatu${side}`, `Sol${side}`]) foot.add(find(name));
    for (let i = 1; i <= 4; i++) foot.add(find(`Tali${side}${i}`));
    return foot;
  });
}

export function buildMascot(scene, gltf) {
  const body = gltf.scene,
    actor = new THREE.Group(),
    find = (name) => body.getObjectByName(name);
  actor.scale.setScalar(SCALE);
  actor.add(body);
  scene.add(actor);

  const materials = new Set();
  body.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    materials.add(o.material);
  });
  for (const m of materials) {
    lit(m, { soft: /Kulit|Lengan/.test(m.name) ? 1 : 0, top: 2.6 });
    if (m.map) m.map.anisotropy = 8;
  }

  const mixer = new THREE.AnimationMixer(body);
  if (!calm) gltf.animations.forEach((clip) => mixer.clipAction(clip).play());

  const screen = createLaptopScreen();
  const torso = find('TubuhAtas'),
    feet = groupFeet(find, body),
    { laptop, lid, rest } = buildLaptop(find, screen.texture);
  actor.add(laptop);

  // 0 = laptop dipegang tertutup, 1 = laptop di depan dan terbuka
  const pose = { out: 0, lid: 0 };
  let walking = false,
    phase = 0;
  const matrix = new THREE.Matrix4(),
    heldPosition = V(0, 0, 0),
    heldQuaternion = new THREE.Quaternion(),
    heldScale = V(1, 1, 1);

  function turn(to, duration = 0.45) {
    const from = actor.rotation.y,
      delta = Math.atan2(Math.sin(to - from), Math.cos(to - from));
    return run(duration, (k) => {
      actor.rotation.y = from + delta * k;
    });
  }

  return {
    actor,
    pose,
    screen,
    turn,
    async walkTo(x, z) {
      const from = actor.position.clone(),
        dx = x - from.x,
        dz = z - from.z,
        distance = Math.hypot(dx, dz);
      if (distance < 0.1) return;
      await turn(Math.atan2(dx, dz), 0.35);
      walking = true;
      await run(
        distance / WALK_SPEED,
        (k) => {
          actor.position.x = from.x + dx * k;
          actor.position.z = from.z + dz * k;
        },
        linear,
      );
      walking = false;
    },
    stop() {
      walking = false;
    },
    update(dt) {
      mixer.update(dt);
      if (walking) phase += dt * 9.5;
      // langkah pendek, badan bergoyang
      feet.forEach((foot, i) => {
        const swing = walking ? Math.sin(phase + i * Math.PI) : 0,
          lift = walking ? Math.max(0, Math.cos(phase + i * Math.PI)) : 0;
        foot.position.z += (swing * 0.75 - foot.position.z) * 0.5;
        foot.position.y += (lift * 0.5 - foot.position.y) * 0.5;
      });
      const lean = walking ? Math.sin(phase) * 0.07 : 0;
      body.rotation.z += (lean - body.rotation.z) * 0.4;
      body.position.y = walking ? Math.abs(Math.cos(phase)) * 0.16 : 0;

      // laptop mengikuti badan saat dipegang, lalu berpindah ke posisi terbuka
      actor.updateMatrixWorld(true);
      matrix.copy(actor.matrixWorld).invert().multiply(torso.matrixWorld).multiply(rest);
      matrix.decompose(heldPosition, heldQuaternion, heldScale);
      laptop.position.lerpVectors(heldPosition, OPEN.position, pose.out);
      laptop.quaternion.slerpQuaternions(heldQuaternion, OPEN.quaternion, pose.out);
      laptop.scale.setScalar(1 + (OPEN.scale - 1) * pose.out);
      lid.rotation.x = LID_ANGLE * pose.lid;
    },
  };
}
