// Panggung: renderer, cahaya, kabut, bloom, dan penyesuaian kualitas otomatis.
import { THREE } from '../world/kit.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Malam: hanya cahaya bulan yang sangat tipis, sisanya dari lampu dan rumah
function addLights(scene) {
  scene.add(new THREE.HemisphereLight('#7f93d8', '#10141f', 0.27));
  const moon = new THREE.DirectionalLight('#8ea6ee', 0.62);
  moon.position.set(-20, 34, 24);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.bias = -0.0005;
  moon.shadow.normalBias = 0.04;
  moon.shadow.radius = 4;
  Object.assign(moon.shadow.camera, { left: -22, right: 22, top: 24, bottom: -20, near: 1, far: 90 });
  scene.add(moon);

  const lamp = (color, intensity, distance, x, y, z) => {
    const light = new THREE.PointLight(color, intensity, distance, 1.7);
    light.position.set(x, y, z);
    scene.add(light);
  };
  lamp('#ffb866', 9, 15, 0, 4.1, -2.6); // greenhouse depan
  lamp('#ffb866', 10, 15, 0, 4.1, -11.5); // greenhouse belakang
  lamp('#ffbf78', 20, 14, 2.8, 3.6, 9.5); // jalan setapak
  lamp('#ffa655', 9, 10, 10.8, 2.5, 3); // rumah utama
  lamp('#ffa655', 7, 9, -10.6, 2.3, -1.2); // kandang ayam
  return moon;
}

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#070b1c', 60, 260);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.05;

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 700);
  const composer = new EffectComposer(
    renderer,
    new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }),
  );
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.55, 1);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const moon = addLights(scene);

  const size = { width: 0, height: 0 };
  function resize(width, height) {
    if (!width || !height) return;
    Object.assign(size, { width, height });
    renderer.setSize(width, height, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  // Turunkan ketajaman bertahap kalau rata-rata 50 frame terlalu lambat
  let total = 0,
    frames = 0,
    level = 0;
  function adaptQuality(ms) {
    if (ms > 400 || document.hidden || level === 3) return;
    total += ms;
    if (++frames < 50) return;
    const average = total / frames;
    total = frames = 0;
    if (average <= 30) return;
    level++;
    renderer.setPixelRatio([0, Math.min(devicePixelRatio, 1.25), 1, 0.8][level]);
    if (level === 3) bloom.enabled = false;
    resize(size.width, size.height);
  }

  return {
    renderer,
    scene,
    camera,
    resize,
    adaptQuality,
    render(cameraHeight) {
      scene.fog.near = 34 + cameraHeight * 1.25;
      scene.fog.far = 190 + cameraHeight * 1.6;
      moon.castShadow = cameraHeight < 60;
      composer.render();
    },
  };
}
