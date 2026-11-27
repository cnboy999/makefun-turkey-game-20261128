// Everything the player sees: the dusk sky and parallax farm, the turkey,
// the farmer, the obstacles, the HUD, and the title and end screens.
// All drawing is canvas 2D; render.js never changes game state.
import { GROUND_Y, TRACK_METRES, VIEW } from './config.js';
import { drawBarn, drawCorn, drawFarmer, drawFence, drawHaystack, drawKnife, drawOven, drawPumpkin, drawTree, drawTurkey } from './sprites.js';
import { KIND_CORN, KIND_FENCE, KIND_HAYSTACK, KIND_KNIFE_HIGH, KIND_KNIFE_LOW, KIND_OVEN, KIND_PUMPKIN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const SKIES = {
  farmyard: { top: '#2b1d4e', mid: '#7a3b5e', low: '#e07b39' },
  kitchen: { top: '#1d1440', mid: '#5e2a52', low: '#c96a35' },
  woods: { top: '#0e0a26', mid: '#3a2044', low: '#8a4a2a' },
};

/** Draw the whole frame for one screen over the given world state. */
export function render(ctx, world, screen, best, time) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, world, time);
  drawBackdrop(ctx, world, time);
  drawGround(ctx, world, time);
  drawEntities(ctx, world, time);
  drawFarmerChase(ctx, world, time);
  drawTurkey(ctx, world.turkey.x, world.turkey.y, world.runPhase, world.turkey.sliding, world.turkey.invulnerable > 0, time);
  drawParticles(ctx, world);
  if (screen === SCREEN_TITLE) drawTitle(ctx, world, best, time);
  if (screen === SCREEN_PLAY) drawHud(ctx, world);
  if (screen === SCREEN_OVER) drawEnd(ctx, world, best);
}

function drawSky(ctx, world, time) {
  const sky = SKIES[world.stage];
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, sky.top);
  gradient.addColorStop(0.55, sky.mid);
  gradient.addColorStop(1, sky.low);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 2);
  // The low sun, sinking as the run goes on.
  const sunX = 1050 - world.distance * 0.12;
  const sunY = 180 + world.distance * 0.06;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(255, 200, 110, 0.85)');
  glow.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
  // Stars come out as night falls in the woods stage.
  if (world.stage === 'woods' || world.stage === 'kitchen') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let i = 0; i < 40; i += 1) {
      const sx = (i * 173) % VIEW.width;
      const sy = (i * 97) % 220;
      const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * 2 + i));
      ctx.globalAlpha = twinkle * (world.stage === 'woods' ? 0.9 : 0.4);
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
}

