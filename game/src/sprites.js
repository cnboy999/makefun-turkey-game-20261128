// Every picture in the game is drawn in code — no image files. Each
// function draws one thing at the origin, facing right, so the world can
// place it anywhere. Palette: a Thanksgiving dusk of orange, brown and
// deep purple-blue.

export const PALETTE = {
  skyTop: '#2b1d4e',
  skyMid: '#7a3b5e',
  skyLow: '#e07b39',
  ground: '#4a2f1d',
  groundTop: '#6b4423',
  grass: '#7a8c3f',
  turkeyBody: '#8a5a2b',
  turkeyDark: '#5e3a17',
  turkeyFeather: '#c97b2d',
  turkeyRed: '#b83a2a',
  turkeyHead: '#d9a066',
  farmerShirt: '#b83a2a',
  farmerSkin: '#e8b98a',
  farmerHat: '#d9b64a',
  ovenIron: '#23232a',
  ovenGlow: '#ff9a2a',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#6b4423',
  cornYellow: '#f2c230',
  cornGreen: '#5e8c3f',
  pumpkinOrange: '#e07b1f',
  treeDark: '#1e2b1a',
};

// --- The turkey -----------------------------------------------------------

/** Draw the turkey. runPhase drives the legs; sliding flattens the body. */
export function drawTurkey(ctx, x, y, runPhase, sliding, invulnerable, time) {
  ctx.save();
  ctx.translate(x, y);
  if (invulnerable && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  const bob = sliding ? 0 : Math.sin(runPhase * 2) * 2;

  // Tail fan: five feathers fanning up behind the body.
  ctx.save();
  ctx.translate(-16, -8 + bob);
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.32 - 0.5);
    ctx.fillStyle = i % 2 === 0 ? PALETTE.turkeyFeather : PALETTE.turkeyRed;
    ctx.beginPath();
    ctx.ellipse(0, -26, 7, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2d8a0';
    ctx.beginPath();
    ctx.ellipse(0, -40, 3.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -14 + bob, sliding ? 30 : 24, sliding ? 13 : 19, sliding ? -0.12 : 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(-2, -14 + bob, 13, 8, -0.3, 0, Math.PI * 2);
  ctx.fill();

  if (sliding) {
    // Head tucked low, beak forward, legs tucked.
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(24, -16, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyRed;
    ctx.beginPath();
    ctx.ellipse(30, -10, 4, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Legs: two-step run cycle.
    const step = Math.sin(runPhase) * 10;
    ctx.strokeStyle = PALETTE.turkeyRed;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, 2);
    ctx.lineTo(-6 + step, 12);
    ctx.moveTo(6, 2);
    ctx.lineTo(6 - step, 12);
    ctx.stroke();
    // Neck and head.
    ctx.strokeStyle = PALETTE.turkeyHead;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(16, -26 + bob);
    ctx.quadraticCurveTo(20, -38 + bob, 26, -40 + bob);
    ctx.stroke();
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(28, -42 + bob, 9, 0, Math.PI * 2);
    ctx.fill();
    // Beak, wattle and eye.
    ctx.fillStyle = '#e8a13a';
    ctx.beginPath();
    ctx.moveTo(35, -44 + bob);
    ctx.lineTo(45, -40 + bob);
    ctx.lineTo(35, -38 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyRed;
    ctx.beginPath();
    ctx.ellipse(31, -34 + bob, 3, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(30, -44 + bob, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// --- The farmer -----------------------------------------------------------

/** Draw the farmer chasing from the left, lantern swinging. */
export function drawFarmer(ctx, x, y, runPhase, time) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(runPhase * 2) * 2;
  const step = Math.sin(runPhase) * 12;

  // Legs in overalls.
  ctx.strokeStyle = '#3a4a6b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -28 + bob);
  ctx.lineTo(-6 + step, 0);
  ctx.moveTo(6, -28 + bob);
  ctx.lineTo(6 - step, 0);
  ctx.stroke();
  // Body: red shirt.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.beginPath();
  ctx.ellipse(0, -44 + bob, 15, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Overall straps.
  ctx.strokeStyle = '#3a4a6b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, -58 + bob);
  ctx.lineTo(-6, -36 + bob);
  ctx.moveTo(8, -58 + bob);
  ctx.lineTo(6, -36 + bob);
  ctx.stroke();
  // Arm reaching forward, lantern swinging from it.
  ctx.strokeStyle = PALETTE.farmerSkin;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, -52 + bob);
  ctx.lineTo(28, -44 + bob + Math.sin(time * 3) * 3);
  ctx.stroke();
  // Lantern with a warm glow.
  const lx = 32;
  const ly = -38 + bob + Math.sin(time * 3) * 3;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26);
  glow.addColorStop(0, 'rgba(255, 190, 80, 0.55)');
  glow.addColorStop(1, 'rgba(255, 190, 80, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, ly, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(lx - 5, ly - 8, 10, 16);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(lx - 3, ly - 5, 6, 10);
  // Head with straw hat and moustache.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(2, -68 + bob, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(2, -76 + bob, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -80 + bob, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5e3a17';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-3, -62 + bob);
  ctx.quadraticCurveTo(2, -58 + bob, 7, -62 + bob);
  ctx.stroke();
  ctx.restore();
}

// --- Obstacles and pickups ------------------------------------------------

/** A wooden fence to jump over. */
export function drawFence(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(0, -h, 6, h);
  ctx.fillRect(w - 6, -h, 6, h);
  ctx.fillStyle = '#9c6b3f';
  ctx.fillRect(-4, -h + 6, w + 8, 8);
  ctx.fillRect(-4, -h / 2, w + 8, 8);
  ctx.restore();
}

/** A haystack to jump over. */
export function drawHaystack(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#d9a83a';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(w * 0.2, -h * 1.15, w * 0.5, -h);
  ctx.quadraticCurveTo(w * 0.8, -h * 1.15, w, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b8892a';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo((w / 5) * i, -h * 0.25);
    ctx.quadraticCurveTo((w / 5) * i - 4, -h * 0.6, (w / 5) * i, -h * 0.85);
    ctx.stroke();
  }
  ctx.restore();
}

/** A black oven with a glowing door and chimney smoke. */
export function drawOven(ctx, x, y, w, h, time) {
  ctx.save();
  ctx.translate(x, y);
  // Body and chimney.
  ctx.fillStyle = PALETTE.ovenIron;
  ctx.fillRect(0, -h, w, h);
  ctx.fillRect(w * 0.62, -h - 22, 14, 24);
  // Glowing door.
  const pulse = 0.75 + Math.sin(time * 5) * 0.25;
  ctx.fillStyle = `rgba(255, 154, 42, ${pulse})`;
  ctx.beginPath();
  ctx.arc(w / 2, -h * 0.42, w * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a20';
  ctx.beginPath();
  ctx.arc(w / 2, -h * 0.42, w * 0.13, 0, Math.PI * 2);
  ctx.fill();
  // Smoke puffs drifting up from the chimney.
  ctx.fillStyle = 'rgba(200, 200, 210, 0.35)';
  for (let i = 0; i < 3; i += 1) {
    const t = ((time * 0.5 + i / 3) % 1);
    const r = 5 + t * 12;
    ctx.beginPath();
    ctx.arc(w * 0.62 + 7 + Math.sin(time + i) * 4, -h - 26 - t * 46, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Heat shimmer above the oven mouth.
  ctx.strokeStyle = `rgba(255, 180, 90, ${0.35 + pulse * 0.3})`;
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    const hx = w * (0.25 + i * 0.25);
    ctx.beginPath();
    ctx.moveTo(hx, -h - 4);
    ctx.quadraticCurveTo(hx + 5, -h - 16, hx, -h - 28 - Math.sin(time * 6 + i) * 4);
    ctx.stroke();
  }
  ctx.restore();
}

/** A spinning carving knife. angle spins it; height decides jump vs slide. */
export function drawKnife(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Blade.
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-34, -4);
  ctx.lineTo(14, -5);
  ctx.lineTo(30, 0);
  ctx.lineTo(14, 5);
  ctx.lineTo(-34, 4);
  ctx.closePath();
  ctx.fill();
  // Handle.
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-52, -6, 20, 12);
  ctx.fillStyle = '#d9d9d9';
  ctx.beginPath();
  ctx.arc(-32, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  // Glint.
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -3);
  ctx.lineTo(12, -3);
  ctx.stroke();
  ctx.restore();
}

/** A corn cob pickup. */
export function drawCorn(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 4) * 3);
  ctx.fillStyle = PALETTE.cornYellow;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 15, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a41f';
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(i * 4, 0, 2, 11, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.cornGreen;
  ctx.beginPath();
  ctx.moveTo(-8, 12);
  ctx.quadraticCurveTo(-14, 2, -6, 6);
  ctx.quadraticCurveTo(-2, 10, -8, 12);
  ctx.moveTo(8, 12);
  ctx.quadraticCurveTo(14, 2, 6, 6);
  ctx.quadraticCurveTo(2, 10, 8, 12);
  ctx.fill();
  ctx.restore();
}

/** A pumpkin pickup: restores one life. */
export function drawPumpkin(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 3) * 2);
  ctx.fillStyle = PALETTE.pumpkinOrange;
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b85a10';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(i * 6, 0, 5, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#3f7a2e';
  ctx.fillRect(-2, -16, 4, 6);
  ctx.restore();
}

// --- Scenery ----------------------------------------------------------------

/** A bare autumn tree, dark against the dusk sky. */
export function drawTree(ctx, x, y, scale, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = PALETTE.treeDark;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -90);
  ctx.stroke();
  ctx.lineWidth = 5;
  const branches = [[-34, -70, -12, -118], [30, -66, 10, -112], [-8, -84, -26, -128], [6, -92, 30, -130]];
  for (const [x1, y1, x2, y2] of branches) {
    ctx.beginPath();
    ctx.moveTo(x1 * 0.4, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  // A few stubborn orange leaves.
  ctx.fillStyle = '#c96a1e';
  const leaves = [[-12, -118], [10, -112], [-26, -128], [30, -130], [0, -96]];
  for (const [lx, ly] of leaves) {
    ctx.beginPath();
    ctx.arc(lx, ly, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The barn silhouette for the farmyard backdrop. */
export function drawBarn(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3a1f2e';
  ctx.fillRect(-70, -110, 140, 110);
  ctx.beginPath();
  ctx.moveTo(-82, -110);
  ctx.lineTo(0, -160);
  ctx.lineTo(82, -110);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5e2a33';
  ctx.fillRect(-24, -62, 48, 62);
  ctx.strokeStyle = '#3a1f2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-24, -62);
  ctx.lineTo(24, 0);
  ctx.moveTo(24, -62);
  ctx.lineTo(-24, 0);
  ctx.stroke();
  ctx.restore();
}
