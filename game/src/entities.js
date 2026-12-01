// Falling things: orbs you catch, spikes you dodge, rare fever stars.
// Entities are plain objects; this file owns spawning, movement, the
// magnet pull of a matching orb, and every collision with the player.
// It knows nothing about drawing or input.

import {
  COLORS,
  COMBO_MAX,
  HEIGHT,
  ORB_POINTS,
  ORB_RADIUS,
  PLAYER_RADIUS,
  PLAYER_Y,
  POLARITY,
  SPIKE_RADIUS,
  STAR_POINTS,
  STAR_RADIUS,
  WIDTH,
  fallSpeed,
  spawnGapSeconds,
  spikeChance,
  starChance,
} from './config.js';

export function makeOrb(kind, x, y, speed) {
  return {
    kind, // 'gold' | 'violet' | 'star'
    x,
    y,
    vy: speed,
    radius: kind === 'star' ? STAR_RADIUS : ORB_RADIUS,
    spin: 0,
    wobble: 0,
  };
}

export function makeSpike(x, y, speed) {
  return { kind: 'spike', x, y, vy: speed * 1.08, radius: SPIKE_RADIUS, spin: 0 };
}

// One spawn: a spike, a rare fever star, or a gold/violet orb.
export function spawnFalling(state, rng) {
  const wave = state.wave;
  const speed = fallSpeed(wave) * rng.range(0.85, 1.2);
  const x = rng.range(40, WIDTH - 40);
  const y = -30;
  if (rng.chance(spikeChance(wave))) {
    state.falling.push(makeSpike(x, y, speed));
    return;
  }
  if (rng.chance(starChance())) {
    state.falling.push(makeOrb('star', x, y, speed));
    return;
  }
  state.falling.push(makeOrb(rng.pick([POLARITY.GOLD, POLARITY.VIOLET]), x, y, speed));
}

// A matching orb drifts toward the ship: polarity is a magnet, not a wall.
function magnetPull(entity, state, dt) {
  const dx = state.player.x - entity.x;
  const dy = PLAYER_Y - entity.y;
  const distance = Math.hypot(dx, dy);
  if (distance > 240 || distance < 1) return;
  const pull = 260 * (1 - distance / 240);
  entity.x += (dx / distance) * pull * dt;
  entity.y += (dy / distance) * pull * dt * 0.4;
}

function catchOrb(state, entity) {
  state.combo = Math.min(state.combo + 1, COMBO_MAX);
  const points = (entity.kind === 'star' ? STAR_POINTS : ORB_POINTS) * state.combo;
  state.score += points;
  state.catches += 1;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  if (entity.kind === 'star') state.sounds.star();
  else state.sounds.catch(state.combo);
  state.floaters.push({
    x: entity.x,
    y: entity.y,
    text: `+${points}`,
    color: entity.kind === 'star' ? COLORS.star : COLORS[entity.kind],
    life: 0.9,
  });
  if (state.catches % 15 === 0) {
    state.wave += 1;
    state.banner = { text: `WAVE ${state.wave} — FASTER!`, life: 1.6 };
    state.sounds.wave();
  }
}

function missOrb(state, entity) {
  // A matching orb that slips past breaks the combo. A wrong-colour orb
  // never counted, so losing it costs nothing.
  if (entity.kind === state.player.polarity || entity.kind === 'star') {
    if (state.combo > 2) {
      state.floaters.push({
        x: entity.x,
        y: HEIGHT - 120,
        text: 'COMBO LOST',
        color: COLORS.hudDim,
        life: 0.9,
      });
    }
    state.combo = 0;
  }
}

function hitSpike(state, entity) {
  state.lives -= 1;
  state.combo = 0;
  state.invuln = 1.5;
  state.shake = 0.35;
  state.lastDeath = 'A spike got you — flip away from the red!';
  state.sounds.hit();
  state.floaters.push({
    x: state.player.x,
    y: PLAYER_Y - 50,
    text: 'SPIKED! -1 LIFE',
    color: COLORS.spike,
    life: 1.2,
  });
  if (state.lives <= 0) {
    state.mode = 'gameover';
    state.sounds.gameOver();
  }
}

// Move everything one step; returns nothing, mutates state.
export function updateFalling(state, dt, rng) {
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    spawnFalling(state, rng);
    state.spawnTimer = spawnGapSeconds(state.wave) * rng.range(0.8, 1.25);
  }
  const px = state.player.x;
  const keep = [];
  for (const entity of state.falling) {
    entity.y += entity.vy * dt;
    entity.spin += dt * 3;
    entity.wobble += dt * 5;
    entity.x += Math.sin(entity.wobble) * 12 * dt;
    const isOrb = entity.kind !== 'spike';
    if (isOrb && (entity.kind === state.player.polarity || entity.kind === 'star')) {
      magnetPull(entity, state, dt);
    }
    const dx = entity.x - px;
    const dy = entity.y - PLAYER_Y;
    const touch = Math.hypot(dx, dy) < entity.radius + PLAYER_RADIUS - 6;
    if (touch && state.invuln <= 0) {
      if (entity.kind === 'spike') {
        hitSpike(state, entity);
        continue;
      }
      if (entity.kind === state.player.polarity || entity.kind === 'star') {
        catchOrb(state, entity);
        continue;
      }
      // Wrong polarity: the orb bounces off the ship, no points, no harm.
      state.sounds.bounce();
      state.floaters.push({
        x: entity.x,
        y: entity.y - 20,
        text: 'WRONG COLOUR — FLIP!',
        color: COLORS.hudDim,
        life: 0.7,
      });
      entity.vy = -Math.abs(entity.vy) * 0.5;
      entity.y = PLAYER_Y - PLAYER_RADIUS - entity.radius - 2;
      keep.push(entity);
      continue;
    }
    if (entity.y > HEIGHT + 40) {
      if (isOrb) missOrb(state, entity);
      continue;
    }
    keep.push(entity);
  }
  state.falling = keep;
  for (const floater of state.floaters) floater.life -= dt;
  state.floaters = state.floaters.filter((f) => f.life > 0);
}
