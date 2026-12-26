# QA Report
## Kingdom Guardians — Phase 6

Status: **closed on 2026-12-25** after the owner tested the game on their phone and reported that it works fine. The phone model, the way it was run and the individual checks were not recorded, so the table in section 4 stays open for the final release test in Phase 7.

### 1. Automated checks

430 tests pass (2026-12-26, with Worlds 2 to 4), along with typecheck, lint and formatting. Besides the rules in the testing strategy, they cover:

- **Random play:** 120 games (6 per level) with random commands, uneven frames and app interruptions. Each ended exactly once, with no invalid gold, lives, health or positions.
- **Frame rate:** the same battle gives the same result at 30, 60 and 120 fps at 1x, and at 20 and 60 fps at 2x.
- **Worst case:** 100 enemies with a tower on every pad at 2x takes about 1 ms per frame on the development PC. This covers the simulation only, not drawing.
- **Saving:** migrations, results, unlocks, settings and reset run against real SQLite in Node, not through Expo's SQLite module.

### 2. Balance

A bot follows a fixed list of purchases. It never uses Sir Aldric or starts waves early.

| Level | Lives left with mixed towers (of 20) |
|---|---:|
| Forest Road | 20 |
| Mill Crossing | 17 |
| Misty Glade | 6 |
| Twin Roads | 7 |
| Guardian's Grove | 15 |
| Dune Gate | 16 |
| Oasis Bend | 18 |
| Caravan Crossing | 18 |
| Buried Temple | 16 |
| Sunken Palace | 18 |
| Frostfall Pass | 14 |
| Icefall Bridge | 14 |
| Wyvern Ridge | 16 |
| Frozen Lake | 15 |
| Glacier Keep | 14 |
| Cinder Road | 14 |
| Ember Mines | 5 |
| Lava Fork | 20 |
| Ashen Gate | 18 |
| Dragon's Throne | 5 |

In every level of Worlds 2 to 4, the same plan does worse with only archers. The bot needs 4 to 10 minutes per level at 1x.

Every level is lost with no towers. The owner's phone test did not report any balance problem, but it only covered World 1. **Nobody has played Worlds 2 to 4 yet.**

### 3. Defects

| # | Severity | Defect | Status |
|---|---|---|---|
| 1 | High | Building only archers beat every level | Fixed: more armor on orcs, trolls and the Forest Guardian. Tested. |
| 2 | High | Android's Back button ended a battle at once | Fixed: it opens the pause menu. Not yet checked on a device. |
| 3 | Medium | The screen could sleep during a wave | Fixed: it stays on in battle. Not yet checked on a device. |
| 4 | High | Native Android builds fail on Windows because file paths are too long | Open. A short folder alone is not enough; shortened native paths are being tested. |

### 4. Device checks

| Check | Android emulator | Android phone | iPhone |
|---|---|---|---|
| Fresh install starts in airplane mode | Not done | Not done | Not done |
| Build, upgrade, sell and use the hero | Not done | Not done | Not done |
| Win, save and unlock the next level | Not done | Not done | Not done |
| Progress and settings survive a force-close | Not done | Not done | Not done |
| Lose, then restart with a fresh level | Not done | Not done | Not done |
| Switching apps pauses the battle | Not done | Not done | Not done |
| Back button and screen sleep | Not done | Not done | Not done |
| Deleting progress | Not done | Not done | Not done |
| Frame times and memory in a busy battle | Not done | Not done | Not done |
| Tablet layout | Not done | Not done | Not done |
| Sound, vibration, battery and heat | Needs a phone | Not done | Not done |

### 5. Interface redesign

The interface, including the 3D-look art and the slate and bronze HUD from `docs/references/`, was checked on 2026-12-25 in a browser preview that ran the real app with temporary storage in place of SQLite.

- **Screens, new art and HUD:** all five battle maps, the boss attack, the defeat screen, main menu, world and level selection, briefing and settings.
- **Controls, by tapping:** build, upgrade, targeting, sell, move the hero and use Shield Wall.
- **Seen only before the new art and HUD:** the victory screen, credits, and the pause, restart and delete-progress dialogs.
- **Sizes:** each battle map at one or two of 568x320, 640x360, 800x360 and 1024x768. Menus at 800x360, settings at 640x360.
- **Worlds 2 to 4:** added later. One battle frame per world was checked by drawing it in a test. The world cards, level maps and battles have not been seen in the running app.
- **Not covered:** nothing in section 4. A browser cannot show native text rendering, touch comfort, frame times, sound or vibration, so the phone test from Phase 6 does not count for the new interface.

### 6. Release gate

Before store submission, repeat the checks in section 4 on the signed release build. The testing strategy requires physical Android and iOS devices, and an iOS build needs a Mac or a cloud build service.
