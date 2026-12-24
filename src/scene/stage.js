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
}

// Tingkat kualitas, dari yang paling tajam. pixels = jumlah piksel maksimum yang digambar.
const QUALITY = [
  { pixels: 2.6e6, msaa: 4, glow: true },
  { pixels: 1.5e6, msaa: 4, glow: true },
  { pixels: 1.0e6, msaa: 2, glow: true },
  { pixels: 0.7e6, msaa: 2, glow: true },
  { pixels: 0.5e6, msaa: 0, glow: false },
];

// GPU yang menyatu dengan prosesor (umum di laptop dan HP) langsung mulai satu tingkat lebih ringan
function isSharedGpu(renderer) {
  const gl = renderer.getContext(),
    info = gl.getExtension('WEBGL_debug_renderer_info'),
    name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
  return /Intel(?!.*Arc)|Radeon(\(TM\))? (Vega \d+ )?Graphics|Mali|Adreno|PowerVR|SwiftShader/i.test(name);
}

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;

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
  // Satu piksel pantulan yang luar biasa terang bisa memutihkan seluruh layar lewat bloom, jadi dibatasi
  const highPass = bloom.materialHighPassFilter;
  highPass.fragmentShader = highPass.fragmentShader.replace(
    'vec4 texel = texture2D( tDiffuse, vUv );',
    'vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 20.0 );',
  );
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  addLights(scene);

  const size = { width: 0, height: 0 };
  let level = isSharedGpu(renderer) ? 1 : 0;
  function applyQuality() {
    const { pixels, msaa, glow } = QUALITY[level],
      { width, height } = size,
      ratio = Math.min(devicePixelRatio, 2, Math.sqrt(pixels / (width * height)));
    for (const target of [composer.renderTarget1, composer.renderTarget2]) {
      if (target.samples === msaa) continue;
      target.samples = msaa;
      target.dispose();
    }
    bloom.enabled = glow;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(ratio);
    composer.setSize(width, height);
  }
  function resize(width, height) {
    if (!width || !height) return;
    Object.assign(size, { width, height });
    applyQuality();
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  // Turunkan ketajaman selangkah kalau mayoritas frame terlalu lambat. Median dipakai supaya
  // satu frame yang tersendat tidak dihitung.
  let samples = [],
    settling = 0;
  function adaptQuality(ms) {
    if (ms > 400 || document.hidden || level === QUALITY.length - 1) return;
    if (settling > 0) return void settling--;
    samples.push(ms);
    if (samples.length < 24) return;
    const median = samples.sort((a, b) => a - b)[12];
    samples = [];
    if (median <= 22) return;
    level = Math.min(QUALITY.length - 1, level + (median > 45 ? 2 : 1));
    settling = 6;
    applyQuality();
  }

  // Siapkan semua shader sebelum adegan ditampilkan, supaya tidak tersendat di tengah animasi
  async function compile() {
    renderer.setRenderTarget(composer.renderTarget1);
    const ready = renderer.compileAsync(scene, camera);
    renderer.setRenderTarget(null);
    await ready;
  }

  let frame = 0;
  return {
    renderer,
    scene,
    camera,
    resize,
    compile,
    adaptQuality,
    render(cameraHeight) {
      scene.fog.near = 34 + cameraHeight * 1.25;
      scene.fog.far = 190 + cameraHeight * 1.6;
      // Bayangan tidak terlihat dari atas, dan cukup diperbarui setiap dua frame
      if (cameraHeight < 60 && frame++ % 2 === 0) renderer.shadowMap.needsUpdate = true;
      composer.render();
    },
  };
}
