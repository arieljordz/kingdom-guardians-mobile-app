# Asset Manifest
## Kingdom Guardians: battlefield artwork

Every picture is bundled with the app, so battles look the same offline. `src/presentation/theme/assets.ts` holds the `require` calls and `src/presentation/game/battleManifest.ts` lists every picture the battlefield draws, with the layout of its animation frames. Tests check that both match the files.

### 1. Naming

A picture's key in the manifest is its path in `assets/` without the extension.

| Picture | Path |
|---|---|
| Ground texture | `scenery/ground/<name>.jpg` |
| Scenery, entrance or build pad | `scenery/<name>.png` |
| Tower | `towers/<tower-id>/level-<1-3>.png` |
| Tower attack | `towers/<tower-id>/level-<n>-attack.webp` |
| Tower without its turning part | `towers/<tower-id>/level-<n>-base.png` |
| Hero | `heroes/<hero-id>/unit.png` |
| Hero animation | `heroes/<hero-id>/unit-walk.webp`, `unit-attack.webp` |
| Enemy | `enemies/<enemy-id>.png` |
| Enemy animation | `enemies/<enemy-id>-walk.webp` (`.png` in World 1), `<enemy-id>-defeat.webp` |
| Projectile | `projectiles/<name>.png` |
| Effect | `effects/<name>.webp` |

- Lowercase words with hyphens. IDs are the ones in `src/content/`.
- Still pictures are PNG and new animation sheets are WebP. Only Skia draws the sheets, and it reads WebP on both platforms. Older walking sheets are PNG and stay that way until they are redrawn.
- Pictures without transparency are JPG.

### 2. One look

- Light comes from the upper left, and shadows fall to the lower right.
- Units face right and towards the player. The game mirrors them to face left, so do not put text on them.
- Units use a 200 x 200 frame with the feet at 78% of the height. Towers use a 240 x 305 frame and stand at 80%.
- The camera angle is set per kind of model (`UNIT` and `TOWER` in `scripts/art/models/`). Do not change it for one picture.

### 3. Animations

| Sheet | Columns | Frames | Played by |
|---|---:|---:|---|
| Walk | 4 | 12 | Distance covered |
| Hero attack | 4 | 8 | Simulation clock, 0.5 s |
| Archer attack | 6 | 48: one row for each of 8 directions | Simulation clock, 0.5 s |
| Cannon attack | 4 | 32: one row for each of 8 directions | Simulation clock, 0.5 s |
| Mage and frost attack | 6 | 6 | Simulation clock, 0.5 s |
| Enemy defeat | 4 | 8 | Effect age, 0.7 s, or 1.2 s for a boss |
| Arrow and magic hit | 3 | 6 | Effect age |
| Other effects | 4 | 8 | Effect age |

Tower attack sheets only hold the pixels that differ from the still tower, and are laid over it. If the tower changes, draw both again. Directions run clockwise on the map from the right.

The barrel of the cannon reaches past its platform, where a sheet laid over the still picture could not hide the old one. The battlefield therefore draws `level-<n>-base.png` with the turning cannon on top. Menus use the complete still picture.

Effects with an area (`'area'` in `EFFECT_SIZES`) fill a circle with a radius of 54 in a 128-wide frame. The game scales that circle to the real radius. Abilities and the boss attack also keep their drawn ring, which shows the exact edge.

Animations never affect the simulation. `BattleActions` starts them from engine events. The reduced effects setting shows still pictures, hides hits, defeats, building and upgrading, and leaves only the ring of abilities and boss attacks. Archers and cannons still turn.

### 4. Loading, caching and fallbacks

`battleArt.ts` loads the pictures a level needs before its battle: all towers, the hero and the effects, but only the enemies and the terrain of that level. The next battle reuses what it shares and drops the rest, so the number of worlds does not raise the memory use. A picture that cannot be read is logged and left out, and the next battle tries it again. The error screen only appears when nothing could be loaded.

| Missing picture | Shown instead |
|---|---|
| Walk or attack sheet | Still picture |
| Hero or enemy | Circle, with its health bar |
| Tower or build pad | Circle |
| Cannon base or its attack sheet | Complete still picture, which does not turn |
| Arrow | Drawn line |
| Other shot | Colored ball |
| Effect or defeat animation | Ring or burst of dots |
| Ground texture | Plain color |
| Entrance | Dark circle |
| Scenery | Nothing |

### 5. Status

| Part | Still | Animated |
|---|---|---|
| Battlefields of all four worlds | Done | Not planned |
| Archer tower | Done | Turns and shoots at levels 1 and 2. The roof hides the archer at level 3. |
| Mage and frost towers | Done | Flash when they fire |
| Cannon tower | Done | Turns, recoils and smokes |
| Shots and hits of every tower | Done | Done |
| Sir Aldric | Done | Walks and strikes |
| All 14 enemies | Done | Walk and defeat |
| Shield Wall, Rally, Root Slam, Fire Breath, build and upgrade | - | Done |

Health bars, range rings, selection rings and the marks of slowed, held, boosted and stunned units stay drawn shapes, and so do the boss warning area, the circles of freezing weather and the heap of earth above a burrowed enemy, because they carry information.

### 6. Adding a picture

1. Add the model to `scripts/art/models/` and run `npm run generate:art <part of the file name>`, or put a finished file with the same frame size in its place.
2. Add its `require` to `theme/assets.ts`.
3. For a projectile or hit, map the tower to it in `battleManifest.ts`. Every effect needs an entry in `EFFECT_SIZES`, and every tower attack its grid and corners in `TOWER_ATTACKS`.
4. Run `npm test`.
