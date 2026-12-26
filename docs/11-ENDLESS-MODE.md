# Endless Mode
## Kingdom Guardians

Status: **the forest map is built and waits for its playtest.** The other three maps are not built. The design was approved on 2026-12-26 and ships in an update after 1.0, so do not release a build with only some of the maps.

### 1. Goal

Give players a reason to keep playing after the campaign. One battlefield, with waves that get harder until the kingdom falls. The 20 campaign levels stay the heart of the game.

### 2. Maps and unlocking

Each world has one endless map, which reuses the map of its final level.

| World | Map | Every 10th wave |
|---|---|---|
| Enchanted Forest | Guardian's Grove | Forest Guardian |
| Desert Kingdom | Sunken Palace | Elite version of an existing enemy |
| Frozen Mountains | Glacier Keep | Elite version of an existing enemy |
| Volcanic Fortress | Dragon's Throne | Vharos the Dragon |

- Completing a world opens its endless map. Players who completed it before the update get it at once.
- An "Endless" card follows the fifth level in each world's level list. It shows the best wave and the badges, or which level opens it.
- An elite is a larger, much tougher version of an enemy, such as a giant burrower or ice golem.

### 3. Waves and difficulty

- Waves are built from their number by rules stored as data. They are the same in every run, so nothing is random.
- Difficulty grows in this order: harder mixes, more enemies, then steadily rising health. Speed never rises.
- The number of enemies levels off, because at most 100 can be active.
- A typical run lasts about 10-15 minutes at 1x, and an expert run up to 25. Every run must end, because health outgrows any defense.
- The gales of the Frozen Mountains stay on, and do not get stronger.

### 4. Lives and gold

- A run starts with 20 lives. Each completed boss or elite wave gives 1 back, never above 20.
- Starting a wave early gives a small gold bonus for the seconds skipped.
- After level 3, a tower can be reinforced any number of times. Each time adds 10% of its level 3 damage and costs more than the last.
- Reinforcing a frost tower also lengthens its slow, up to a limit. The strength of the slow does not change.
- Selling refunds the usual share of everything spent, including reinforcements.

The early bonus and reinforcing exist only in endless mode.

### 5. Results

- The record of each map is the most waves completed, then the highest score. The score counts defeated enemies only, not lives. There are no stars.
- Waves 10, 20 and 30 each give a badge. Badges are for show only.
- Leaving ends the run and keeps the waves completed so far. The confirmation says so.
- The record is saved after every completed wave. The battle itself is not saved, so a run is lost if the system closes the app.
- Deleting all progress also deletes endless records and badges.

### 6. Unchanged

- Campaign stars, balance, "Continue" and unlocking.
- Wave preview, pause, 1x and 2x speed, Sir Aldric and both abilities.
- Everything works offline. There are no leaderboards.

### 7. Technical notes

- Each map is one file in `src/content/endless/`, checked by `schemas/endless.ts`. It holds the rules for waves, growth, gold and reinforcing.
- `findBattle` turns a map and its level into a `BattleDefinition`, which the engine and the battle screens accept like a level. Its `waves` are empty: read waves through `src/domain/waves.ts`.
- `src/domain/endless.ts` holds reinforcing, unlocking and the rule for records.
- Records are in the `endless_records` table, added by migration 2.
- Add a map by writing its file and listing it in `src/content/endless/index.ts`. The card appears by itself. Elites still need support in the engine and the art.

### 8. Build order

1. Engine rules with tests: generated waves, reinforcing, returned lives and the early bonus.
2. Records, through the new migration.
3. The forest map, its card and results screen, balanced with the bot. **Steps 1 to 3 were done on 2026-12-26.**
4. Playtest of the forest map by the owner.
5. The other three maps, including the two elites.

All four maps ship in the same update.

### 9. Risks and open values

- Reinforcing could make runs drag on, or make one tower the only sensible choice. The bot catches part of this; the playtest matters more.
- Still open: which enemies become elites.

### 10. Balance of the forest map

A bot plays without Sir Aldric and starts no wave early, unless noted. Times are at 1x.

| Defense | Waves completed | Minutes |
|---|---:|---:|
| Mixed towers | 23 | 29 |
| Mixed towers, every wave started early | 23 | 25 |
| Mixed towers, never reinforced | 19 | 25 |
| Only archers | 19 | 26 |
| Only mages | 18 | 20 |
| Three towers | 16 | 21 |

- **Runs are longer than the goal** in section 3. Players without a plan may lose sooner, so judge this in the playtest.
- **No bot reached wave 30.** Its best result was 24, so check whether the third badge is possible with the hero.
- To make runs shorter, raise `healthGrowth` or start it earlier.
