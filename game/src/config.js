// Polarity Panic — every tuning number and colour in one place.
// The player flips between GOLD and VIOLET polarity. An orb is only
// catchable while the ship wears its colour; a spike hurts in either.

export const WIDTH = 960;
export const HEIGHT = 640;
export const HUD_HEIGHT = 64;

export const PLAYER_Y = HEIGHT - 84;
export const PLAYER_RADIUS = 26;
export const PLAYER_SPEED = 560; // px per second, keyboard
export const PLAYER_MOUSE_SPEED = 26; // px per frame toward the pointer

export const ORB_RADIUS = 15;
export const SPIKE_RADIUS = 17;
export const STAR_RADIUS = 19;

export const START_LIVES = 3;
export const CATCHES_PER_WAVE = 15;
export const COMBO_MAX = 8;
export const ORB_POINTS = 10;
export const STAR_POINTS = 50;
export const INVULN_SECONDS = 1.5;

// Fall speed grows with the wave; spawn gap shrinks with the wave.
export function fallSpeed(wave) {
  return 150 + wave * 26;
}
export function spawnGapSeconds(wave) {
  return Math.max(0.34, 0.85 - wave * 0.055);
}
// Chance a spawn is a spike (the rest split gold / violet, star rare).
export function spikeChance(wave) {
  return Math.min(0.42, 0.16 + wave * 0.03);
}
export function starChance() {
  return 0.045;
}

export const COLORS = {
  gold: '#ffc93c',
  goldGlow: '#ff9d00',
  violet: '#b678ff',
  violetGlow: '#7b2fff',
  spike: '#ff4d5e',
  spikeGlow: '#c2102b',
  star: '#7df9ff',
  ship: '#f2f6ff',
  backgroundTop: '#0b1030',
  backgroundBottom: '#1c0b33',
  hudText: '#ffffff',
  hudDim: '#9fb2ff',
  banner: '#ffe45e',
};

export const POLARITY = { GOLD: 'gold', VIOLET: 'violet' };
export const OTHER_POLARITY = { gold: 'violet', violet: 'gold' };
