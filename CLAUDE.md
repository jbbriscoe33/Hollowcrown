# Dreadkeep Defense

Called Hollowcrown until the user asked for a name that says what the game is. The repository, its links and the save prefix keep their old names on purpose: renaming the repository would break the players' link.

Dark fantasy tower defense game. One self-contained page, no build step, no dependencies except Google Fonts.

- Play: open `index.html` in a browser.
- Balance check: `node sim.js` (Node 18+). It plays full games with a simple bot and prints how far each tower mix gets.
  Put `MAP=1` in front of either tool to play the second level.
  Filter with a difficulty and/or mix, e.g. `node sim.js normal full`. The whole set is slow, so run filtered calls in parallel.

- Difficulty check: `node search.js normal 60 1` (difficulty, seconds, seed) tries random strategies and improves the best ones. The `sim.js` bot plays far worse than the user, so judge difficulty with this one.

## Layout of index.html
- Script 1, between `/*CORE*/` and `/*END*/`: game rules only, no DOM. `sim.js` extracts this block, so keep both markers and keep the block DOM-free.
  - `MAPS` the levels: `ways` (one road per gate, in grid cells), `trees` (blocked cells), `hp` (enemy health factor). `setMap(i)` fills `MAP`, `WAYS`, `SEG`, `PLEN`, `BLOCK`, `TREES`, and `newGame(diff, map)` and `unpack()` call it, so the last game made or loaded decides the level. A foe's road is `c.ln`: always pass it, `at(d, fly, ln)` (forgetting it in `foe()` once made half of Emberwood's enemies face the wrong way). Roads of one level must be equally long and share their last stretch, which starts at `JOIN`.
  - `T` towers, `K` enemies, `CYC` wave order, `DIFF` difficulties, `PERK` store items, `waveInfo(n)` wave scaling.
  - `step(G, dt)` advances the game at a fixed 1/60 s. `G.fx` is the event queue the renderer drains.
