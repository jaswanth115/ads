import './style.css';
import { DURATION } from './brand/tokens.js';
import { createScore } from './audio/score.js';
import { createWorld } from './visual/world.js';
import { createOverlay } from './ui/overlay.js';
import { sceneAt } from './timeline/script.js';

const app = document.querySelector('#app');
const { els, sync } = createOverlay(app);
const world = createWorld(els.host);
const score = createScore();

let playing = false;
let startTs = 0;
let elapsed = 0;
let raf = 0;
let lastFrame = 0;

function applyVisual(t) {
  const scene = sceneAt(t);
  world.state.setCameraMode(scene.visual);

  if (t < 3.5) {
    world.state.setVisible(0);
    world.state.setSpeed(0);
    world.state.setNoise(0);
    world.state.setFocus(0);
  } else if (scene.visual === 'open') {
    world.state.setVisible(Math.floor(((t - 3.5) / 8) * 40));
    world.state.setSpeed(2.8);
    world.state.setNoise(0.05);
    world.state.setFocus(0.35);
  } else if (scene.visual === 'edge') {
    world.state.setVisible(72);
    world.state.setSpeed(3.5);
    world.state.setNoise(0.2);
    world.state.setFocus(0.45);
  } else if (scene.visual === 'noise') {
    world.state.setVisible(72);
    world.state.setSpeed(5.5);
    world.state.setNoise(0.35 + Math.min(0.65, (t - 32) / 20));
    world.state.setFocus(0.55);
  } else if (scene.visual === 'market') {
    world.state.setVisible(72);
    world.state.setSpeed(1.2);
    world.state.setNoise(0.05);
    world.state.setFocus(0.95);
  } else if (scene.visual === 'emails') {
    world.state.setVisible(72);
    world.state.setSpeed(0.6);
    world.state.setNoise(0.08);
    world.state.setFocus(0.5);
  } else if (scene.visual === 'ledger') {
    world.state.setVisible(72);
    world.state.setSpeed(0.4);
    world.state.setNoise(0.05);
    world.state.setFocus(0.7);
  } else {
    world.state.setVisible(0);
    world.state.setSpeed(0);
    world.state.setNoise(0);
    world.state.setFocus(0);
  }
}

function frame(now) {
  if (!playing) return;
  const dt = Math.min(0.05, (now - lastFrame) / 1000 || 0.016);
  lastFrame = now;
  elapsed = (now - startTs) / 1000;

  if (elapsed >= DURATION) {
    finish();
    return;
  }

  applyVisual(elapsed);
  sync(elapsed);
  world.update(elapsed, dt);
  raf = requestAnimationFrame(frame);
}

async function play() {
  els.gate.hidden = true;
  els.endcard.hidden = true;
  els.stage.classList.add('live');
  await score.start();
  playing = true;
  elapsed = 0;
  startTs = performance.now();
  lastFrame = startTs;
  raf = requestAnimationFrame(frame);
}

function finish() {
  playing = false;
  cancelAnimationFrame(raf);
  score.stop();
  sync(DURATION);
  world.update(DURATION, 0.016);
  els.endcard.hidden = false;
  els.stage.classList.remove('live');
}

els.playBtn.addEventListener('click', () => {
  play().catch((err) => {
    console.error(err);
    els.gate.hidden = false;
  });
});

els.replayBtn.addEventListener('click', () => {
  play().catch(console.error);
});

// Idle render so gate sits on black canvas
world.state.setVisible(0);
world.update(0, 0.016);
