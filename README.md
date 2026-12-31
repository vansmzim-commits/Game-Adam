# TAIGA ADAM · Survival 16

Original first-person low-poly survival horror set in a mixed snow-and-earth dark-fantasy boreal forest, 3 × 3 km. Rounded hills, full-body player, fog, concealed sun and dynamic day/night shadows.

## Play
https://vansmzim-commits.github.io/Game-Adam/

[3D character gallery](https://vansmzim-commits.github.io/Game-Adam/bestiary.html) — original animated creature models shared with the game.

- WASD 5 m/s, Shift 11 m/s, Space jump, mouse look, F flashlight, M map, R twice returns to the tower and leaves everything carried behind (solo only, not while the Wendigo is within 50 m), Esc release mouse.
- E open / close door or gate, pick up / assist / board vehicle, T install at tower, 1–4 select inventory, 5 hand item, Q use, G drop, H hide, B sleep, X radio, U UV, N talk, V vanish a cursed item, P co-op. Select CALIBER then left click to fire; J or Q reloads one round at a time.
- Collect 3 fuses, 3 cables and 1 large battery, repair the generator, lure Wendigo away for 30 seconds of signal, reach the rescue vehicle before departure.
- Four inventory slots plus a hand item. Heavy gear slows movement. Cold, heat, injury, bleeding, fire, electric hazards and one Wendigo influence survival.
- Co-op (experimental): up to 3 players with an account and room code, or manually exchanged WebRTC invites. The host runs the simulation. No TURN relay; connectivity depends on networks. Tested with several browsers on one machine, not yet across different networks.

## Development
The GitHub main branch is the project's source of truth. Test every update before committing; GitHub Pages deploys the root. Source files are editable in src/; generated files in dist/ and root are mirrored.

```sh
python src/world.py
python src/forest.py
cat src/test.cjs src/move.js src/check | node
node src/survival-test.cjs
node src/scp-test.cjs
node src/cabins-test.cjs
node src/blue-test.cjs
node src/creatures-test.cjs
node src/wendigo-audio-test.cjs
node src/props-test.cjs
node src/weapons-test.cjs
node src/forest-assets-test.cjs
cp dist/* .
```

Three.js is bundled under its MIT license. This is a playable gameplay prototype, not a finished commercial release.

Release verification: core gameplay and movement tests passed; remote co-op remains experimental.

Survival 09 hotfix: closed the sky fragment shader and guarded pointer capture.

Rebuilt and retested.

Survival 10: redesigned Gema, Bara, Retak and the winter scout; added interactive 3D character gallery.

Survival 11: taller 16–31 m pines, faceted snow and brown earth mosaic, old enemy models removed from active builds. One original audio-hunting colossus, Rongga, replaces them. NPC retained.

Survival 12: prop meshes rebuilt from concept art, visible held equipment, continuous randomized radio static intensifies near Rongga, portable 300-second lighter, fictional Dynamite item scares Rongga for 18 seconds (150 m in-game radius). Q uses selected equipment; audio decoy still attracts Rongga.

Survival 13: three original species models (old pine, giant redwood, spreading banyan), vertex-colored faceted bark, branching roots and aerial roots. Instanced near/far mesh detail, main watchtower with walkable stair and elevated floor, separate radio mast and generator beside the mast. [Tree and watchtower gallery](https://vansmzim-commits.github.io/Game-Adam/trees.html).

Survival 14: original Ratap frequency stalker (replaces Rongga), proximity static screen/audio independent of radio, synthesized warning sound within 400 m, 500 m camera and black distance fog, thicker leaf clusters, and a climbable spiral staircase inside watchtower supports.


Survival 15: Wendigo replaces Ratap in the active game and gallery. Original articulated 3.4 m low-poly model, thermal/noise stalking, deer-like directional synthetic contact calls, crouched sprint, attack and retreat animation. UV (40 m cone), white flashlight (15 m cone), campfires (12 m) and a portable lighter (4 m) repel it; former frequency-stalker interference is removed. Audio decoys and the rescue objective remain.

Wendigo model and related character adaptation based on [SCP-323](https://scp-wiki.wikidot.com/scp-323) by Wilt, from the SCP Wiki, licensed [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The TAIGA Wendigo visual and character adaptation are also released under CC BY-SA 3.0. The gameplay abilities and scale are TAIGA-specific creative additions. No existing game assets or audio samples used.

Survival 16: seven enterable cabin designs replace the old solid cabins (11 buildings: watchtower, 2 basic, 1 ruined, 2 fenced supply warehouses, 1 armory, 1 false cabin, 3 lake cabins). Every building has working doors (E); closed doors and walls stop players, the Wendigo, light and looting. All starting items spawn inside cabins, including the watchtower room. H hides only inside an intact cabin. A river runs from the west to the east map edge with five branches; it is shallow enough to wade. Layout, collision and item spots live in `src/cabins.js`, the river in `src/river.js`, water in `src/water.js`. Not designed yet: False Cabin SCP identity and ability, Armory weapon mechanics, river gameplay rules.

Survival 16 threat and risk: after a 60-second quiet start the Wendigo moves its patrol to 50–100 m around the nearest player who is not hidden, anywhere on the map, and backs off for a while after an attack or a fright. Solo death leaves everything carried at the spot (marked ✕ on the map), restarts the signal if it was running and wakes the player at the tower with 60 health; installed components stay. Co-op death rules are unchanged.

Survival 16.3 heat: the hotter a player is, the faster the cold bar drops (up to 2.5 points per second at full heat), and the further the Wendigo can notice them (limit 155 m when cool, 255 m at full heat). Stand still, away from fire, to cool down.

Survival 16 dynamite: Q throws it 22 m ahead. A Wendigo within 10 m of the blast dies for the rest of the round; within 150 m it still flees. The signal then runs without a threat, and a new round brings the Wendigo back.

Survival 16 solo save: solo progress is kept in the browser's localStorage (`src/save.js`), every 5 seconds, on rest (B) and when the page is hidden or closed. "Lanjutkan" in the menu resumes it; "Mulai baru" asks twice before replacing it, and a finished round clears it. Co-op rounds are never saved. Moving cabins or doors in `src/cabins.js` makes older saves unusable; bump `SAVE_VERSION` when the shape of the saved world changes.

## Online accounts
Players sign up with a unique player name and a password (no email, so a forgotten password cannot be recovered), then play together with a 6-character room code (P or the menu button). Firebase Authentication keeps the accounts; Realtime Database keeps player names and introduces the browsers to each other. Gameplay still travels directly between players over WebRTC, so there is no TURN relay and some mobile networks cannot connect. Players who drop out keep their place and items and get them back when they rejoin with the same account. Manual invite codes keep working without an account.

- **Online list and ranks** (`src/board.js`, top right in the menu and the game): every logged-in player is listed with a rank. Ranks count successful rescues, solo or co-op: Watcher 0, Scout 1, Hunter 3, Forest Kid 7, Forest Military 15, Chosen Duty 30 (`RANKS`). The account with the Firebase id in `OPERATOR_UID` shows "Operator" instead, with a count that starts at -1 and drops by one per rescue (display only). The browser reports its own rescues; the rules only allow one more at a time, at most one every five minutes. Until the current `firebase-rules.json` is published, the list shows only you and the friends in your room, without ranks. Every logged-in browser now holds a database connection (Firebase's free plan allows 100 at once).
- **Operator panel** (`src/admin.js`, key O or the Admin button): god mode, flight, teleport, items and the Wendigo, plus heal, damage, kill, go to, bring, speed (1–1000 m/s) and kick for a chosen player. The host applies every action (`core.admin`) after checking that the sender's account id is `OPERATOR_UID`, so it also works in code rooms hosted by others. It does not work with manual invite codes, which carry no account. The host's browser runs the round, so a modified host can ignore the operator.
- `src/firebase-config.js` holds the public web config; `null` switches accounts off.
- `firebase-rules.json` must be pasted into Realtime Database → Rules in the Firebase console. The repository copy is the source of truth.
- `dist/firebase-sdk.js` is `src/firebase-sdk.js` bundled from firebase 13.5.1 (Apache-2.0, see `firebase-LICENSE.txt`): `npx esbuild src/firebase-sdk.js --bundle --minify --format=iife --target=es2020 --legal-comments=eof --outfile=dist/firebase-sdk.js`, with the `firebase` npm package installed.


### SCP-191: The Cyborg Child
Original TAIGA model and character adaptation based on [SCP-191](https://scp-wiki.wikidot.com/scp-191) by DrClef and Sylocat, licensed [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The TAIGA SCP-191 model and related character adaptation are also released under CC BY-SA 3.0. The weathered grey-white dress, individual trust system and temporary radio interference are TAIGA-specific creative additions. SCP-191 waits inside one randomly selected intact ordinary or lakeside cabin per round; the location is shared in co-op and not marked on the map. Enter the cabin and press N to communicate via text terminal. A small battery and respectful dialogue build trust; threats reduce it. Friendly SCP-191 reveals real mission-item coordinates; hostile SCP-191 temporarily interferes with your radio. No changes to cabins, river, doors or other NPC.


### Global Event (Survival 16.4)
Operator O → GLOBAL EVENT starts one room-wide event, duration 15–600 seconds and intensity 1–3. Blizzard, Blackout, Blood Moon, Radio Interference, Extreme Cold, Heat Wave, ThunderStorm and DayBreak. The host synchronizes timers, effects and anomalies to every player in the current room; start another event or end the current one to restore ordinary play. DayBreak hides the normal vital and stamina HUD, changes the sky and sun to red, spawns original distorted humanoid anomalies, and makes Wendigo friendly. Players inside an unobstructed 18 m radius of Wendigo are protected against anomaly attacks. If Wendigo was previously slain, a temporary protector appears only for the event. Independently generated original DayBreak ambience is included, not the protected song.


### SCP-860: Blue Key (Survival 16.5)
One blue key lies in a randomly chosen cabin each round; it is not marked on the map. Select it and press Q to open a portal in front of you for 30 seconds; the key is not used up. Walking through leads to the same map under a blue sky, without friends, NPCs, Wendigo, mission parts or Global Events. Every player gets a world of their own (`player.blue`, rules in `src/blue-world.js`), so two players who use the same portal still do not meet there.

- **Way back**: the portal stays open where you arrived, shown by a pillar of light and a ring on the map. Falling there also ends the visit: alone you wake at the tower as usual, with friends you drop back, down, to where they can help you. Everything left in the blue world returns to the same spot in the normal world, so mission parts cannot be lost.
- **Guardian**: after 20 quiet seconds a creature circles the player and comes closer the longer they stay; running, the radio and body heat speed that up. Flashlight, UV, fire, lighter, dynamite, decoys and hiding work against it.
- The way back, the Guardian's numbers, the reusable key and the 30 seconds are TAIGA choices.

Based on [SCP-860](https://scp-wiki.wikidot.com/scp-860) and its [exploration logs](https://scp-wiki.wikidot.com/document-860-iii-and-iv) by Enma Ai (SCP-860 with help from Photosynthetic), from the SCP Wiki, licensed [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The TAIGA key, portal, Guardian model and related adaptation are original work, also released under CC BY-SA 3.0.

### Forest SCPs (Survival 16.6)
Four more SCPs share the forest with the Wendigo. Rules live in `src/scp-beasts.js` (host only, state in `world.beasts`), drawing in `src/scp-render.js`, models in `src/creatures.js`, checks in `src/scp-test.cjs`. All abilities and numbers are TAIGA-specific.

- **SCP-352**, an old man in a forest sheriff uniform, guards a cabin. Since 16.7 there are four per round, at four different cabins at least 250 m apart. Each aims for 2.2 seconds, then shoots (22 damage) whoever he sees within 60 m. Walls stop him, running and distance make him miss, UV light spoils his aim.
- **SCP-1000 (Bigfoot)** wanders near players. Within 30 m it warns for 3.5 seconds, then charges anyone who stays (35 damage and an injury). Leaving calms it; fire and UV drive it off.
- **SCP-953** stands in the forest disguised as a survivor, or as a teammate in co-op, and calls for help. It attacks within 4.5 m (25 damage). Its fox tail shows from behind and UV light exposes it.
- **SCP-966** possesses an item near a player. Black fog drains 1.5 health per second within 6 m and the item cannot be taken until a player presses V and stays close for 3 seconds. It leaves by itself after 90 seconds.

The detection distances grow with body heat by the same rule as the Wendigo's (about 1.6 times at full heat). None of them hunts within 55 m of the tower, only one hunts a player at a time, they rest during DayBreak, and they move away from lost items after a solo death. Dynamite within 10 m removes SCP-352, SCP-1000 and SCP-953 for the round. The operator panel can summon or remove each kind (a summoned sheriff joins the ones at the cabins); summoned ones ignore the tower limit.

When SCP-953 drops its disguise it screams with a human voice. The clip was generated with [ElevenLabs Sound Effects](https://elevenlabs.io/sound-effects-terms) on a paid plan for use in this game. It is not covered by the CC BY-SA licence below, and its terms do not allow sharing it as a separate audio file.

Character adaptations based on [SCP-352](https://scp-wiki.wikidot.com/scp-352) by Dr Gears, [SCP-953](https://scp-wiki.wikidot.com/scp-953) by DrClef, [SCP-966](https://scp-wiki.wikidot.com/scp-966) by Enma Ai and [SCP-1000](https://scp-wiki.wikidot.com/scp-1000) by thedeadlymoose, from the SCP Wiki, licensed [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The TAIGA models and character adaptations of these four are released under CC BY-SA 3.0 as well. They are original low-poly models with synthesized sounds; no images or samples from the wiki are used.


### Survival 16.8 – False Cabin / event anomalies

Solo only: the False Cabin selects SCP-002 or SCP-1983 deterministically by round seed (50/50). SCP-002 slams its door on entry; reopening begins a separate five-minute DayBreak encounter. A disguised cabin with a blue doorway is the SCP-1983 exit; entering it restores the original world and removes the countdown. Expiry is a losing transformation. Room-admin DayBreak retains its ordinary nonlethal expiry. SCP-1983 outside the trap connects to the existing blue realm. No new guests can enter a room during an armed/active solo trap.

Blackout adds Following Shadow (light repels, 5-second dark/slow), SCP-745, MalO (SCP-1471-A), and SCP-966's one-time sleep attack. Normal SCP-966 automatic item possession spawn is removed; its old manually summoned admin version is retained. DayBreak adds the red SCP-939 hunter and original Two-Faced alongside Melting Human. Taco: four equally probable effects, run +35%, movement -40% (both 30s), +40 HP, or no effect. Chocolate jars: full health, clear negative status effects. These are TAIGA adaptations, not canonical article behavior. The two-faced creature is original and not SCP-3974.

SCP source material: [SCP-002](https://scp-wiki.wikidot.com/scp-002), [SCP-1983](https://scp-wiki.wikidot.com/scp-1983), [SCP-280](https://scp-wiki.wikidot.com/scp-280), [SCP-745](https://scp-wiki.wikidot.com/scp-745), [SCP-966](https://scp-wiki.wikidot.com/scp-966), [SCP-1471](https://scp-wiki.wikidot.com/scp-1471), [SCP-939](https://scp-wiki.wikidot.com/scp-939), [SCP-3943](https://scp-wiki.wikidot.com/scp-3943), [SCP-643](https://scp-wiki.wikidot.com/scp-643). Original articles and their credited authors are linked; derivative material is licensed [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). All models are made procedurally for TAIGA; no external models or protected song added.

Test: `node src/event-test.cjs`.


### Survival 16.9 – Flashlight direction

The held flashlight and UV light now point their lens forward, away from the player. The light beam itself is unchanged.

### Survival 16.10 – Wendigo & MalO partnership

Blackout: one MalO partner per room, with host-authoritative shared prey memory (10 s), bidirectional reporting from real sightings, target commitment, predicted movement, and opposite-side flanking. Wendigo presses the reported position; MalO circles and commits to an attack from the opposite side. Existing Wendigo fear, decoys and tower-mission priorities still override a hunt. No normal-map MalO spawn and no player-location omniscience; hidden/blue-world and expired tracks are excluded.

DayBreak: the same duo becomes friendly. Both defend the selected player and share nearby anomaly targets. Wendigo holds the player-side, MalO intercepts from the flank; both can damage and eliminate an anomaly. Protective ranges: Wendigo 18 m, MalO 12 m, with line of sight. They stop chasing a fleeing threat outside the defensive area. All MalO/shared state is removed when the event ends. Existing solo False Cabin timer and escape remain unchanged. The flashlight correction of Survival 16.9 is retained.

Regression: `node src/duo-test.cjs` covers source reporting in both directions, memory expiry, one partner per room, opposite-side movement, protection and coordinated attacks.

### Survival 16.11 – Many False Cabins, new places every round

28 False Cabins stand in every round, spread over 72 possible clearings and chosen from the round seed, so co-op players see the same ones and every new round differs. They are not on the map, get no trail and are not announced by the radio direction. Mission parts and the blue key never start in one.

Each hides one SCP: SCP-002 (6), SCP-1983 (6), SCP-3943 tacos (7), an SCP-643 chocolate jar (5, on top of the three in ordinary cabins), SCP-352 standing guard (2 of the four sheriffs), or SCP-953 waiting by the door (2). All hold three items as bait.

- SCP-002 stays solo only and each such cabin works once per round; only one DayBreak can run at a time. Its exit is now the nearest SCP-1983 False Cabin, always within 350 m, and the objective shows the distance. Things put down during that DayBreak are kept after the escape.
- SCP-1983 leads each player to the blue world once per cabin.
- The counts, the 350 m and the distance display are TAIGA choices (`FALSE_KINDS`, `EXIT_RANGE` in `src/survival-core.js`). The clearings are the `slots` in `src/cabins.js`; moving or renumbering them needs a new `SAVE_VERSION`.
- Rounds saved before 16.11 keep working: the old cabin stays and the others are added.
- The operator panel can teleport to the nearest False Cabin of each kind.

This replaces the 50/50 choice of 16.8 and the SCP-1983 exit in ordinary cabins.

### Survival 16.12 – Moonlit Boreal Forest and River Cabin

Normal gameplay starts at midnight, with a darker blue-black clouded sky, cooler and reduced ambient light, black distance fog and a full moon fixed in the southeast (+X, +Z, approximately 27° elevation). The existing day/night cycle remains, with a subdued daylight phase; red DayBreak/Blood Moon and blue-world sky overrides still apply. The moon and its glow are procedural shader effects, not external imagery. The old illuminated training posts, 25/55/100 m signs and orange ground markers leading north from the Watchtower are removed; the terrain trail, trees and cabin lights are retained.

SCP-191 now stays inside the nearest mapped River Cabin (lake site 8, near X 43, Z -232.3), for every round seed. Older save locations migrate automatically; existing relationships, dialogue and inventory trade are unchanged.

### Survival 16.13 – Steel-blue winter sky

Original five-color ink/navy/steel/slate/ice palette (#050810, #10182B, #23364D, #49647C, #9CB6CD), two moving procedural cloud decks, a diffuse cold horizon, and a larger bright full moon in the southeast. Moonlight casts cooler directional shadows. The normal snow effect now has 3,000 flakes moving diagonally with wind; Blizzard uses 4,500 faster flakes. Heat, storm, DayBreak and blue-world visual treatments remain separate. This is cosmetic and does not change temperature, movement, monster AI, map, save data, or the 500 m render distance.

### Survival 16.14 – Natural snowfall and isolated Watchtower

Replaced the linear-index snow emitter with independent pseudorandom X/Y/Z positions and individual drift/fall rates. A 40 × 36 × 40 m precipitation volume recycles only at its boundaries, maintains world-space continuity as players walk/jump, and re-seeds horizontal positions when flakes recycle from the bottom. Normal winter retains 3,000 visible flakes and the Blizzard event retains 4,500; their density is no longer concentrated in one repeating column. The snow simulation is cosmetic and has dedicated automated tests.

Removed the ordinary Watchtower scout (spawn, model, old dialog and monster-repelling effect). Old saves and room snapshots discard the retired NPC on arrangement; SCP-191 and its independent relationships in the nearest River Cabin remain unchanged. Refresh all co-op clients together to avoid mixing old and new NPC state.

Tests: `node src/snow-field-test.cjs`, `node src/survival-test.cjs`, `node src/event-test.cjs` and `node src/duo-test.cjs`.

### Survival 16.15 – MalO visual redesign

SCP-1471-A MalO has a bespoke original 2.4 m opaque, gender-neutral articulated model based on the TAIGA concept sheet: ivory canine skull and jaw, recessed white luminous eyes, pointed furry ears, layered charcoal/steel-blue faceted coat, elongated clawed hands and digitigrade feet. The original low-poly model is built procedurally (6,728 triangles); fur tufts are batched into colored joint-local geometries. Existing locomotion cadence, attack pulse and modes are retained, with ground-contact adaptation for the new paws. The public character gallery uses the same model as the game.

No change to survival core or MalO/Wendigo targeting, shared reports, pincer attacks, DayBreak protection, event spawn rules, damage or speed. Following Shadow remains a separate translucent creature. Source material: [SCP-1471](https://scp-wiki.wikidot.com/scp-1471), CC BY-SA 3.0; visual interpretation by TAIGA released under the same license. No existing game assets or copyrighted reference photo used.

Tests: `node src/creatures-test.cjs`, `node src/duo-test.cjs`, `node src/event-test.cjs`, `node src/snow-field-test.cjs`.

Armory compound update: the existing armory at X 520, Z -390 now has a 28 × 22 m steel perimeter with a working double gate, plus an olive-green 11 m elevated lookout with internal spiral stairs (roof about 14.2 m). Existing door IDs and loot spots are preserved. Weapon gameplay is not part of this update.

Survival 16.16 — CALIBER weaponry: three fictional revolvers (6 rounds loaded each) and three reserve ammo boxes (18 rounds each) spawn on the Armory Compound weapon racks, nowhere else. Host-authoritative aim and approximate species-oriented hit volumes, limited ammunition, interruptible individual-round reload, recoil, sound, tracer, hit marker, and cumulative limb penalties. Base game damage: head 36, body 18, limb 14; each leg/arm hit reduces movement/attack respectively by 20 percentage points to a 40% minimum. Defeated Blackout actors stay defeated for the event; DayBreak protectors and other players cannot be harmed by CALIBER. The dormant item curse is still removed via V. In-game balance values subject to playtesting.

### Pre-release 16.17 — Seven Devils Taiga / road rework
- Main menu rebranded to **Seven Devils Taiga**, with a normal 7 and a mirrored 7 behind the wordmark, a repeating fade and reduced-motion fallback.
- Abandoned Highroad: 1.23 km straight west-to-east northern route, weathered two-lane asphalt, faded markings, roadside poles with three sagging cables, rusty signs and a disused shelter.
- Old Asphalt Roads: two winding narrow lanes, approximately 727 m south and 723 m east. Polygonal road strips follow graded terrain; cracked asphalt, patchy snow, exposed soil and dense pine shoulders.
- Roads are deterministic, marked on the map, clear of rivers and cabin footprints. Existing mission, inventory, monster and weapon systems are unchanged. Ravine is intentionally deferred pending revision to vertical-sided trench geometry, not a V-shaped canyon.
- Versioned assets: `roads-v31.js`, `world-v31-roads.js`. Run `node src/roads-test.cjs` from repo root for integration smoke tests. This is still a test build, not the official 1.0 publication.

### Pre-release 16.18 — Highroad grade and ravine
- Highroad now spans the entire 3 km east–west map at a very gentle 0.15% grade. The border mountain is graded out of the corridor, and river crossings leave a genuine gap in the asphalt and utility line; no bridge is created.
- A roughly 1 km north–south ravine in the southern forest has broad bottoms, modest curves, steep stable rock walls and gently rising exits at both ends. Players cannot walk straight up a steep side; rapid descents can cause host-resolved injury. Admin flight is unaffected.
- Two randomly placed False Cabin clearings moved 80–90 m away from the highway; all cabin/door IDs are retained. A migration moves players and loose items near those selected cabins in older solo saves.
- Map legend shows the river gap and ravine. Main survival mission, controls, and inventory remain intact. Run `node src/ravine-test.cjs` from root for geometry and movement checks.

### Pre-release 16.19 — SAR-07 helicopter rescue
- Replaced the evacuation car with the approved articulated low-poly SAR-07 GLB (9,538 triangles, independent rotor pivots). Losslessly compressed for delivery and decoded locally without external CDN dependencies.
- Permanent 24 m helipad centered at X -45.7, Y 11.9, Z -48.7; level terrain and gradual shoulders, painted H, perimeter markers and cleared trees (including forced landmarks).
- Host-synchronized 24 s approach and swaying descent. Boarding is disabled until landed, then the full 120 s evacuation window starts. Only boarded players escape; legacy saves resume at the new pad.
- Rotors render as spinning blurred discs; 1,150 soft snow/earth particles form rotor wash when close to the ground. Searchlight and spatial, distance-filtered loop of an original generated helicopter engine/rotor sound.
- Run `node src/rescue-test.cjs` for exact GLB decoding, touchdown, co-op boarding, terrain elevation, tree clearance and VFX regression. This is a playtest update, not the official release.

### Pre-release 16.20 — raised rescue platform and Watchtower spawn
- Corrected helipad center to X -45.7, Y -1.7, Z -48.7 (top of steel deck). Ground is not raised; the original terrain is visible beneath the four legs and cross-braces.
- 24 m deck, east-facing access stairs, perimeter rails, collision on the deck, stairs and support columns. Boarding requires standing on the deck after landing. Rotor wash uses the deck surface.
- New rounds, co-op players and solo returns/respawns begin inside the main Watchtower at X 0, Y 6.2, Z 9; existing saved progress is preserved.
- Playtest; not the official release. Run `node src/rescue-test.cjs` for platform, stair traversal, collision, boarding and spawn checks.

### Pre-release 16.21 — rectangular wraparound helipad stairs
- Replaces the straight access stair with four straight flights following the steel tower perimeter. Square 90° landings connect the flights, and a north bridge connects the final landing to the deck. Collision uses the identical stair path, including the landing and handrail limits; the only elevated entrance is the bridge.
- Retains Y -1.7, raised steel deck, original terrain and Watchtower cabin spawn. Test build only.

### Pre-release 16.22 — PROTECT THE TOWER and physical rescue boarding
- Thin windblown snow patches across the steel helipad, with snow-biased rotor wash on the deck and mixed soil/snow beside it. Original pad coordinates, square wrapping stairs and spawn are unchanged.
- SAR-07 deploys six passenger steps at touchdown; movement collision uses the GLB's open side door, cabin floor and wall limits. Automatic crouched eye height fits the passenger cabin. Enter the cabin, then press E to evacuate. Standing under the aircraft or on the pad alone no longer counts.
- All seven installed components trigger a 6.6-second host-authoritative camera sequence; the generator starts with positional procedural engine audio, its panel lights up, and the camera rises toward the bright red radio beacon. A brief PROTECT THE TOWER title begins the 30-second defense progress. Existing Wendigo and at most one Bigfoot and one Sheriff approach; repel them or defeat them with available equipment.
- A grey buried metal crate is present next to the generator from the start. Its lid opens automatically when generator power comes on. The shared finite reserve contains 16 dynamite items, available through E with inventory/hand capacity; no refill by repeated interaction or reloading a save. It remains available to players with or without a revolver.
- Node tests: `node src/defense-test.cjs`, `node src/rescue-test.cjs`, `node src/survival-test.cjs`, `node src/scp-test.cjs`. Playtest only, not the official release.

### Pre-release 16.22.1 — Operator badge
- Fixed display text for the existing Operator account: `Operator (-135,502,400 WINS)`. Cosmetic only: real Firebase win counts, ranking rules, and operator privileges are unchanged.

### Pre-release 16.22.2 — SCP-191 reward
- Give SCP-191 three small batteries through her existing dialogue. Each player tracks their own donations; the third grants one TR-V2.6 per player per round. The inventory uses one slot (hand if full); donation progress and reward eligibility persist in saves. Extra batteries still repair trust but cannot create duplicate rewards.
- TR-V2.6 has a provisional low-poly module model and no active ability yet, pending the designer's specification. Run `node src/trv26-test.cjs`.

### Pre-release 16.23.0 — Project Nocturnal #6
The abandoned mine opens at X 290, Z 345 at the start of the ravine. An eight-metre steel portal leads down the old tracks, past minecarts, barrels and skeletal remains, into a storage chamber on the right. GFR1132 has five physical numbered sockets and a readable paper (E). T or Q near the console installs carried chips; the five lights reflect shared round state. Activation after five chips is deliberately unspecified pending design approval. TR-U#1 is in Armory, #2 Supply, #3 drops from the first defeated Sheriff (shared once per round, revolver or dynamite), #4 near the mine skeleton, #5 from SCP-191 after three small batteries (once per round). Previous TR-V2.6 rewards migrate. The main rescue objective is unchanged.
Run `node src/nocturnal-test.cjs` for loot, collision, round persistence, inventory, rewards, and mesh checks.
