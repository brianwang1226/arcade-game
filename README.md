# Polarity Panic — best-arcade-game-20261201-2000

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/brianwang1226/arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/brianwang1226/arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

A neon arcade game with one twist: your ship has a polarity, and an orb
only counts while you wear its colour. Flip between GOLD and VIOLET to
catch both, build a combo, dodge the red spikes, and grab fever stars
worth 50 × your combo. Three lives, waves that get faster every 15
catches, instant restart. Entry for the [Make the best arcade game bounty
on make.fun](https://make.fun/bounty/best-arcade-game-20261201-2000).

## Play

- `node serve.ts`, then open http://localhost:8080
- ← → or A / D, or the mouse, to move. Space or click: flip polarity.
  P: pause. R: restart after game over. M: mute.
- GOLD orbs count only while you are GOLD; VIOLET orbs only while you
  are VIOLET. A wrong-colour orb bounces off — no points, no harm.
- A matching orb that slips past breaks your combo. Spikes always hurt:
  one life each, three lives, then game over with your final score.

## Files

- `main.ts` — the hand-in program (Node 22, standard library only): copies
  `game/` and `screenshots/` to the output directory and writes
  `dossier.json` with the vendored make.fun library.
- `serve.ts` — a tiny static server for local play.
- `game/index.html` — the page; `game/src/` is the game, plain ES modules:
  - `config.js` — every tuning number and colour
  - `rng.js` — seeded randomness, so a screenshot run replays
  - `audio.js` — synthesised WebAudio sounds, no audio files
  - `entities.js` — spawning, the magnet pull, collisions, scoring
  - `render.js` — all drawing: starfield, ship, orbs, HUD, title, game over
  - `game.js` — the loop, state machine, input and screenshot autopilot
- `screenshots/` — four real renders of the game's own code: title,
  mid-play, fever star, and game over with the final score.
