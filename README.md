[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/cnboy999/makefun-turkey-game-20261128/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/cnboy999/makefun-turkey-game-20261128/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Bounty: https://make.fun/bounty/turkey-run-game-01

# Thanksgiving Night Escape

A turkey is on the menu tonight — unless it can outrun the farmer. A complete,
original side-scrolling escape game that plays offline in a desktop browser:
no libraries, no network, no copied assets. Every pixel is drawn in code and
every sound is synthesised live with the Web Audio API.

## The escape

One farmyard, one farmer, one night, 1,500 metres to the woods:

- **Run** — the turkey runs on its own; you jump and slide. Jump the fences,
  haystacks and ovens; slide under the carving knives flying at head height.
- **The farmer chases** — every hit drags him closer, every corn cob pushes
  him back. If he catches up, dinner is served.
- **Three lives, three stages** — the farmyard, the barn and kitchen (ovens
  and knives join in), then the woods as night falls and the stars come out.
- **Pickups** — corn for score and breathing room, pumpkins to win back a life.
- **Reach the woods to escape** — with a bonus for every life still standing.

## Controls

- **Space / ↑ / W / click** — jump
- **↓ / S / right-click** — slide
- **P** — pause · **M** — sound on/off · **R** — run again after the end

## Play it

```sh
node serve.ts   # then open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.