- Script 2: `View3`, the 3D view. Plain WebGL2, no library. It only reads game state.
  - One board cell = 1 unit, x right, z down the board, y up. Models are built every frame from primitives with `b(shape, x,y,z, sx,sy,sz, color, ry,rx,rz)` and `push/tr/ry/pop`, then drawn instanced: `model()` towers, `foe()` enemies, `castle()`, `scenery()` (static, built once), `effects()`.
  - Tone is dark fantasy: moonlit and magical, jewel colors (violet, teal, gold, deep wine) over cold stone, with skulls and graves as accents. Not childish (no bubblegum pink, no spotted toadstools) and not murky: the user found the all-ash version too dark to look at. `dim()` lightly drains unlit model colors except those in `LIVID`. Props: `skull`, `bones`, `stone`, `pike`, `cage`, `gallows`, `shroud`, `impaled`, `ribs`, `raven`, `skeleton`, and the magic ones `crystal`, `shroom`, `rune`, `bloom` (they register in `GLIM` so `life()` makes them glow), `isle` (floating ruins) and the portal in the gate.
  - Enemies are sculpted: `sculpts()` blends soft volumes (`cap`, `egg`, `smn`) and skins them with `net()` into meshes 13 and up (`UPL`, `TORSO`, `FACE`, `HOUND`, `ROBE`...). Each has a light copy at `+LOW`, used at normal zoom (`far`). Draw them with `m_(material, mesh, ...)`; materials `SKIN` to `RUST` are 32 to 38 and drawn in `FI`. `limb()` is a two-segment limb, `walk()` the legs, `boss()` the three bosses. The user wants enemies realistic, so no round cartoon bodies.
  - Towers and castle: `extras()` builds their own meshes, ids 51 and up (`SHAFT` round tower, `CORB`/`SQTOP` battlements, `FLARE` slate cap, `ARCH`, `POT`, `BOULD`, `TUSK`, `RING`, `WINGM`, `DBODY`/`DHEAD` dragon, `HEART`...), with no light copies. `crease()` smooths soft edges and keeps hard ones. Helpers: `log()` round timber, `win2()` framed window, `fighter()` + `arm()` hooded men, `bow()`. The user wants these realistic too, so no bare boxes for bodies or walls.
  - Plants and props, ids 71 to 75, also in `extras()`: `PINE`, `LEAFS`, `TREE` (bare gnarled tree), `MCAP`/`MSTEM` mushroom. Materials `GEMS` (40, crystal and ice), `PORT` (41, the gate's vortex), `LIQ` (42, swirling blood and brew), `MOLT` (43, lava under a cooled crust), `FLAGM` (44, cloth that waves in the vertex shader, with mesh `FLAG` 76, pole edge at x 0). Nothing that glows should be one flat color: use these instead of `E()` on a plain box. Leaves (material 4) and rock (6) get snow on top by themselves north of about z 4. Mushrooms stay brown and slate with no spots.
  - Ground is all in `FT`: turf, moss, earth, snow drifts, and paving with rounded slabs. `bump()` uses screen derivatives, so only feed it soft shapes or it shows as pixel blocks; `vf()` is plain noise now. River is `FW`.
  - Sprites go through `glows` and `FG`. The last number picks the kind: 0 glow, 1 snow, 2 + opacity smoke (`puff()`), 4 + seed flame (`flame()`, `tongue()`), 6 + seed rolling fire (`billow()`, dragon breath, fireballs and explosions). `souls` are the wisps that rise from the dead and the green motes when a Night Hag heals.
  - What reads at normal phone zoom is light, ground color and planting, not model detail. `FT` paints plum heather (keep it violet, pink was rejected), violet poison veins around the portal and firelight around the castle. `lit()` drifts moonlit patches over everything. `raised()` is the burst when a tower is built or upgraded.
  - Shadows of moving things are redrawn every other frame (`shN`). `SHu` is the matrix the current shadow map was drawn with.
  - `icon(el,k,lv,p,foe)` also draws enemies: `portrait()` shows the next foe in the side panel on tall wide windows, cached in `faces`.
  - Light changes slowly (`sky()`), so a test shot must set its blend to instant (replace `Math.exp(-dt*.7)` with 0) to show the right hour.
  - Stone, wood, metal, rock and slate get relief in `FI` through the bump height `bh`. `SCALE` (39) is dragon hide.
  - Keep birds overhead to about three (`life()`): the user found more distracting.
  - `icon()` crops each tower picture to its model so it fills the build button. The user wants these large and clear.
  - Surface textures come from the color: `MAT` maps hex colors to stone, wood, metal, leaves, rock or roof tiles, drawn in `FI`. A color not listed is plain.
  - Levels: 0 Frostgate (snow and green, one gate), 1 Emberwood (autumn gold, ash, a river of lava, two gates). `lay()` works out roads, gates, castle spot (`KX`, `KZ`), river, huts and lanterns for `MAP`; `relay()` rebuilds ground and scenery when the level changes. Emberwood mirrors the scenery with `mir()`, recolors plants with `DYE`, has its own light in `EMB`, and shaders switch on `uBio`. The castle is mirrored too, so its gatehouse faces the road. Never hardcode the castle or gate position. Keep Emberwood's grass russet and olive: pure orange drowned the towers.
  - `SKY`/`HOURS` set the light from the last digit of the wave number. Days are silver moonlight, 7 to 9 are dusk and night, and waves ending in 0 (bosses) get the red `blood` palette. `flash` is distant lightning, off with reduced motion.
  - `back` slightly darkens the static scenery (`scenery()`) so the fight stands out. Keep magic props outside the build cells so they are not mistaken for towers. Every palette must stay easy to read on a phone.
  - Scene is drawn in HDR, then `finish()` adds contact shadows, bloom and grading. Anything with glow (`E`, `glow`, `lamp`, hit flash) blows out to white easily, so check it at night too.
  - Brightness: the user has asked for brighter four times. The lift is the `pow(..., .78)` in both `FC` (`finish()`) and `fin()` (detail 0); keep the two alike. Mean phone brightness of the field, of 255, with settled light: day 146, night 143, dawn 130, boss 130. Do not go darker. Raise saturation and contrast along with any lift or it turns milky, and keep blue out of `blood` or the snow turns pink.
  - `RIV` river, `HUTS` village, `LANT` lanterns, `life()` moving scenery. All outside the build cells except lanterns, which stand on road corners.
  - The road is cut into the terrain: `roadY(x,z)` is `RY` (-.13) on it and 0 elsewhere, and `ground()` includes it. Anything standing on the road (foes, thralls, traps, blood) needs that offset. `terrain()` has extra mesh lines at every cell edge for the steep sides. `scenery()` lays the curb blocks. In `FT` the paving runs in courses across the way, from the distance along (`ru`) and across (`rv`) the nearest stretch.
  - Tower looks: the user wants them cool, with a silhouette that reads from above (points, wings, horns, floating parts) and no plain drums or boxes. `TINT` is each tower's light color (plain, path A, path B), `tc` inside `model()`. The base grows for all of them: pinnacles from level 2, glowing runes from 3, drifting shards from 4, gold and a rune halo at 5. Signature parts: dragon-headed Ballista, Storm Spire broken into floating pieces, gargoyle for the Grapnel, reaper over the Charnel House, raven king for the Gibbet, toothed treasure chest for Looters, lodge inside a giant trap for the Trapper.
  - `lit1()` is a light budget per tower: it scales down a tower's glows and lamps above its share. Without it a few high-level towers bleached the field white, worst on snow at night. Keep pale colors out of `TINT`.
  - Shots from towers of level 3 and up leave a trail in `tc` (`shot3()`).
  - Flat pictures on the ground go through `decal()` (mesh `DISC` 83, drawn see-through): `SHOCK` (45) blast wave, `SEAL` (46) rune circle, `CHAR` (47) scorch mark. `seal()` marks builds, upgrades, Rebirth and raised dead, and bosses carry one. Do not add one to every hit, it clutters the map. `JET` (48, `jet()`) is the dragon's breath, one sheet of flame turned to the camera: rows of `billow` looked like popcorn.
  - The dead fall over and sink (`fallen`, `c.fall` in `foe()`), looks only. Enemies are drawn 16% larger than their models (`BIG`), so health bar heights in `draw3()` depend on it.
  - `roll()` in both `LIT` and `FC` keeps bright things in their own color instead of burning to white. Keep the two alike. Boss waves have rising embers instead of snow and an amber light: with more red the snow turns pink.
  - Grass is real blades (`TUFT`, static) plus the ground color; `gust()` sends wind across both. Blades stay off the road and the castle court. Keep them cool green, and check brightness after any change: dark blades cost 4 points.
  - Night waves have northern lights: `aurora()` in `LIT` recolors the light (`uAur`, `a` in `SKY`). It has to replace the light, adding it only made the field white.
  - `uDoom` in `FT` is how far the violet corruption has spread down the road (it grows with the wave number) and whether the court's gold is red (low lives). The castle court is painted in `FT`.
  - `impact()` runs when a shot lands: sparks, frost on the road (`RIME` 49) or a puddle (`GOO` 50). `volley` is last frame's shots.
  - The crystal over the castle is gold and turns red when lives are low.
  - `icon()` has a camera height and angle per tower. After changing a model's height, check that its picture is not cropped at levels 1 and 5.
  - Every tower stands on a carved circle that glows in its element, brighter per level. `cells` (RGBA) carries it to `FT`: red is the build grid, green the glow color (`PAD` overrides the element), blue the level.
  - Haze in `life()` stays around the edges of the field. Over the middle it made everything look milky.
  - Grass is deep green and teal with olive light on it. A lime version looked childish. Fine blades fade out by pixel size (`fd`) or they shimmer on phones.
  - Board is 11 x 15 cells (`ROWS` 15), castle at cell 5,10. The second level puts its castle at 3,11. If the board size changes again, also update: `setEnv` shadow frame, `FT` (`board`, castle firelight), `RIV`, `HUTS`, `LANT`, `ground`, `land`, `scenery`, `castle`, `life`, `ISLES`, `GROUND`, `eyeAt`/`aimCam` centre, and `paintLand`. `unpack()` refunds saved towers that end up on blocked cells.
  - `project()` turns board pixels into screen pixels, `pickAt()` goes the other way. Shaders are `FI` (models) and `FT` (terrain, road, range ring, build grid).
- Script 3: `draw3()` puts health bars, level plates and text on a flat canvas over the 3D one. The older flat view (`paintLand`, `shrine`, `tower`, `creep`, `shot`), sound, input, menus, saving. The flat view is the fallback without WebGL2 or after a lost GPU context, and an option in Decrees, so new towers and enemies need art in both views.
  - `pace()` keeps play smooth: it steps down through `STEPS` (detail and resolution) until frames take 20 ms or less, goes back up if no step helps (battery saver caps at 30), and remembers the step in `wildspark.step`. Decrees has a Graphics button: Auto, Smoothest, Best looks (`wildspark.gfx`). The user found it choppy once: the old rule only reacted below 33 frames a second.
  - Speed rules for `View3`. `b()` and the matrix helpers write into fixed arrays (`Bin`, `pool`), and `M` is changed in place, so keep a copy if you need an old one. `weld()` puts all meshes in one indexed buffer and gives each a light copy at `+NM`, made by `slim()` and used under `SMALL` pixels. `cull()` keeps only the scenery in view and runs when the camera moves. Scenery shadows sit in their own map (`stTex`) and are redrawn only when the light turns. `vn()` reads a noise texture (unit 3, keep it free): use `vs()` where a slope is taken from slow noise. Do not redraw `icons()` on a resize, and do not write to the page every frame (`put()`).
  - `was()` and `glide()` show things between two steps of the rules. New things that move need adding there, or they judder on screens that are not 60 Hz. Screens of 120 Hz and up draw every second time.

- Interface look is the "night lacquer, gold and gems" block at the end of the second `<style>`, layered over the older rules. Panels are smooth: the old noise texture looked like denim. `crest()` draws three Legends over the title. Level plates use gems: gold, then red for path A or blue for path B.

## Conventions
- Internal keys (`dart`, `stone`, `ember`, `frost`, `gale`, `storm`, `snare`, `hook`, `drum`, `sun`, `grave`, `rot`, `blood`, `crow`, `titan`; `grub`, `skit`...) differ from display names (Archers, Catapult, ... Dragon). Saves use the keys, so rename only the `n:` labels.
- Each level has its own save and best scores: `save` and `normal` for level 1, `save2` and `normal2` for level 2 (`slot()`, `bkey()`). `wildspark.map` is the last level picked.
- Saves live in localStorage under `wildspark.save`, `wildspark.best`, `wildspark.mute`, `wildspark.flat` (the game's first name). Changing the prefix wipes saves.
- Fire and Frost beat each other, Storm and Earth beat each other: 1.5x damage. Same element: 0.6x.
- `window.claude.hot` code only matters when hosted as a Claude artifact. It is safe elsewhere.
- Enemies come from public folklore: Draugr, Barghests, Redcaps, Dullahans, Banshees, Night Hags, Trolls, Will-o'-the-Wisps, and as bosses the Erlking, Balor and Koschei (`LORDS`, picked per wave by `lord()`, stored as `c.v`, looks only). Use `foeName(n, w)` for text.
- Names, houses, sigils and art are otherwise original. Keep them that way: nothing taken from Game of Thrones or other franchises.

- Special towers in `T`: `trap` (Trapper, traps live in `G.tr`, not saved), `pull` (Grapnel, each foe is immune for 8 s after a pull, bosses move half as far), `aura` (War Drums, call `auras(G)` after anything that changes towers or range).

- Legends: `sun` (Dragon, burns one foe) and `titan` (Titan, `quake`: hits and staggers every ground foe in range, cannot hit flyers). The Titan model is built from the sculpted enemy parts.

- More legends: `nix` (Phoenix, `hunt`: flies out from its nest at `t.bx,t.by` and burns what it passes, `rescue()` is the Rebirth path), `krak` (Kraken, `grip`: `t.gr` lists foes being held and crushed, frost), `tree` (World Tree, `bless`: `auras()` gives every tower `t.bless`/`t.haste`, a life back every 4 waves, only the best one counts). `wyrm` (World Serpent, `surge()`: runs the whole road from the castle to the gate every 13 s and strikes and stuns each foe once, flyers only within `snap` of its head, bosses at half; `t.sg` is the run and is not saved; on Emberwood it takes the busier road, else they take turns; `one:1` in `T` means only one may be built, see `taken()`). Their meshes are ids 77 to 82; `phoenix()` and `tent()` draw the bird and the arms. The Serpent uses `SSEG` 84, `wyrmBody()` along a list of points and `wyrmHead()`; its run is drawn next to the towers in the main draw. The Rebirth bird is blue-white: a pink one was avoided on purpose.

- Night Hags heal foes near them, but nobody more than once in 1.5 s (`c.hl`). Without that cap a pack bunched up by slows or stuns healed 37% a second and wave 37 could not be killed. Do not remove it. Check waves 7, 17, 27 and 37 against their neighbours after balance changes.

- Later enemies: `kind(n)` swaps the waves ending in 6 and 8 from wave 11 on for `troll` (heals .9% a second unless fire hit it in the last 4 s, `c.sear`) and `wisp` (`free`: slows and ice do nothing, stuns do). Keep the troll's healing low, see the hags.

- Boss powers: `BOSS` and `boss(G,c,dt)` in the rules (the 3D view has its own `boss()` that draws them). The Erlking (`v` 0) calls three weak Barghests at most three times, Balor (1) puts the costliest tower within reach to sleep for 4 s (`t.off`, then `t.im` keeps it safe for 16 s), Koschei (2) falls, lies untouchable for 2.4 s (`c.down`) and rises once at 30% health. Boss health went from 7 to 5.8 to pay for this. Every loop over towers that gives an effect must skip `t.off>0`.

- Damage totals: `credit()` adds to `t.dm`, saved. Witchlight, War Drums and World Tree get the part they added to others. `deals(t)` writes it on the title line in `info()`: a line of its own did not fit the phone panel.

- Music: `tune()` runs each frame and plays `bar()` a little ahead, all oscillators, no files. Mood 0 between waves, 1 in a wave, 2 with a boss. Notes go through four shared filters: one filter per note cost twice the work. Off switch in Decrees, `wildspark.nomusic`. Silent when paused, hidden, muted or in the menu.

- Death towers: `grave` (Charnel House: `crypt()` sends up a thrall of its own every 7 s while a ground foe is short of it, without which upgrades did nothing for it; `reap()` raises the dead as thralls in `G.th`, `thralls()` walks them back up the road; a foe is held 2.5 s at most, then immune 6 s; bosses are never held), `rot` (Plague Cauldron: `rot()` stacks to 5, share of max health, cuts healing by a third; blocking it fully decided whole games), `blood` (Blood Altar: drains all in range, `t.so` counts nearby deaths and is saved), `crow` (Gibbet: `far`, whole map range). Thralls and rot are not saved.
- Sound: `drone()`/`ambient()` is the wind and low hum, silent when muted, paused, in menus or hidden. At 7 lives or fewer `body.dying` adds a red edge and a heartbeat.
- Damage that ticks every frame must not set `c.hit`, or the foe stays white.
- Cheap starters: `sling` (Slingers, `hop` stones bounce) and `pike` (Pikemen, `reach` foes stabbed at once, no projectile). Support: `lamp` (Witchlight, `light()` sets `c.mk` extra damage each step, best one counts) and `loot` (Looters, `looted()` raises gold from nearby deaths; counts bodies in `t.kills`, gold in `t.so`; Black Market sets `t.deal` in `auras()`). The user likes support towers and wanted more early choices.
- Build menu: `CATS` (Weapons, Magic, Support, Death, Legends), one category at a time behind tabs. A new tower must be added there or it has no button. Keys Q W E R T open the five groups, 1 to 6 pick a tower in the open group. A group of five gets the class `five`, six also gets `six`, and its names must stay short (about 10 letters; `s` in `T` is a shorter label for the button). Descriptions must fit two lines on a phone, about 75 letters. The user wants the map to be the focus, so keep this panel small, but the tower icons large.
- `HOME` is the starting camera, worked out by `tilt()` for each screen size: the angle, distance and `TALL` stretch that show the build area (`GROUND`) as large as possible, with every build cell on screen and clear of the status bar. The user has asked twice for a bigger field, so do not give space back to panels.
- In 3D the status bar (`#hud`) floats over the map. On narrow or upright screens the dock has one slot, set by `#dock[data-m]`: `idle` shop and controls, `pick` shop and hint, `sel` chosen tower and controls. All three must be the same height so the map never resizes. The next wave is on the Send button there, and in `#info` on wide screens.
- `PATHS`: two permanent paths per tower, picked when going from level 3 to 4 (`upgrade(G, t, p)`, stored as `t.p` = 0 or 1). `stat()` applies the numbers and exposes the path as `s.q`. Level 4+ towers from old saves have no path and may pick one free with `choose()`. `V(default, A, B)` in `tower()` switches art by path.
- No tower is locked: price is the gate. Any tower and any path can be bought at any wave, and going without cheap towers to save for a big one must be a real risk that pays off if it works. `imp` in `T` is the base for upgrade prices where it differs from `cost`. `unpack()` refunds the old Dragon egg.
- Stuns give 4 s of immunity afterwards, so nothing can be locked in place.

## Workflow
- The user wants finished changes merged to `main`.
- Players use https://jbbriscoe33.github.io/Hollowcrown/ (GitHub Pages, built from `main` a minute or two after each push). After merging, fetch it until it matches `index.html`.
- The older link, https://raw.githack.com/jbbriscoe33/Hollowcrown/main/index.html, may still be in use and keeps its own saves. It can serve an old copy until it is requested a few times, so after merging fetch it until it matches `index.html`.

## Balance targets
- `sim.js` store runs try path A, path B and a mix of both. Targets apply to all three.
- The user has said three times that Normal is too easy. Do not soften it unless asked.
- `DIFF`: enemy health is `hp` for waves 1 to 6, then grows by `up` until wave 18 (`tough()`), so the middle of the game has pressure but an early gamble can still work.
- Emberwood has `hp` 1.18. Without it, it was easier than Frostgate. The targets below hold for both.
- `search.js`: on Normal a few percent of random strategies win and the best end with about 10 lives. On Hard the best die at the wave 40 boss. On Easy a quarter to a third win.
- Mixed bot with store: Easy wins with about 5 lives, Normal loses in the low 30s, Hard around 28. `full` bot: Easy just wins, Normal loses around 28, Hard around 21.
- `rush_sun`, `rush_titan`, `rush_storm`, `rush_blood` + n: build n Archers, then save for the big tower. Use a copy of the bot that upgrades the big tower first. On Normal, 1 or 2 Archers before a Dragon dies by wave 8, 3 by wave 11, 4 gets as far as the mixed bot. 3 or 4 before a Storm Spire can win with lives lost. A Titan behind 4 Archers dies around wave 19 to flyers unless something else covers the air. In the same strategy, Titan and Dragon should reach about the same wave. The World Serpent costs far more and is meant for crowds in the second half: it must not beat a Dragon on bosses or let Hard be won more often. Before its boss penalty and slow `up` it won Hard for half of the best strategies. Since the longer board, 4 Archers before any legend is the least that survives past wave 11.
- Tower values, 5000 gold in one kind next to the same small army: regular towers hold about 8 to 13 times normal health, Winterstone and Catapult 17 to 18. Before they were evened out, the Death towers held 4 to 7 and Winterstone 23. Making weak towers stronger made Normal easier even though few strategies used them, so `up` in `DIFF` rose with it: replay the same strategies on both versions and compare the mean wave.
- Archers-only should lose Normal in the low 30s. Archers grow 1.64x damage per level (`up` in `T`), other towers 1.72x.
- Enemy health gets an extra 1% per wave past 20 to offset the paths.

## Not yet tested
- Real phone hardware (only phone-sized browser windows). 3D frame rate on real GPUs is unmeasured: tests ran in software rendering.

## Ideas
- A third level, a Bell Tower (support: rings and stuns foes near the castle), tips for a first game.
- Tried and taken back: hero powers, twisted waves, a third level (Drownmoor), deeds and score cards, all in one update. The user did not like it and asked for the version before. It is commit 35e53e0. Do not bring any of it back unless asked.
