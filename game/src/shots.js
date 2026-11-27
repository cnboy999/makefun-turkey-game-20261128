// The screenshot scenes behind ?shot=start|play|escape|caught. Each one
// plays the real rules forward from a fresh world for a fixed number of
// steps, steered by a simple autopilot, so the frame is what a real game
// looks like and the same seed always gives the same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const STEP = 1 / 60;
const PLAY_SECONDS = 24;
const LIMIT_SECONDS = 600;

/**
 * How far ahead, in pixels, the autopilot looks for danger: the play and
 * escape scenes look well ahead and keep all their lives. The caught scene
 * does not react at all and starts with one life, so the turkey runs into
 * the first fence — that is the point of the scene, the farmer catching it.
 */
const HORIZON_GOOD = 420;

/** Should the turkey jump now, slide now, or run on? Only obstacles count:
 * corn and pumpkins are picked up by running through them, never jumped for.
 * A jump also cancels a slide, so the pilot may jump out of a slide when a
 * fence or oven is already on top of the turkey. */
function autopilot(world, horizon) {
  const t = world.turkey;
  if (t.jumping) return { jump: false, slide: false };
  const isObstacle = (kind) => kind !== 'corn' && kind !== 'pumpkin';
  const ahead = world.entities.filter((e) => !e.taken && isObstacle(e.kind) && e.x > t.x - 40 && e.x < t.x + horizon);
  if (ahead.length === 0) return { jump: false, slide: false };
  ahead.sort((a, b) => a.x - b.x);
  const next = ahead[0];
  const distance = next.x - t.x;
  // A high knife at head height: slide under it once it is close.
  if (next.kind === 'knife-high') {
    return distance < 170 ? { jump: false, slide: true } : { jump: false, slide: false };
  }
  // Everything else on the ground: jump when it is a body-length away.
  // The jump is timed late on purpose — the turkey must still be high
  // when a wide obstacle's far edge passes under it — but with enough
  // margin that the first frame of the jump already clears the near edge.
  if (distance < 160) return { jump: true, slide: false };
  return { jump: false, slide: false };
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Unknown names stage the title. The escape scene plays a full run to the
 * woods; the caught scene plays until the farmer catches the turkey.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'escape' && name !== 'caught') {
    // The title: one second of running, so the turkey is mid-stride and the
    // farm has scrolled a little, but no obstacle has reached it yet.
    for (let i = 0; i < 1 / STEP; i += 1) world.step(STEP, { jump: false, slide: false });
    return { screen: SCREEN_TITLE };
  }
  if (name === 'play') {
    for (let i = 0; i < PLAY_SECONDS / STEP; i += 1) {
      if (world.step(STEP, autopilot(world, HORIZON_GOOD))) break;
    }
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY };
  }
  if (name === 'caught') {
    // One life, no reactions: the turkey runs into the first fence and the
    // farmer catches it. The frame is the caught end screen.
    world.lives = 1;
    for (let i = 0; i < LIMIT_SECONDS / STEP; i += 1) {
      if (world.step(STEP, { jump: false, slide: false })) break;
    }
    return { screen: SCREEN_OVER };
  }
  for (let i = 0; i < LIMIT_SECONDS / STEP; i += 1) {
    if (world.step(STEP, autopilot(world, HORIZON_GOOD))) break;
  }
  return { screen: SCREEN_OVER };
}
