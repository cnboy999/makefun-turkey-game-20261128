// Thanksgiving Night Escape — boot and game loop.
// The game is a state machine over three screens (title, play, over) on
// top of one World. A ?shot= query stages a deterministic scene for
// screenshots instead of starting the loop; ?seed= picks its random seed.
import { VIEW } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, render } from './render.js';
import { stageShot } from './shots.js';
import { World } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const sounds = new SoundBank();

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1);
const world = new World(seed);
let screen = SCREEN_TITLE;
let best = 0;
let paused = false;
let lastTime = 0;
let shotStaged = false;

function resize() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * scale);
  canvas.height = Math.round(VIEW.height * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}
window.addEventListener('resize', resize);
resize();

function announce(text) {
  status.textContent = text;
}

function startRun() {
  sounds.unlock();
  world.reset();
  world.best = best;
  screen = SCREEN_PLAY;
  paused = false;
  sounds.startMusic();
  announce('Running! Jump the fences, slide under the knives, reach the woods.');
}

function endRun() {
  screen = SCREEN_OVER;
  sounds.stopMusic();
  if (world.escaped) {
    sounds.escape();
    announce(`You escaped! Score ${Math.floor(world.score)}.`);
  } else {
    sounds.caught();
    announce(`Caught after ${Math.floor(world.distance)} metres. Score ${Math.floor(world.score)}.`);
  }
  if (world.score > best) best = Math.floor(world.score);
}

function togglePause() {
  if (screen !== SCREEN_PLAY) return;
  paused = !paused;
  announce(paused ? 'Paused.' : 'Running!');
}

const input = new Input(canvas, {
  onJumpPress() {
    sounds.unlock();
    if (screen === SCREEN_TITLE) {
      startRun();
      return;
    }
    if (screen === SCREEN_OVER) {
      startRun();
    }
  },
  onPause: togglePause,
  onMute() {
    sounds.unlock();
    const muted = sounds.toggleMute();
    announce(muted ? 'Sound off.' : 'Sound on.');
  },
  onRestart() {
    if (screen === SCREEN_OVER) startRun();
  },
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
  lastTime = now;
  if (screen === SCREEN_PLAY && !paused) {
    const before = world.events;
    const jump = input.takeJump();
    const over = world.step(dt, { jump, slide: input.slide });
    // One sound per new event, in the order the world raised them.
    const raised = world.events & ~before;
    if (raised & 1) sounds.jump();
    if (raised & 2) sounds.slide();
    if (raised & 4) sounds.corn();
    if (raised & 8) sounds.pumpkin();
    if (raised & 16) sounds.hit();
    if (over) endRun();
  } else {
    input.takeJump();
  }
  render(ctx, world, screen, best, now / 1000);
  window.requestAnimationFrame(frame);
}

// A staged screenshot scene: run the real rules forward once, draw one
// frame, and tell the screenshot tool the frame is ready.
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, world);
  screen = staged.screen;
  if (screen === SCREEN_OVER && world.score > best) best = Math.floor(world.score);
  render(ctx, world, screen, best, 0);
  shotStaged = true;
  window.__shotReady = true;
}

window.__turkey = {
  get world() { return world; },
  get screen() { return screen; },
  get best() { return best; },
  start: startRun,
};

if (!shotStaged) {
  window.requestAnimationFrame(frame);
}
