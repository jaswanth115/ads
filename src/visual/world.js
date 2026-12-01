import * as THREE from 'three';
import { TOKENS } from '../brand/tokens.js';

const CANDLE_COUNT = 72;
const GREEN = new THREE.Color(TOKENS.green);
const RED = new THREE.Color(TOKENS.red);
const SILVER = new THREE.Color(TOKENS.logoAccent);
const ACCENT = new THREE.Color(TOKENS.accent);

/**
 * Minimal Three.js market world: candlesticks, volume, sparse particles.
 */
export function createWorld(container) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, 0.028);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  camera.position.set(0, 4.2, 18);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(TOKENS.bg, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  let exportSize = null;

  // Soft ambient + cool key
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xc7cdd6, 0.85);
  key.position.set(4, 10, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x00f2fe, 0.15);
  rim.position.set(-6, 2, -4);
  scene.add(rim);

  // Floor grid — barely there
  const grid = new THREE.GridHelper(60, 40, 0x1a1a1a, 0x0d0d0d);
  grid.position.y = -0.02;
  scene.add(grid);

  // Candles as instanced bodies + wicks
  const bodyGeo = new THREE.BoxGeometry(1, 1, 1);
  bodyGeo.translate(0, 0.5, 0);
  const bodyMat = new THREE.MeshStandardMaterial({
    roughness: 0.55,
    metalness: 0.15,
    transparent: true,
    opacity: 0.92,
  });
  const bodies = new THREE.InstancedMesh(bodyGeo, bodyMat, CANDLE_COUNT);
  bodies.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(bodies);

  const wickGeo = new THREE.BoxGeometry(0.08, 1, 0.08);
  wickGeo.translate(0, 0.5, 0);
  const wickMat = new THREE.MeshStandardMaterial({
    color: SILVER,
    roughness: 0.4,
    metalness: 0.35,
    transparent: true,
    opacity: 0.75,
  });
  const wicks = new THREE.InstancedMesh(wickGeo, wickMat, CANDLE_COUNT);
  wicks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(wicks);

  // Volume bars
  const volGeo = new THREE.BoxGeometry(1, 1, 1);
  volGeo.translate(0, 0.5, 0);
  const volMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x222222),
    roughness: 0.9,
    transparent: true,
    opacity: 0.55,
  });
  const volumes = new THREE.InstancedMesh(volGeo, volMat, CANDLE_COUNT);
  volumes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  volumes.position.z = 1.4;
  scene.add(volumes);

  // Noise particles for overload scene
  const PARTICLE_COUNT = 400;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 40;
    pPos[i * 3 + 1] = Math.random() * 18;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      color: ACCENT,
      size: 0.05,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  scene.add(particles);

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  // Seeded random walk prices
  const prices = [];
  let price = 100;
  for (let i = 0; i < CANDLE_COUNT; i++) {
    const open = price;
    const drift = (Math.sin(i * 0.17) + Math.cos(i * 0.09)) * 0.8;
    const close = open + drift + (Math.random() - 0.48) * 2.4;
    const high = Math.max(open, close) + Math.random() * 1.4;
    const low = Math.min(open, close) - Math.random() * 1.4;
    const vol = 0.4 + Math.random() * 1.8;
    prices.push({ open, close, high, low, vol });
    price = close;
  }

  let visibleCount = 0;
  let speed = 0;
  let noiseLevel = 0;
  let chartFocus = 0;
  let cameraMode = 'open';

  const state = {
    setVisible(n) {
      visibleCount = Math.max(0, Math.min(CANDLE_COUNT, n));
    },
    setSpeed(s) {
      speed = s;
    },
    setNoise(n) {
      noiseLevel = n;
    },
    setFocus(f) {
      chartFocus = f;
    },
    setCameraMode(m) {
      cameraMode = m;
    },
    advance(dt) {
      if (speed <= 0) return;
      // Push prices forward
      const steps = Math.floor(speed * dt * 8);
      for (let s = 0; s < steps; s++) {
        const last = prices[prices.length - 1];
        const open = last.close;
        const close = open + (Math.random() - 0.48) * 2.2 + Math.sin(performance.now() * 0.001) * 0.15;
        prices.shift();
        prices.push({
          open,
          close,
          high: Math.max(open, close) + Math.random() * 1.2,
          low: Math.min(open, close) - Math.random() * 1.2,
          vol: 0.4 + Math.random() * 1.8,
        });
        if (visibleCount < CANDLE_COUNT) visibleCount += 1;
      }
    },
  };

  function layoutCandles() {
    const spacing = 0.55;
    const startX = -((CANDLE_COUNT - 1) * spacing) / 2;
    const mid = prices.reduce((a, p) => a + p.close, 0) / prices.length;
    const scaleY = 0.12 + chartFocus * 0.06;

    for (let i = 0; i < CANDLE_COUNT; i++) {
      const p = prices[i];
      const x = startX + i * spacing;
      const up = p.close >= p.open;
      const bodyH = Math.max(0.08, Math.abs(p.close - p.open) * scaleY);
      const bodyY = (Math.min(p.open, p.close) - mid) * scaleY;
      const wickH = Math.max(0.12, (p.high - p.low) * scaleY);
      const wickY = (p.low - mid) * scaleY;
      const show = i < visibleCount ? 1 : 0;

      dummy.position.set(x, bodyY, 0);
      dummy.scale.set(0.32 * show, bodyH * show, 0.32 * show);
      dummy.updateMatrix();
      bodies.setMatrixAt(i, dummy.matrix);
      color.copy(up ? GREEN : RED);
      color.multiplyScalar(0.55 + chartFocus * 0.45);
      bodies.setColorAt(i, color);

      dummy.position.set(x, wickY, 0);
      dummy.scale.set(show, wickH * show, show);
      dummy.updateMatrix();
      wicks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, -3.2, 0);
      dummy.scale.set(0.28 * show, p.vol * 0.55 * show * (0.35 + noiseLevel * 0.65), 0.28 * show);
      dummy.updateMatrix();
      volumes.setMatrixAt(i, dummy.matrix);
    }
    bodies.instanceMatrix.needsUpdate = true;
    wicks.instanceMatrix.needsUpdate = true;
    volumes.instanceMatrix.needsUpdate = true;
    if (bodies.instanceColor) bodies.instanceColor.needsUpdate = true;
  }

  function resize() {
    if (exportSize) {
      const { width, height } = exportSize;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      return;
    }
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
  }

  const camTargets = {
    open: { pos: [0, 3.5, 16], look: [0, 0.5, 0] },
    edge: { pos: [2, 5, 14], look: [0, 0.2, 0] },
    noise: { pos: [-1.5, 6.5, 11], look: [0, 1, 0] },
    market: { pos: [0, 2.8, 10], look: [0, 0, 0] },
    emails: { pos: [3, 4, 15], look: [-1, 0, 0] },
    ledger: { pos: [0, 3.2, 13], look: [0, 0, 0] },
    close: { pos: [0, 2, 22], look: [0, 0, 0] },
  };

  const camPos = new THREE.Vector3(...camTargets.open.pos);
  const camLook = new THREE.Vector3(...camTargets.open.look);
  const tmpPos = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();

  function update(t, dt) {
    state.advance(dt);
    layoutCandles();

    const target = camTargets[cameraMode] || camTargets.open;
    tmpPos.set(...target.pos);
    tmpLook.set(...target.look);
    camPos.lerp(tmpPos, 1 - Math.exp(-dt * 1.1));
    camLook.lerp(tmpLook, 1 - Math.exp(-dt * 1.1));
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // Subtle breathe
    camera.position.x += Math.sin(t * 0.15) * 0.05;
    camera.position.y += Math.cos(t * 0.12) * 0.03;

    particles.material.opacity = noiseLevel * 0.55;
    particles.rotation.y = t * 0.02 * noiseLevel;
    const arr = particles.geometry.attributes.position.array;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      arr[i * 3 + 1] += Math.sin(t + i) * 0.002 * noiseLevel;
    }
    particles.geometry.attributes.position.needsUpdate = true;

    grid.material.opacity = 0.35 - chartFocus * 0.15;
    bodies.material.opacity = 0.35 + chartFocus * 0.55;
    wicks.material.opacity = 0.25 + chartFocus * 0.5;
    volumes.material.opacity = 0.2 + noiseLevel * 0.4;

    renderer.render(scene, camera);
  }

  resize();
  window.addEventListener('resize', resize);

  return {
    state,
    update,
    resize,
    getCanvas() {
      return renderer.domElement;
    },
    setExportSize(width, height) {
      exportSize = { width, height };
      resize();
    },
    clearExportSize() {
      exportSize = null;
      resize();
    },
    dispose() {
      window.removeEventListener('resize', resize);
      renderer.dispose();
      container.removeChild(renderer.domElement);
    },
  };
}
