# Testing Strategy
## Kingdom Guardians

### 1. Test pyramid

1. Unit tests: domain rules, engine systems, math and content validation.
2. Integration tests: engine orchestration, economy, progression and SQLite repositories.
3. UI/component tests: menus, panels, HUD state and error feedback.
4. End-to-end tests: navigation, level completion, save/relaunch and reset.
5. Device/performance tests: Android/iOS real hardware, lifecycle, memory and frame pacing.

### 2. Unit test coverage targets

Aim for strong coverage of critical domain logic rather than an arbitrary global percentage:
- Economy and purchase validation: 90%+.
- Wave scheduling and outcome rules: 90%+.
- Movement, targeting and damage: 85%+.
- Content schema validation: 90%+.
- UI components: test key states and user actions.

### 3. Core test cases

**Content**
- Reject unknown tower/enemy references.
- Reject negative health, cost, cooldown or wave counts.
- Reject invalid waypoint paths and duplicate IDs.
- Validate every MVP level before app build.

**Enemy movement**
- Enemy reaches each waypoint in order.
- Large delta consumes movement across waypoints correctly.
- Enemy leak triggers once.
- Ground and air paths remain distinct.

**Waves**
- Spawn count and interval match content.
- Pause/resume does not duplicate spawns.
- Resume works from the paused state.
- Wave 1 waits for the player; later waves start on countdown or early start.
- Wave does not complete while an enemy remains.
- Boss objective blocks victory until resolved.

**Towers**
- Cannot build on occupied/invalid pads.
- Cannot build or upgrade without sufficient gold.
- Correct tower can target supported movement classes only.
- Out-of-range enemies are not acquired.
- Targeting modes choose expected enemy.
- Cooldown is respected at 1x and 2x.

**Projectiles and damage**
- Projectile hits expected target.
- Dead target before impact follows defined behavior.
- Armor/resistance calculation is correct.
- Area damage affects only valid targets within radius.
- Death/reward event fires once despite simultaneous hits.

**Hero**
- Movement stays within allowed map bounds.
- Contact attacks damage the hero without stopping enemies.
- Hero respawns after the configured delay.
- Shield Wall holds ground enemies, slows bosses and ignores air units.
- Ability cannot activate while on cooldown.
- Ability effect expires at expected simulation time.
- Hero defeat does not unexpectedly end level.

**Economy**
- Reward applied once.
- Sell refund matches policy.
- Upgrade cost is deducted once.
- Failed command leaves state unchanged.

**Outcomes**
- Victory occurs only after all requirements complete.
- Defeat takes precedence over victory in the same tick.
- A defeat adds an attempt without changing best results.
- Defeat occurs at zero lives.
- Victory/defeat transition cannot execute twice.
- Best result never regresses.

**Persistence**
- First-run database initialization.
- Migrations from each supported schema version.
- Save/load settings.
- Save result and unlock next level atomically.
- Force-close/relaunch preserves completed progress.
- Reset requires confirmation and restores initial state.

### 4. Integration and E2E scenarios

1. Fresh install → launch offline → first level unlocked.
2. Start level → build Archer → kill Goblin → receive gold.
3. Upgrade tower → verify changed stats and gold.
4. Complete level → verify result and next-level unlock.
5. Force-close app → relaunch → verify progress.
6. Replay with worse result → verify best result remains.
7. Pause during an active spawn → resume → verify no duplicate.
8. Trigger defeat → restart → verify fresh level state.
9. Disable sound → relaunch → verify setting persisted.
10. Reset data → verify first-run state restored.

### 5. Device matrix

Test at minimum:
- Android: one lower/mid-range physical device and one current device.
- iOS: one supported older device and one current device.
- Phone aspect ratios and at least one tablet layout if tablet support is claimed.
- Portrait/landscape behavior according to the chosen orientation policy.
- App background/foreground, screen lock, incoming interruption and low-memory recovery.

### 6. Performance tests

- Profile a worst-case wave with maximum expected enemies, towers, projectiles and particles.
- Record average and percentile frame time, dropped frames, memory and thermal behavior.
- Verify no unbounded entity growth.
- Verify database operations do not run in the frame loop.
- Test 2x speed at peak entity count.
- Establish a lower-device fallback quality profile.

### 7. Release gates

- All critical unit/integration tests pass.
- No critical/high severity defects.
- Offline smoke test passes.
- Migration and save recovery tests pass.
- Android and iOS physical-device smoke tests pass.
- Performance meets agreed minimum-device budget.
- Store permissions/privacy disclosures are accurate.
