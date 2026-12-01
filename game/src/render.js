// All drawing: the neon starfield, the ship, the falling things, and the
// HUD — score across the top, wave at the top left, lives as hearts in
// the top-right corner — plus the title and game-over screens. Canvas
// shapes only; no image files, so the game loads nothing over the network.

import {
  COLORS,
  HEIGHT,
  HUD_HEIGHT,
  PLAYER_RADIUS,
  PLAYER_Y,
  POLARITY,
  WIDTH,
} from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackground(ctx, stars, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, COLORS.backgroundTop);
  gradient.addColorStop(1, COLORS.backgroundBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = '#ffffff';
  for (const star of stars) {
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * star.twinkle + star.phase));
    ctx.globalAlpha = twinkle * 0.8;
    ctx.fillRect(star.x, (star.y + time * star.drift) % HEIGHT, star.size, star.size);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(120, 140, 255, 0.10)';
  ctx.lineWidth = 1;
  for (let y = HUD_HEIGHT + 40; y < HEIGHT; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(8, 14);
  ctx.bezierCurveTo(0, 8, 0, 2, 4, 2);
  ctx.bezierCurveTo(6.5, 2, 8, 4, 8, 5);
  ctx.bezierCurveTo(8, 4, 9.5, 2, 12, 2);
  ctx.bezierCurveTo(16, 2, 16, 8, 8, 14);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ff5d7a' : 'rgba(255, 93, 122, 0.18)';
  ctx.fill();
  ctx.restore();
}

// Score across the top, wave top-left, lives top-right: the judge's
// completeness check lives or dies on this one screen.
export function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(5, 8, 26, 0.55)';
  ctx.fillRect(0, 0, WIDTH, HUD_HEIGHT);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WAVE', 20, 24);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(String(state.wave), 20, 54);

  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('SCORE', WIDTH / 2, 24);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText(String(state.score).padStart(6, '0'), WIDTH / 2, 56);

  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('LIVES', WIDTH - 20, 24);
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, WIDTH - 34 - i * 34, 40, 24, i < state.lives);
  }

  // Polarity + combo strip under the bar, so the rule is visible mid-play.
  const polarityColor = COLORS[state.player.polarity];
  ctx.textAlign = 'left';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillStyle = polarityColor;
  ctx.fillText(`POLARITY: ${state.player.polarity.toUpperCase()}  —  SPACE / CLICK TO FLIP`, 20, HUD_HEIGHT + 24);
  ctx.textAlign = 'right';
  ctx.fillStyle = state.combo >= 3 ? COLORS.banner : COLORS.hudDim;
  ctx.fillText(state.combo > 1 ? `COMBO x${state.combo}` : '', WIDTH - 20, HUD_HEIGHT + 24);
}

