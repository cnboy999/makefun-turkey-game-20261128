// Thanksgiving Night Escape — tuning constants. One place for every number
// the world, the farmer and the obstacles use, so balancing is a small edit.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600;
export const TURKEY_X = 300;
export const TRACK_METRES = 1500;

// Speed in pixels per second. The turkey starts at a trot and the night
// gets faster as the woods get closer.
export const SPEED = { start: 300, max: 430, rampPerMetre: 0.085 };
export const METRES_PER_PX = 1 / 25;

// Jump and slide feel. The jump lasts about 0.9 s and carries the turkey
// roughly 275 px. It is timed late on purpose: the turkey must still be
// high when a wide obstacle's far edge passes, so jump when the obstacle
// is about 130 px away — a body-length — not as soon as it appears.
export const JUMP = { velocity: -920, gravity: 2000, coyote: 0.1, buffer: 0.12 };
export const SLIDE_SECONDS = 0.7;

// The farmer starts this far behind the turkey (pixels). Clean running
// slowly pushes him back; every hit drags him closer. Gap 0 means caught.
export const FARMER = {
  startGap: 230,
  recoverPerSecond: 6,
  hitClosesBy: 65,
  cornPushesBack: 32,
  minGap: 0,
};

export const LIVES = 3;
export const INVULNERABLE_SECONDS = 1.4;

// Spawning: a second obstacle may follow the first in a group, more often
// late in the run. Groups themselves are spaced by time in world.js.
export const SPAWN = {
  groupChance: 0.62,
  doubleChance: 0.3,
};

// Scores.
export const SCORE = {
  perMetre: 1,
  corn: 100,
  pumpkin: 150,
  escapeBonus: 1000,
  lifeBonus: 250,
};

// Stages along the track: farmyard, barn and kitchen, then the woods.
export const STAGES = [
  { until: 500, name: 'farmyard' },
  { until: 1000, name: 'kitchen' },
  { until: TRACK_METRES, name: 'woods' },
];
