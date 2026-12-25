# Software Requirements Specification (SRS)
## Kingdom Guardians

### 1. Purpose

This SRS defines functional and non-functional requirements for an offline, single-player mobile tower defense game for Android and iOS.

### 2. Scope

The application includes campaign navigation, authored levels, real-time tower defense simulation, towers, enemies, a hero, rewards, local persistence, settings and audio. It excludes online multiplayer, accounts, cloud saves, live services and server APIs in the MVP.

### 3. Users and actors

- Player: the sole human actor.
- Local application: simulation, content loader, persistence and settings services.
- Operating system: lifecycle, audio focus, safe areas and app suspension/resumption.

### 4. Functional requirements

**FR-001 Application startup**
- The app shall load without network access.
- The app shall initialize local database migrations before reading progression.
- If local data is unavailable or invalid, the app shall provide safe recovery without crashing.

**FR-002 Campaign**
- The player shall browse available worlds and levels.
- Locked levels shall display their unlock requirement.
- The player shall launch completed levels again.
- Completion shall unlock configured subsequent content.

**FR-003 Level setup**
- The app shall load a level definition containing map, route, build pads, waves, starting resources, lives and hero configuration.
- The app shall validate required content before starting simulation.

**FR-004 Tower construction**
- The player shall build a tower only on an available fixed build pad.
- The app shall prevent construction when gold is insufficient or the pad is occupied.
- Successful construction shall deduct the configured cost.
- The app shall persist no mid-level state in MVP unless crash-resume is explicitly implemented.

**FR-005 Tower upgrades and selling**
- The player shall inspect a tower's level, stats and available upgrade.
- The app shall deduct upgrade cost only after validation.
- The app shall allow selling according to the configured refund policy.
- The app shall prevent invalid levels and duplicate transactions.

**FR-006 Enemy simulation**
- Enemies shall spawn according to wave definitions.
- Enemies shall follow their assigned waypoint path.
- Enemies shall have health and movement attributes.
- Enemies reaching the exit shall reduce kingdom lives.
- Dead or escaped enemies shall be removed from active combat state safely.

**FR-007 Combat**
- Eligible towers shall acquire targets according to their targeting policy.
- Towers shall attack according to range, cooldown and attack type.
- Projectiles shall travel and resolve hits deterministically within the simulation model.
- Damage shall account for armor/resistance and effect modifiers.
- Area attacks shall apply to all valid targets within the defined area.
- Air/ground targeting restrictions shall be respected.

**FR-008 Hero**
- The player shall deploy the configured hero.
- The player shall issue movement commands to valid locations if enabled by the level.
- The hero shall attack eligible enemies within range.
- Ground enemies with a contact attack shall damage the hero when passing within contact range, without stopping.
- A defeated hero shall respawn after the configured delay.
- The player shall activate available abilities when cooldown and resource conditions are met.
- Ability cooldowns and effects shall update with simulation time.

**FR-009 Waves**
- The app shall execute waves in configured order.
- The app shall show wave status and remaining enemies.
- The player shall start wave 1 manually. Later waves shall start when the configured countdown ends or when the player starts them early.
- A level shall not be marked won while required active enemies or boss objectives remain.

**FR-010 Economy**
- The app shall grant configured rewards for defeated enemies.
- The app shall display current gold and lives.
- All purchases shall be validated and applied atomically in game state.

**FR-011 Victory and defeat**
- Victory shall occur when all required waves/objectives are complete.
- Defeat shall occur when kingdom lives reach zero, unless the level defines a different loss condition.
- If both conditions are met in the same tick, defeat takes precedence.
- The results screen shall show stars, score, unlocks and replay/continue actions.

**FR-012 Progression**
- Victories and defeats shall both count as attempts.
- The app shall save completion, best result and unlocked content locally.
- Replaying a level shall not downgrade a previously achieved best result.
- Progress writes shall be transactional.

**FR-013 Pause and speed**
- The player shall pause/resume simulation.
- The player may select supported speeds (recommended 1x and 2x).
- Pausing shall stop simulation time, enemy movement, cooldowns and projectile updates.

**FR-014 Settings**
- The player shall change music and SFX volume and mute states.
- The app shall persist settings locally.
- Optional haptics and reduced effects shall be configurable.

**FR-015 Offline operation**
- All campaign and gameplay content included in the build shall be available offline.
- The app shall not make a network request to start, play, save or complete a level.

### 5. Non-functional requirements

**NFR-001 Performance:** target stable 60 FPS on agreed mid-range devices; allow adaptive rendering quality and test 30 FPS fallback where necessary.

**NFR-002 Responsiveness:** touch feedback should be immediate; game simulation must not block the JS/UI thread with large synchronous database operations.

**NFR-003 Reliability:** no unhandled exceptions during normal gameplay, pause/resume or navigation.

**NFR-004 Data integrity:** schema migrations and progression updates must be transactional and versioned.

**NFR-005 Offline:** airplane-mode testing shall confirm all core functionality.

**NFR-006 Compatibility:** support the Android and iOS versions permitted by the selected Expo SDK and release policy; document the minimum OS versions before release.

**NFR-007 Maintainability:** TypeScript strict mode, modular engine systems, typed content schemas and automated tests.

**NFR-008 Accessibility:** scalable text, readable contrast, large touch targets and non-color-only state indicators.

**NFR-009 Battery/thermal:** avoid unbounded loops, excessive particle counts and unnecessary background simulation.

**NFR-010 Privacy:** no account, analytics or personal data collection in MVP. If diagnostics are added later, obtain appropriate consent and disclose data practices.

### 6. Data requirements

- Content definitions: worlds, levels, waves, towers, enemies, heroes, abilities and maps.
- Local data: player profile, settings, level progress, unlocks and optional statistics.
- Content identifiers must be stable and unique.
- Save schema must include a version and support migrations.

### 7. Business rules

- Tower construction is allowed only at authored build pads.
- One tower occupies one pad unless a level explicitly defines otherwise.
- A level has one configured hero in MVP.
- Tower and hero stats are defined by content data.
- All gold changes must pass through the economy service.
- A completed result may update best progress but must never reduce a previous best.
- Simulation is frozen while paused or app lifecycle policy marks the game suspended.

### 8. Acceptance overview

A release candidate is acceptable when all MVP requirements pass, no critical/high severity defects remain, offline operation is verified, save migrations pass, and target-device performance is within the agreed budget.
