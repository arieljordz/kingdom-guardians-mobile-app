# Development Roadmap
## 8-week MVP plan

The schedule assumes one primary developer using Claude Code as an assistant. Re-estimate after the first playable prototype; art production and device QA can extend the schedule.

### Phase 0 — Project foundation (Week 1)
- Create Expo TypeScript project and development builds.
- Configure linting, formatting, strict TypeScript and test runner.
- Add navigation and screen skeletons.
- Integrate Skia, Gesture Handler, Reanimated, Zustand and SQLite.
- Create architecture folders and initial content schemas.
- Build a static map with a visible path and fixed pads.

**Exit criteria:** Android/iOS development builds launch; map renders; touch input works.

### Phase 1 — Simulation foundation (Week 2)
- Implement GameState, GameClock and fixed timestep loop.
- Implement waypoint movement.
- Implement wave definitions and scheduler.
- Add basic enemy health and leak/lives behavior.
- Add engine unit tests.

**Exit criteria:** one enemy wave runs deterministically and can be paused.

### Phase 2 — Tower defense combat (Week 3)
- Implement build-pad validation and tower construction.
- Implement target acquisition and targeting policies.
- Implement tower attack timers and projectiles.
- Implement damage, death and reward events.
- Add Archer and Mage; then Cannon and Frost.

**Exit criteria:** towers can defend against ground and air test enemies.

### Phase 3 — Economy, hero and outcomes (Week 4)
- Implement upgrades, selling and gold validation.
- Implement hero movement, basic attack and abilities.
- Implement wave completion, victory and defeat.
- Add pause/resume and 1x/2x speed.
- Add balance configuration.

**Exit criteria:** a complete playable level can be won or lost.

### Phase 4 — Campaign and persistence (Week 5)
- Build world/level selection and briefing.
- Create five MVP level definitions.
- Implement SQLite migrations, repositories and first-run setup.
- Save stars, best results, attempts and unlocks.
- Add reset-data flow.

**Exit criteria:** five levels are navigable and progression survives app restart.

### Phase 5 — UI, audio and content polish (Week 6)
- Finalize gameplay HUD and tower/hero panels.
- Add visual feedback, sprite animations and effects.
- Add sound effects/music and settings.
- Improve responsive layouts and accessibility.
- Add tutorial prompts and enemy previews.

**Exit criteria:** MVP content is understandable and visually coherent.

### Phase 6 — QA and balancing (Week 7)
- Run unit, integration and device tests.
- Tune tower/enemy/wave balance.
- Profile frame time, memory, battery and thermal behavior.
- Test airplane mode, lifecycle, pause/resume and save recovery.
- Fix severity 1/2 defects.

**Exit criteria:** release candidate has no known critical/high severity defects.

### Phase 7 — Release preparation (Week 8)
- Prepare app icons, splash, store screenshots and descriptions.
- Configure bundle identifiers, signing and build profiles.
- Validate privacy disclosures and permissions.
- Build Android and iOS release candidates.
- Run final regression and device matrix.
- Prepare versioning and release notes.

**Exit criteria:** signed release builds pass smoke tests and are ready for store submission.

### After 1.0 — Endless mode
- Build the approved design in [11-ENDLESS-MODE.md](11-ENDLESS-MODE.md), starting with the forest map.
- Playtest the forest map before adding the other three. The forest map is built since 2026-12-26.

### Milestones

- M1: Rendered map and touch prototype.
- M2: Enemy waves move and leak.
- M3: Towers attack and enemies can be defeated.
- M4: Complete playable level with hero and economy.
- M5: Five-level campaign with local saves.
- M6: Release candidate.

### Risk register

| Risk | Impact | Mitigation |
|---|---|---|
| Skia/native compatibility | Build delays | Validate Expo SDK compatibility in Week 1 |
| Frame drops on low-end devices | Poor playability | Profile early; cap entities/effects |
| Scope creep in hero mechanics | Schedule slip | One hero, two active abilities in MVP |
| Content balancing takes longer | Rework | Data-driven values and automated simulations |
| SQLite migration/data loss | Lost progress | Transactional migrations and upgrade tests |
| Art asset workload | Delayed polish | Use placeholder shapes first; replace incrementally |
| iOS build access/signing | Release delay | Verify Apple build/signing path early |

### Claude Code workflow

- Implement one vertical slice at a time.
- Ask Claude to inspect existing code before changing architecture.
- Require tests for engine rules and persistence.
- Keep `CLAUDE.md` current when conventions change.
- Review every generated diff, dependency and native configuration.
- Run lint, typecheck and tests after each meaningful change.
