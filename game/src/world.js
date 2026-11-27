// The run itself: the turkey, the chasing farmer, the obstacles and the
// pickups, all stepped forward in fixed time slices. Nothing here draws;
// render.js reads this state.
import { FARMER, GROUND_Y, INVULNERABLE_SECONDS, JUMP, LIVES, METRES_PER_PX, SCORE, SLIDE_SECONDS, SPAWN, SPEED, STAGES, TRACK_METRES, TURKEY_X } from './config.js';
import { makeRandom, pick, range } from './random.js';

export const KIND_FENCE = 'fence';
export const KIND_HAYSTACK = 'haystack';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE_LOW = 'knife-low';
export const KIND_KNIFE_HIGH = 'knife-high';
export const KIND_CORN = 'corn';
export const KIND_PUMPKIN = 'pumpkin';

/** Sizes (pixels) for each obstacle kind: width and height above the ground. */
const SIZES = {
  [KIND_FENCE]: { w: 46, h: 52 },
  [KIND_HAYSTACK]: { w: 70, h: 68 },
  [KIND_OVEN]: { w: 76, h: 72 },
  [KIND_KNIFE_LOW]: { w: 56, h: 14 },
  [KIND_KNIFE_HIGH]: { w: 56, h: 14 },
  [KIND_CORN]: { w: 24, h: 30 },
  [KIND_PUMPKIN]: { w: 30, h: 26 },
};

