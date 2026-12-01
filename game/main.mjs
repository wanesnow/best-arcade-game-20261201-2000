import { StormGarden } from './storm.mjs';
import { LoomRenderer } from './renderer.mjs';
import { LoomControls } from './controls.mjs';
import { StormSound } from './sound.mjs';

const canvas = document.querySelector('#stormloom');
const status = document.querySelector('#status');
const sound = new StormSound();
let savedBest = 0;
try { savedBest = Number(localStorage.getItem('stormloom-best') || 0); sound.muted = localStorage.getItem('stormloom-muted') === 'true'; } catch {}
const garden = new StormGarden(event => sound.play(event), savedBest);
const renderer = new LoomRenderer(canvas);

function startRun() {
  sound.unlock();
  garden.reset();
  controls.clear();
  status.textContent = 'Storm one. Three lives. Hold to weave, return to the anchor to harvest.';
}

function pauseRun() {
  if (garden.mode === 'playing') {
    garden.mode = 'paused';
    if (garden.thread) garden.thread = null;
    controls.clear();
  }
  else if (garden.mode === 'paused') { garden.mode = 'playing'; controls.clear(); }
}

const controls = new LoomControls(canvas, (action, point) => {
  if (action !== 'blur') sound.unlock();
  if (action === 'start') {
    if (garden.mode === 'paused') pauseRun();
    else if (garden.mode === 'title' || garden.mode === 'over') startRun();
  }
  if (action === 'pointer') {
    if (garden.mode === 'title' || garden.mode === 'over') startRun();
    else if (garden.mode === 'paused') pauseRun();
  }
  if (action === 'pause') pauseRun();
  if (action === 'blur' && garden.mode === 'playing') pauseRun();
  if (action === 'restart') startRun();
  if (action === 'mute') { sound.muted = !sound.muted; try { localStorage.setItem('stormloom-muted', String(sound.muted)); } catch {} }
});

let previousTime = performance.now();
let accumulator = 0;
let previousMode = garden.mode;
let previousWave = garden.wave;

function animate(now) {
  const elapsed = Math.min((now - previousTime) / 1000, 0.05);
  previousTime = now;
  accumulator += elapsed;
  while (accumulator >= 1 / 120) {
    garden.update(1 / 120, controls);
    controls.consume();
    accumulator -= 1 / 120;
  }
  if (garden.mode !== previousMode) {
    if (garden.mode === 'over') {
      status.textContent = `Game over. Final score ${garden.score}. Reached storm ${garden.wave}. Press Enter to restart.`;
      try { localStorage.setItem('stormloom-best', String(garden.best)); } catch {}
    }
    previousMode = garden.mode;
  }
  if (garden.wave !== previousWave) { status.textContent = `Storm ${garden.wave}. Score ${garden.score}. ${garden.lives} lives.`; previousWave = garden.wave; }
  renderer.draw(garden, now / 1000, sound.muted);
  requestAnimationFrame(animate);
}

window.stormloom = { get state() { return garden; } };
canvas.focus();
requestAnimationFrame(animate);
