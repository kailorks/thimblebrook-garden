# thimblebrook-garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/kailorks/thimblebrook-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/kailorks/thimblebrook-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Thimblebrook** is a three-season kitchen-garden game for the desktop browser, played with keyboard and mouse. Till six raised beds, sow nine crops that pay off on different schedules (three-day radishes, regrowing tomatoes and strawberries, twelve-day pumpkins), and keep the soil damp: moisture carries from one day to the next, rain soaks every bed, heatwaves dry them fast, and three dry nights wilt a plant. Sell at Mossgate Market (the crop in demand this week pays ×1.5), compost tired soil for better stars, and fill each season's fair order before day 28.

Made for the make.fun bounty [Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200). All art is drawn in code on a canvas and every sound is synthesised with Web Audio: no libraries, no assets, no network.

![Summer in Thimblebrook](screenshots/1-summer-watering.jpg)

## Controls

| Input | Action |
| --- | --- |
| WASD / arrows | walk the garden paths |
| Click a tile | walk there and use the tool in hand |
| 1–5 or mouse wheel | hoe, watering can, seed pouch, compost, basket |
| Q / E | choose which seed to sow |
| Space | use the tool on the tile in front of you |
| Well · cart · cottage door | refill the can · market (M) · sleep (N) |

## Run it

```sh
node tools/serve.mjs        # then open http://localhost:8080
node tools/shoot.mjs        # retake the screenshots (headless Chrome)
MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: game/, screenshots/ and dossier.json
```

## Layout

- `game/src/logic/`: the rules (crops, calendar and weather, soil and growth, tools, inventory, market, fair orders, the day's flow)
- `game/src/render/`: the painters (world, beds, crops, gardener, HUD, overlays, particles)
- `game/src/scenes.js`: the screenshot scenes, built from the game's own rules
- `main.ts`: copies the game and screenshots to the output and writes the dossier

---

<sub>Entered on [make.fun](https://make.fun/?ref=ys7972mt&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