function drawBackdrop(ctx, world, time) {
  const offset = world.distance * 40; // world scroll in pixels
  // Far hills.
  ctx.fillStyle = '#33254a';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW.width; x += 80) {
    ctx.lineTo(x, GROUND_Y - 90 - Math.sin((x + offset * 0.2) * 0.004) * 46);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // The barn, once, in the farmyard.
  if (world.distance < 420) {
    drawBarn(ctx, 880 - offset * 0.35, GROUND_Y, 1);
  }
  // Trees drift by at mid distance; they thicken near the woods.
  const treeGap = world.stage === 'woods' ? 190 : 320;
  const firstTree = 240 - (offset * 0.5) % treeGap;
  for (let x = firstTree; x < VIEW.width + 120; x += treeGap) {
    drawTree(ctx, x, GROUND_Y + 2, 0.9 + ((x * 7) % 10) / 28, time);
  }
  // The woods themselves: a dark wall of trees at the end of the track.
  const remaining = TRACK_METRES - world.distance;
  if (remaining < 260) {
    const wallX = VIEW.width - (260 - remaining) * 2.4;
    ctx.fillStyle = '#141f12';
    for (let i = 0; i < 8; i += 1) {
      const tx = wallX + i * 46;
      ctx.beginPath();
      ctx.moveTo(tx, GROUND_Y);
      ctx.lineTo(tx + 23, GROUND_Y - 260 - (i % 3) * 40);
      ctx.lineTo(tx + 46, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawGround(ctx, world, time) {
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
  // Grass tufts and fallen leaves scrolling past.
  const offset = world.distance * 40;
  ctx.strokeStyle = '#7a8c3f';
  ctx.lineWidth = 2;
  for (let x = 40 - (offset % 90); x < VIEW.width; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 26);
    ctx.lineTo(x - 5, GROUND_Y + 12);
    ctx.moveTo(x + 8, GROUND_Y + 28);
    ctx.lineTo(x + 12, GROUND_Y + 14);
    ctx.stroke();
  }
  ctx.fillStyle = '#c96a1e';
  for (let i = 0; i < 8; i += 1) {
    const lx = ((i * 211 + offset * 1.4) % (VIEW.width + 40)) - 20;
    const ly = GROUND_Y + 44 + ((i * 37) % 56);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(i + time * 0.2);
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }
}

function drawEntities(ctx, world, time) {
  for (const e of world.entities) {
    if (e.kind === KIND_FENCE) drawFence(ctx, e.x, GROUND_Y, 46, 52);
    if (e.kind === KIND_HAYSTACK) drawHaystack(ctx, e.x, GROUND_Y, 70, 68);
    if (e.kind === KIND_OVEN) drawOven(ctx, e.x, GROUND_Y, 76, 72, time);
    if (e.kind === KIND_KNIFE_LOW) drawKnife(ctx, e.x + 28, GROUND_Y - 9, e.angle);
    if (e.kind === KIND_KNIFE_HIGH) drawKnife(ctx, e.x + 28, GROUND_Y - 39, e.angle);
    if (e.kind === KIND_CORN) drawCorn(ctx, e.x + 12, GROUND_Y - 50, time);
    if (e.kind === KIND_PUMPKIN) drawPumpkin(ctx, e.x + 15, GROUND_Y - 16, time);
  }
}

function drawFarmerChase(ctx, world, time) {
  const farmerX = world.turkey.x - world.farmerGap - 30;
  drawFarmer(ctx, farmerX, GROUND_Y, world.runPhase * 0.9, time);
  // A red warning wash creeps in when the farmer is nearly on the turkey.
  if (world.farmerGap < 110 && !world.over) {
    const danger = (110 - world.farmerGap) / 110;
    const pulse = 0.1 + danger * 0.12 * (0.6 + 0.4 * Math.sin(time * 8));
    const gradient = ctx.createLinearGradient(0, 0, 220, 0);
    gradient.addColorStop(0, `rgba(184, 58, 42, ${pulse})`);
    gradient.addColorStop(1, 'rgba(184, 58, 42, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 220, VIEW.height);
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life * 1.6);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

// --- HUD --------------------------------------------------------------------

function drawHud(ctx, world) {
  // Top bar.
  ctx.fillStyle = 'rgba(20, 12, 30, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, 64);
  ctx.fillStyle = '#f2e8d5';
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 24, 42);
  // Distance progress: farm on the left, woods on the right.
  const barX = 420;
  const barW = 440;
  const progress = Math.min(1, world.distance / TRACK_METRES);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(barX, 24, barW, 14);
  ctx.fillStyle = '#e07b39';
  ctx.fillRect(barX, 24, barW * progress, 14);
  ctx.strokeStyle = '#f2e8d5';
  ctx.lineWidth = 2;
  ctx.strokeRect(barX, 24, barW, 14);
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FARM', barX - 34, 38);
  ctx.fillText('WOODS', barX + barW + 40, 38);
  ctx.fillText(`${Math.floor(world.distance)} m / ${TRACK_METRES} m`, barX + barW / 2, 60);
  // Turkey marker on the progress bar.
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.arc(barX + barW * progress, 31, 8, 0, Math.PI * 2);
  ctx.fill();
  // Lives as little turkey heads.
  ctx.textAlign = 'right';
  for (let i = 0; i < 3; i += 1) {
    const lx = 1060 + i * 40;
    ctx.globalAlpha = i < world.lives ? 1 : 0.25;
    ctx.fillStyle = '#d9a066';
    ctx.beginPath();
    ctx.arc(lx, 32, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b83a2a';
    ctx.beginPath();
    ctx.ellipse(lx + 4, 42, 3, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Farmer gap meter: how close the farmer is.
  const gapRatio = world.farmerGap / 320;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(24, 76, 200, 10);
  ctx.fillStyle = gapRatio > 0.45 ? '#7a8c3f' : gapRatio > 0.2 ? '#e07b39' : '#b83a2a';
  ctx.fillRect(24, 76, 200 * gapRatio, 10);
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2e8d5';
  ctx.fillText(`FARMER ${Math.max(0, Math.round(world.farmerGap / 8))} m BEHIND`, 24, 106);
  ctx.textAlign = 'right';
  ctx.fillText('SPACE jump · ↓ slide · P pause · M sound', VIEW.width - 24, 106);
}

// --- Title and end screens ----------------------------------------------------

function drawTitle(ctx, world, best, time) {
  ctx.fillStyle = 'rgba(14, 8, 26, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2c230';
  ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
  ctx.fillText('THANKSGIVING', VIEW.width / 2, 180);
  ctx.fillText('NIGHT ESCAPE', VIEW.width / 2, 250);
  ctx.fillStyle = '#f2e8d5';
  ctx.font = '26px "Trebuchet MS", sans-serif';
  ctx.fillText('The farmer wants you for dinner. Run for the woods!', VIEW.width / 2, 300);
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillText('Jump the fences, haystacks and ovens — slide under the flying carving knives.', VIEW.width / 2, 336);
  ctx.fillText('Grab corn to pull ahead, pumpkins to win back a life. Three lives. One night.', VIEW.width / 2, 366);
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  const blink = 0.6 + 0.4 * Math.sin(time * 4);
  ctx.globalAlpha = blink;
  ctx.fillText('Press SPACE or click to run', VIEW.width / 2, 440);
  ctx.globalAlpha = 1;
  ctx.font = '18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#d9c9a8';
  ctx.fillText('SPACE / ↑ / click — jump      ↓ / S — slide      P — pause      M — sound', VIEW.width / 2, 490);
  if (best > 0) {
    ctx.fillStyle = '#f2c230';
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.fillText(`Best escape so far: ${best} points`, VIEW.width / 2, 540);
  }
}

function drawEnd(ctx, world, best) {
  ctx.fillStyle = world.escaped ? 'rgba(20, 40, 18, 0.6)' : 'rgba(40, 8, 10, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  if (world.escaped) {
    ctx.fillStyle = '#f2c230';
    ctx.font = 'bold 68px "Trebuchet MS", sans-serif';
    ctx.fillText('YOU ESCAPED!', VIEW.width / 2, 220);
    ctx.fillStyle = '#f2e8d5';
    ctx.font = '26px "Trebuchet MS", sans-serif';
    ctx.fillText('Safe in the woods — no Thanksgiving dinner tonight.', VIEW.width / 2, 272);
  } else {
    ctx.fillStyle = '#ff7a5e';
    ctx.font = 'bold 68px "Trebuchet MS", sans-serif';
    ctx.fillText('CAUGHT!', VIEW.width / 2, 220);
    ctx.fillStyle = '#f2e8d5';
    ctx.font = '26px "Trebuchet MS", sans-serif';
    ctx.fillText('The farmer got his dinner… this time.', VIEW.width / 2, 272);
  }
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#f2e8d5';
  ctx.fillText(`Score: ${Math.floor(world.score)}`, VIEW.width / 2, 340);
  ctx.font = '22px "Trebuchet MS", sans-serif';
  ctx.fillText(`Distance: ${Math.floor(world.distance)} m of ${TRACK_METRES} m`, VIEW.width / 2, 380);
  if (world.escaped) {
    ctx.fillText(`Lives left: ${world.lives}  ·  Escape bonus included`, VIEW.width / 2, 414);
  }
  if (world.score >= best && world.score > 0) {
    ctx.fillStyle = '#f2c230';
    ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
    ctx.fillText('NEW BEST!', VIEW.width / 2, 458);
  }
  ctx.fillStyle = '#f2e8d5';
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillText('Press R or click to run again', VIEW.width / 2, 520);
}
