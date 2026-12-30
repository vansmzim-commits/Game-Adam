# TAIGA ADAM · Dark Taiga 08

Original first-person snowy forest exploration prototype. 3 × 3 km world, full-body low-poly player, overcast sun and dynamic day/night cycle (20 minutes), fog, rounded hills, snow and cabin landmarks.

## Play
Open the GitHub Pages site once enabled, or open index.html using a desktop browser with WebGL hardware acceleration.
- WASD: walk (5 blocks/s), Shift: sprint (11 blocks/s).
- Space: jumping, M: map, R: reset to origin, F: flashlight, Esc: release mouse.
- Mouse sensitivity and stamina remain adjustable/visible.

## Source
`src/` contains editable world, character, motion, terrain and build inputs. `dist/` contains the generated site. Root files mirror dist for GitHub Pages. Run from repository root:
```sh
python src/world.py
python src/forest.py
cat src/test.cjs src/move.js src/check | node
cp dist/* .
```

The current release is an environment and movement prototype; survival missions and multiplayer have not yet been implemented. Three.js is bundled with its MIT license.
