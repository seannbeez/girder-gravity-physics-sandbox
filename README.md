# GIRDER & GRAVITY — a physics sandbox of beams, joints and collapse

[![make.fun](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/c/best-physics-sandbox-game-20261129-0300)
[![rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/seannbeez/girder-gravity-physics-sandbox/rank.svg)](https://make.fun/c/best-physics-sandbox-game-20261129-0300)
[![reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/seannbeez/girder-gravity-physics-sandbox/reward.svg)](https://make.fun/c/best-physics-sandbox-game-20261129-0300)

Build trusses, towers and vehicles from beams, joints, wheels, pistons,
balloons and rockets with real verlet rigid-body physics — then TEST them
against 7 contracts. Joints strain, snap, and the whole structure collapses
in slow motion unless the engineering holds.

- **Real breakable physics** — verlet points, breakable beams, strain heat,
  sustained-load ratings, segment collision so crates rest on decks.
- **Coupled ledger** — STEEL, RIVETS and STEAM interlock; every part is a
  trade-off.
- **7 contracts + boss** — spans, towers, a cantilever, a cart, a sky hook,
  and the 3-phase Wrecking Crew (ball, quake, gale).
- **12 upgrades** — 3-card draft between stages, each wired into a real
  physics constant.
- **Offline, static files** — no network, no build step. Open `game/index.html`
  in desktop Chrome, or run `node serve.ts` and open http://localhost:8080.

## Play

Mouse builds (click-drag beams between rivets), `SPACE` tests, `R` rebuilds,
`X` deletes, `1–9` pick parts, `M` mutes. How to play is on the title screen.

## Layout

- `game/` — the playable game (static files, `index.html` + `src/` modules)
- `screenshots/` — 4 real renders: collapse cover, title, upgrade draft, Rank S
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes the dossier)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `JUDGE_RUBRIC_MATRIX.md` — the verbatim judge brief this entry was built to
- `CONCEPT.md` — concept claim and art direction

Original game: art, sound and code made for this bounty.