export class World {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.rng = makeRandom(this.seed);
    this.time = 0;
    this.distance = 0;
    this.score = 0;
    this.lives = LIVES;
    this.speed = SPEED.start;
    this.runPhase = 0;
    this.farmerGap = FARMER.startGap;
    this.over = false;
    this.escaped = false;
    this.overReason = '';
    this.entities = [];
    this.particles = [];
    this.nextSpawnAt = 320;
    this.turkey = {
      x: TURKEY_X,
      y: GROUND_Y,
      vy: 0,
      jumping: false,
      sliding: false,
      slideTimer: 0,
      coyote: 0,
      jumpBuffer: 0,
      invulnerable: 0,
    };
    this.best = 0;
    this.events = 0;
  }

  get stage() {
    for (const stage of STAGES) {
      if (this.distance < stage.until) return stage.name;
    }
    return 'woods';
  }

  /** Current speed: ramps up with distance, plus a small corn boost. */
  currentSpeed() {
    return Math.min(SPEED.max, SPEED.start + this.distance * SPEED.rampPerMetre);
  }

  jump() {
    const t = this.turkey;
    if (this.over) return;
    t.jumpBuffer = JUMP.buffer;
  }

  slide() {
    const t = this.turkey;
    if (this.over || t.jumping) return;
    if (!t.sliding) {
      t.sliding = true;
      t.slideTimer = SLIDE_SECONDS;
    }
  }

  /** One fixed step of the simulation. Returns true when the run just ended. */
  step(dt, input) {
    if (this.over) return true;
    this.time += dt;
    const t = this.turkey;

    // --- Input: jump with coyote time and buffering, slide on the ground.
    if (input.jump) t.jumpBuffer = JUMP.buffer;
    if (t.jumpBuffer > 0) t.jumpBuffer -= dt;
    if (t.coyote > 0) t.coyote -= dt;
    if (t.jumpBuffer > 0 && (t.coyote > 0 || !t.jumping)) {
      t.vy = JUMP.velocity;
      t.jumping = true;
      t.coyote = 0;
      t.jumpBuffer = 0;
      // A jump cancels a slide: the turkey is back on its feet.
      t.sliding = false;
      t.slideTimer = 0;
      this.events |= 1; // jumped
    }
    if (input.slide && !t.jumping && !t.sliding) {
      t.sliding = true;
      t.slideTimer = SLIDE_SECONDS;
      this.events |= 2; // slid
    }
    if (t.sliding) {
      t.slideTimer -= dt;
      if (t.slideTimer <= 0) t.sliding = false;
    }

    // --- Vertical physics.
    if (t.jumping) {
      t.vy += JUMP.gravity * dt;
      t.y += t.vy * dt;
      if (t.y >= GROUND_Y) {
        t.y = GROUND_Y;
        t.vy = 0;
        t.jumping = false;
        t.coyote = JUMP.coyote;
      }
    } else {
      t.coyote = JUMP.coyote;
    }

    // --- Forward motion and distance.
    this.speed = this.currentSpeed();
    const dx = this.speed * dt;
    this.distance += dx * METRES_PER_PX;
    this.score += dx * METRES_PER_PX * SCORE.perMetre;
    this.runPhase += dt * (this.speed / 28);

    // --- The farmer: clean running pushes him back a little; hits pull him in.
    this.farmerGap = Math.min(320, this.farmerGap + FARMER.recoverPerSecond * dt);
    if (this.farmerGap <= FARMER.minGap) {
      this.endRun(false, 'caught');
      return true;
    }

    // --- Spawn obstacle groups ahead of the screen. Groups are spaced by
    // time, not distance: at least one full jump plus a beat to react must
    // pass between them, or the turkey lands on the next obstacle.
    this.nextSpawnAt -= dx;
    if (this.nextSpawnAt <= 0) {
      this.spawnGroup();
      this.nextSpawnAt = this.speed * range(this.rng, 1.25, 1.75);
    }

    // --- Move entities left, animate knives, drop spent ones.
    for (const e of this.entities) {
      e.x -= dx;
      if (e.kind === KIND_KNIFE_LOW || e.kind === KIND_KNIFE_HIGH) {
        e.angle += dt * 6;
      }
      if (e.kind === KIND_OVEN) e.heat = (e.heat + dt) % 1;
    }
    this.entities = this.entities.filter((e) => e.x > -140);

    // --- Collisions with the turkey's hitbox.
    this.collide();

    // --- Particles (leaves, feathers, sparks) drift and fade.
    for (const p of this.particles) {
      p.x -= dx * p.drift;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    if (t.invulnerable > 0) t.invulnerable -= dt;

    // --- Reached the woods: escaped!
    if (this.distance >= TRACK_METRES) {
      this.endRun(true, 'escaped');
      return true;
    }
    return false;
  }

  /** The turkey's hitbox: shorter and lower while sliding. */
  turkeyBox() {
    const t = this.turkey;
    if (t.sliding) return { x: t.x - 26, y: t.y - 22, w: 56, h: 22 };
    return { x: t.x - 20, y: t.y - 52, w: 44, h: 52 };
  }

  collide() {
    const t = this.turkey;
    const box = this.turkeyBox();
    for (const e of this.entities) {
      if (e.taken) continue;
      const size = SIZES[e.kind];
      let ex = e.x;
      let ey = GROUND_Y - size.h;
      let ew = size.w;
      let eh = size.h;
      if (e.kind === KIND_KNIFE_LOW) ey = GROUND_Y - 16;
      if (e.kind === KIND_KNIFE_HIGH) ey = GROUND_Y - 46;
      if (e.kind === KIND_CORN) ey = GROUND_Y - 64;
      if (e.kind === KIND_PUMPKIN) ey = GROUND_Y - 30;
      const overlaps = box.x < ex + ew && box.x + box.w > ex && box.y < ey + eh && box.y + box.h > ey;
      if (!overlaps) continue;
      if (e.kind === KIND_CORN) {
        e.taken = true;
        this.score += SCORE.corn;
        this.farmerGap = Math.min(320, this.farmerGap + FARMER.cornPushesBack);
        this.events |= 4; // ate corn
        this.burst(box.x + box.w / 2, box.y, '#f2c230', 8);
      } else if (e.kind === KIND_PUMPKIN) {
        e.taken = true;
        this.score += SCORE.pumpkin;
        if (this.lives < LIVES) this.lives += 1;
        this.events |= 8; // ate pumpkin
        this.burst(box.x + box.w / 2, box.y, '#e07b1f', 10);
      } else if (t.invulnerable <= 0) {
        e.taken = true;
        this.lives -= 1;
        t.invulnerable = INVULNERABLE_SECONDS;
        this.farmerGap = Math.max(0, this.farmerGap - FARMER.hitClosesBy);
        this.events |= 16; // hit
        this.burst(box.x + box.w / 2, box.y + 10, '#b83a2a', 12);
        if (this.lives <= 0) {
          this.endRun(false, 'caught');
          return;
        }
      }
    }
    this.entities = this.entities.filter((e) => !e.taken);
  }

  burst(x, y, color, count) {
    for (let i = 0; i < count; i += 1) {
      this.particles.push({
        x, y,
        vx: (this.rng() - 0.5) * 160,
        vy: -this.rng() * 160 - 40,
        drift: 0.4 + this.rng() * 0.5,
        life: 0.5 + this.rng() * 0.4,
        color,
        size: 3 + this.rng() * 4,
      });
    }
  }

  /** Spawn one group of obstacles (and maybe a pickup) just off-screen
   * right — or just past the furthest thing already out there, so two
   * groups never bunch up into an unfair wall. */
  spawnGroup() {
    const rng = this.rng;
    const furthest = this.entities.reduce((max, e) => Math.max(max, e.x), 1320);
    const x = Math.max(1320, furthest + this.speed * 1.15);
    const stage = this.stage;
    const progress = this.distance / TRACK_METRES;
    let kinds;
    if (stage === 'farmyard') {
      kinds = [KIND_FENCE, KIND_FENCE, KIND_HAYSTACK, KIND_CORN];
    } else if (stage === 'kitchen') {
      kinds = [KIND_OVEN, KIND_FENCE, KIND_KNIFE_LOW, KIND_KNIFE_HIGH, KIND_HAYSTACK];
    } else {
      kinds = [KIND_OVEN, KIND_KNIFE_HIGH, KIND_KNIFE_LOW, KIND_HAYSTACK, KIND_FENCE];
    }
    const kind = pick(rng, kinds);
    if (kind === KIND_CORN) {
      // A line of three corn cobs to run through.
      for (let i = 0; i < 3; i += 1) {
        this.entities.push({ kind: KIND_CORN, x: x + i * 46, angle: 0, heat: 0, taken: false });
      }
      return;
    }
    this.entities.push({ kind, x, angle: 0, heat: 0, taken: false });
    // A second obstacle close behind, more often late in the run. It sits
    // at least one full jump plus a beat to react behind the first, so the
    // turkey can land and jump again instead of landing on it.
    if (rng() < SPAWN.doubleChance + progress * 0.25) {
      const kind2 = pick(rng, kinds.filter((k) => k !== KIND_CORN));
      this.entities.push({ kind: kind2, x: x + this.speed * range(rng, 1.15, 1.5), angle: 0, heat: 0, taken: false });
    }
    // A pumpkin shows up rarely, after the first third of the track.
    if (progress > 0.3 && rng() < 0.1) {
      this.entities.push({ kind: KIND_PUMPKIN, x: x + range(rng, 320, 480), angle: 0, heat: 0, taken: false });
    }
    // Corn often trails an obstacle group as a reward for clearing it.
    if (rng() < 0.4) {
      this.entities.push({ kind: KIND_CORN, x: x + range(rng, 260, 380), angle: 0, heat: 0, taken: false });
    }
  }

  endRun(escaped, reason) {
    this.over = true;
    this.escaped = escaped;
    this.overReason = reason;
    if (escaped) {
      this.score += SCORE.escapeBonus + this.lives * SCORE.lifeBonus;
    }
    this.score = Math.round(this.score);
  }
}
