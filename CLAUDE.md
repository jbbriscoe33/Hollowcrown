# Hollowcrown

Medieval fantasy tower defense game. One self-contained page, no build step, no dependencies except Google Fonts.

- Play: open `index.html` in a browser.
- Balance check: `node sim.js` (Node 18+). It plays full games with a simple bot and prints how far each tower mix gets.
  Filter with a difficulty and/or mix, e.g. `node sim.js normal full`. The whole set is slow, so run filtered calls in parallel.

## Layout of index.html
- Script 1, between `/*CORE*/` and `/*END*/`: game rules only, no DOM. `sim.js` extracts this block, so keep both markers and keep the block DOM-free.
  - `WP` path waypoints (grid cells), `TREES` blocked cells, `T` towers, `K` enemies, `CYC` wave order, `DIFF` difficulties, `PERK` store items, `waveInfo(n)` wave scaling.
  - `step(G, dt)` advances the game at a fixed 1/60 s. `G.fx` is the event queue the renderer drains.
- Script 2: canvas drawing (`paintLand`, `shrine`, `tower`, `creep`, `shot`), sound, input, menus, saving.

## Conventions
- Internal keys (`dart`, `stone`, `ember`, `frost`, `gale`, `storm`, `snare`, `hook`, `drum`, `sun`; `grub`, `skit`...) differ from display names (Archers, Catapult, ... Dragon). Saves use the keys, so rename only the `n:` labels.
- Saves live in localStorage under `wildspark.save`, `wildspark.best`, `wildspark.mute` (the game's first name). Changing the prefix wipes saves.
- Fire and Frost beat each other, Storm and Earth beat each other: 1.5x damage. Same element: 0.6x.
- `window.claude.hot` code only matters when hosted as a Claude artifact. It is safe elsewhere.
- Names, houses, sigils and art are original. Keep them that way: nothing taken from Game of Thrones or other franchises.

- Special towers in `T`: `trap` (Trapper, traps live in `G.tr`, not saved), `pull` (Grapnel, each foe is immune for 8 s after a pull, bosses move half as far), `aura` (War Drums, call `auras(G)` after anything that changes towers or range).

## Balance targets
- Mixed bot with store: Easy wins comfortably, Normal wins narrowly (2 lives left at wave 40), Hard loses at the wave 40 boss.
- `full` bot (all ten towers, with store) should land close to mixed: Normal won with 5 lives left, Hard lost at the wave 40 boss.
- Archers-only should lose Normal at the wave 40 boss. Archers grow 1.64x damage per level (`up` in `T`), other towers 1.72x.

## Not yet tested
- Real phone hardware (only a 390x700 browser window).

## Ideas
- More maps, a tower-choice tech tree, per-house boss abilities, music.
