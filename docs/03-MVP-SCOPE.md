# MVP Scope and Acceptance Criteria

## 1. MVP objective

Deliver a polished, playable offline tower defense vertical slice that proves the core loop and establishes architecture for a larger multi-world campaign.

**After the MVP:** Worlds 2 to 4, with 15 levels, 7 enemy types and the dragon, were added on 2026-12-26. This document still describes the MVP only.

## 2. Included in MVP

### Gameplay
- One world: Enchanted Forest.
- Five authored levels with a gradual tutorial-to-challenge curve.
- Fixed build pads.
- Four towers: Archer, Mage, Cannon, Frost.
- Three upgrade levels per tower.
- Five enemy types: Goblin, Orc, Skeleton, Troll, Flying Monster.
- One boss encounter: the Forest Guardian, a ground unit.
- One hero: Sir Aldric, with basic attack and two active abilities: Shield Wall and Rally.
- Wave spawning, waypoint movement, targeting, projectiles, damage, status effects.
- Gold, kingdom lives, sell/refund, win/lose, stars and rewards.
- Pause/resume and 1x/2x speed.

### App
- Main menu, campaign/world/level selection, briefing, gameplay, pause, results and settings.
- Local SQLite save for settings and progression.
- Offline-only operation.
- Music and sound effects with mute/volume settings.
- Android and iOS builds.

### Engineering
- TypeScript strict mode.
- Data-driven content definitions.
- Unit tests for simulation/economy.
- Integration tests for progression and persistence.
- Device smoke/performance tests.

## 3. Explicitly out of MVP

- Online multiplayer, PvP, co-op, leaderboards or cloud saves.
- User accounts, backend, server APIs or live operations.
- In-app purchases, ads or subscriptions.
- Multiple playable heroes and hero collection.
- King's Resolve (hero ultimate).
- Currency or upgrades that carry between levels.
- Four fully populated worlds / 20+ levels (content architecture must support them, but only one world/five levels are required for MVP).
- Branching tower upgrade trees.
- Procedural maps or randomized campaigns.
- User-generated levels or level editor.
- Localization beyond the initial language.
- Mid-level cloud synchronization or cross-device progression.

## 4. MVP content target

| Content | MVP target |
|---|---:|
| Worlds | 1 |
| Levels | 5 |
| Tower types | 4 |
| Tower tiers | 3 |
| Enemy types | 5 + 1 boss variant |
| Heroes | 1 |
| Hero abilities | 2 active + basic attack |
| Waves | 3–6 per level, tuned per level |
| Build pads | 6–10 per map, authored |
| Languages | 1 |

## 5. Acceptance criteria

1. App launches in airplane mode and opens the campaign.
2. Player can complete the tutorial and all five MVP levels.
3. Tower can only be placed on a valid empty pad.
4. Insufficient gold prevents building/upgrading and gives clear feedback.
5. Towers attack only valid targets within range.
6. Ground/air targeting rules are enforced.
7. Enemies follow authored waypoints and leak damage is applied once.
8. Pause freezes all simulation timers and movement.
9. 2x speed increases simulation speed without skipping wave events or breaking collision.
10. Hero abilities respect cooldowns and configured effects.
11. Victory/defeat states cannot trigger twice.
12. Progress and settings persist after force-closing and relaunching.
13. Replaying a level cannot overwrite a better previous result with a worse one.
14. App has no mandatory network dependency.
15. No known critical or high-severity issue remains at release candidate sign-off.

## 6. Definition of done

A feature is done only when:
- Requirements and edge cases are documented.
- TypeScript types and validation are in place.
- Unit/integration tests pass.
- UI has loading, empty, disabled and error states where applicable.
- It is tested on at least one physical Android and one physical iOS device before release.
- No debug-only shortcuts, hard-coded test data or secrets remain.