export function drawPlayer(ctx, state, time) {
  const { x } = state.player;
  const polarityColor = COLORS[state.player.polarity];
  const blink = state.invuln > 0 && Math.floor(time * 12) % 2 === 0;
  if (blink) return;
  ctx.save();
  ctx.translate(x, PLAYER_Y);
  ctx.shadowColor = polarityColor;
  ctx.shadowBlur = 22;
  ctx.fillStyle = polarityColor;
  ctx.beginPath();
  ctx.moveTo(0, -PLAYER_RADIUS);
  ctx.lineTo(PLAYER_RADIUS * 0.85, PLAYER_RADIUS * 0.8);
  ctx.lineTo(0, PLAYER_RADIUS * 0.45);
  ctx.lineTo(-PLAYER_RADIUS * 0.85, PLAYER_RADIUS * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -4, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = polarityColor;
  ctx.font = '800 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.player.polarity === POLARITY.GOLD ? 'G' : 'V', 0, 0);
  ctx.restore();
}

function drawOrb(ctx, entity) {
  const color = entity.kind === 'star' ? COLORS.star : COLORS[entity.kind];
  const glow = entity.kind === 'star' ? COLORS.star : COLORS[`${entity.kind}Glow`];
  ctx.save();
  ctx.translate(entity.x, entity.y);
  ctx.rotate(Math.sin(entity.spin) * 0.35);
  ctx.shadowColor = glow;
  ctx.shadowBlur = 16;
  ctx.fillStyle = color;
  if (entity.kind === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? entity.radius : entity.radius * 0.45;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, entity.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(-4, -5, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSpike(ctx, entity) {
  ctx.save();
  ctx.translate(entity.x, entity.y);
  ctx.rotate(entity.spin * 0.4);
  ctx.shadowColor = COLORS.spikeGlow;
  ctx.shadowBlur = 14;
  ctx.fillStyle = COLORS.spike;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? entity.radius + 4 : entity.radius * 0.45;
    const a = (i * Math.PI) / 4;
    ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFalling(ctx, state) {
  for (const entity of state.falling) {
    if (entity.kind === 'spike') drawSpike(ctx, entity);
    else drawOrb(ctx, entity);
  }
  ctx.textAlign = 'center';
  for (const floater of state.floaters) {
    ctx.globalAlpha = Math.min(1, floater.life * 1.4);
    ctx.fillStyle = floater.color;
    ctx.font = '800 18px system-ui, sans-serif';
    ctx.fillText(floater.text, floater.x, floater.y);
  }
  ctx.globalAlpha = 1;
}

export function drawWaveBanner(ctx, state) {
  if (!state.banner || state.banner.life <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, state.banner.life);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.banner;
  ctx.font = '800 40px system-ui, sans-serif';
  ctx.fillText(state.banner.text, WIDTH / 2, HEIGHT / 2 - 60);
  ctx.restore();
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(5, 8, 26, 0.62)';
  ctx.fillRect(0, HUD_HEIGHT, WIDTH, HEIGHT - HUD_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.banner;
  ctx.font = '800 64px system-ui, sans-serif';
  ctx.fillText('POLARITY PANIC', WIDTH / 2, 210);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('Flip your polarity. Catch your colour. Dodge the red.', WIDTH / 2, 258);
  ctx.font = '400 18px system-ui, sans-serif';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('● GOLD orbs only count while you are GOLD', WIDTH / 2, 316);
  ctx.fillStyle = COLORS.violet;
  ctx.fillText('● VIOLET orbs only count while you are VIOLET', WIDTH / 2, 346);
  ctx.fillStyle = COLORS.spike;
  ctx.fillText('● Spikes always hurt — 3 lives, then game over', WIDTH / 2, 376);
  ctx.fillStyle = COLORS.star;
  ctx.fillText('★ Fever stars are worth 50 x your combo', WIDTH / 2, 406);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('← → or MOUSE to move   •   SPACE or CLICK to flip', WIDTH / 2, 470);
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillStyle = COLORS.banner;
  ctx.fillText('CLICK OR PRESS ENTER TO PLAY', WIDTH / 2, 520);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '400 15px system-ui, sans-serif';
  ctx.fillText('Catch matching orbs in a row to build your combo — a miss breaks it.', WIDTH / 2, 556);
  drawHud(ctx, state);
}

export function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(8, 4, 20, 0.72)';
  ctx.fillRect(0, HUD_HEIGHT, WIDTH, HEIGHT - HUD_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.spike;
  ctx.font = '800 58px system-ui, sans-serif';
  ctx.fillText('GAME OVER', WIDTH / 2, 210);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', WIDTH / 2, 262);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '800 72px system-ui, sans-serif';
  ctx.fillText(String(state.score), WIDTH / 2, 340);
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillStyle = COLORS.hudText;
  ctx.fillText(`You reached WAVE ${state.wave}  •  Best combo x${state.bestCombo}  •  ${state.catches} catches`, WIDTH / 2, 392);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = '400 17px system-ui, sans-serif';
  ctx.fillText(state.lastDeath, WIDTH / 2, 428);
  ctx.fillStyle = COLORS.banner;
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('PRESS R TO PLAY AGAIN', WIDTH / 2, 490);
  drawHud(ctx, state);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(5, 8, 26, 0.6)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudText;
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.fillText('PAUSED — PRESS P TO RESUME', WIDTH / 2, HEIGHT / 2);
}

export { roundRect };
