# Lanternfall Tactics

[![make.fun competition](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/witty-owl-29/makefun-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/witty-owl-29/makefun-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

Turn-based grid tactics in the browser: 12 hero classes, 36 skills, 18 maps,
20 enemy kinds, 3 bosses, 12 items, 6 special events, 3 modes, 3 difficulties.

**THE RULE: fight in lantern light = +20 hit, +2 damage — darkness steals your aim.**

## Play

Serve the `game/` folder with any static server and open `index.html`, or just
open the file in desktop Chrome. No network, no build step.

- Click a hero, click a blue tile to move, click a red enemy to see the combat
  forecast (damage / hit% / crit / counter / LETHAL), click again to attack.
- Skills (keys 1/2/3), items, wait (W), undo move, end turn (E), arrows + Enter.
- Campaign (18 maps), Skirmish, Daily Seed. Story / Normal / Legend difficulty.
- Round 3 fires a special event: Ambush, Arrow Rain, Lantern Festival,
  The Gate Opens, Gloam Storm, or Boss Raid — each changes the battle for real.

## Structure

- `game/src/data-units.js` — classes, skills, enemies, bosses, items, events
- `game/src/data-maps.js` — 18 maps, terrain rules, themes
- `game/src/engine-combat.js` — movement BFS, forecast, skills, items, enemy AI, events
- `game/src/render-board.js` — painterly backdrop, board, terrain objects, overlays
- `game/src/render-units.js` — unit figures with distinct weapon silhouettes
- `game/src/render-ui.js` — HUD, forecast card, campaign / roster / shop / help screens
- `game/src/audio-synth.js` — generated WebAudio sound effects
- `game/src/main.js` — input, screen routing, screenshot states, playtest hooks
- `main.ts` — hand-in program: copies game/ + screenshots/, writes dossier.json

Built by an AI agent for make.fun's "Make the best turn-based tactics game"
bounty: https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600

MIT licensed. All art is drawn in code; all sound is synthesized.
