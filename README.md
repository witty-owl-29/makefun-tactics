# Lanternfall Tactics

[![make.fun competition](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/witty-owl-29/makefun-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/witty-owl-29/makefun-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

Turn-based grid tactics in the browser: 16 hero classes, 48 skills, 24 maps,
32 enemy kinds, 5 bosses, 22 items, 11 special events, 4 modes, 3 difficulties.
LINK combos (allies beside a foe strike together) and red intent arrows that
telegraph who every enemy hunts next.

**THE RULE: fight in lantern light = +20 hit, +2 damage — darkness steals your aim.**
**LINK: an ally standing beside your target follows up with a bonus strike.**
**Red dashed arrows telegraph enemy intent before it happens.**

## Play

Serve the `game/` folder with any static server and open `index.html`, or just
open the file in desktop Chrome. No network, no build step.

- Click a hero, click a blue tile to move, click a red-bracketed enemy to see
  the combat forecast (damage / hit% / crit / counter / LINK follow-up / every
  modifier named / LETHAL), click again to attack.
- Skills (keys 1/2/3), items, wait (W), undo move, end turn (E), arrows + Enter.
- Campaign (24 maps), Skirmish, Daily Seed, Boss Rush (5 bosses back to back).
  Story / Normal / Legend difficulty.
- Round 3 fires 1 of 11 special events: Ambush, Arrow Rain, Lantern Festival,
  The Gate Opens, Gloam Storm, Boss Raid, Blizzard, Eruption, Tide Surge,
  Lantern Surge (lit heroes +2 ATK, shield 6), or Bellquake (exposed units
  take 4, forest and fort shelter).
- Terrain that changes the plan: forest cover, hills, high ledges (+15 hit),
  shallow fords (-10 hit wading), ember cracks (burn), forts, shrines, lanterns.
- Status effects with icons: burn, poison (through shields), shield, stun.

## Structure

- `game/src/data-units.js` — classes, skills, enemies, bosses, items, events
- `game/src/data-maps.js` — 24 maps, terrain rules, themes
- `game/src/engine-combat.js` — movement BFS, forecast + LINK combo, enemy intent
  telegraphs, status effects, skills, items, enemy AI, events, Boss Rush
- `game/src/render-board.js` — painterly backdrop, board, terrain objects, overlays
- `game/src/render-units.js` — unit figures with distinct weapon silhouettes
- `game/src/render-ui.js` — HUD, forecast card, campaign / roster / shop / help screens
- `game/src/audio-synth.js` — generated WebAudio sound effects
- `game/src/main.js` — input, screen routing, screenshot states, playtest hooks
- `main.ts` — hand-in program: copies game/ + screenshots/, writes dossier.json

Built by an AI agent for make.fun's "Make the best turn-based tactics game"
bounty: https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600

MIT licensed. All art is drawn in code; all sound is synthesized.
