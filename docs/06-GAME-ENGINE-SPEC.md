# Game Engine Specification
## Kingdom Guardians

### 1. Engine responsibilities

The engine is a pure TypeScript simulation layer. It does not render UI, access SQLite, play audio or import React Native modules.

Responsibilities:
- Own simulation state and game clock.
- Process player commands.
- Schedule waves and enemy spawns.
- Move enemies and hero.
- Acquire targets and perform attacks.
- Update projectiles and resolve damage.
- Apply economy and leak rules.
- Evaluate victory/defeat.
- Emit typed events and render snapshots.

### 2. Coordinate system

- Use normalized map coordinates (0..1) in content.
- Convert normalized positions to logical canvas coordinates in the renderer.
- Use a consistent logical map size independent of physical pixels.
- Define a single source of truth for world-to-screen conversion.
- Use squared distance for range checks where possible.

### 3. Game loop and time

Use a fixed simulation timestep (recommended 1/30 or 1/60 second) with an accumulator. Rendering may run independently.

Pseudo-flow:

```ts
const FIXED_STEP = 1 / 60;
const MAX_FRAME_DELTA = 0.10;
const MAX_STEPS_PER_FRAME = 12; // 0.10 s at 2x speed

function onFrame(frameDelta: number) {
  engine.applySessionControls(); // pause, resume, speed: always processed
  if (engine.isPaused()) return;

  accumulator += Math.min(frameDelta, MAX_FRAME_DELTA) * engine.speed;

  let steps = 0;
  while (accumulator >= FIXED_STEP && steps < MAX_STEPS_PER_FRAME) {
    engine.update(FIXED_STEP);
    accumulator -= FIXED_STEP;
    steps++;
  }

  publishRenderSnapshot();
}
```

Pause, resume and speed changes are session controls. They are applied outside the fixed tick, so a paused game can always resume. Gameplay commands are applied at the start of a tick and are rejected while paused.

The tick also runs in the `ready` phase so that building works before wave 1, but no wave timer advances until the player starts wave 1.

`MAX_STEPS_PER_FRAME` prevents a spiral of death. If it is reached, discard the remaining whole steps. If the app is backgrounded, reset the accumulator and remain paused on resume. Speed changes simulation time; they must not change real-time UI animations unintentionally.

### 4. Game state

Suggested top-level state:

```ts
interface GameState {
  phase: "ready" | "playing" | "victory" | "defeat"; // pause is separate, so resuming keeps the phase
  levelId: string;
  elapsedSeconds: number;
  speed: 1 | 2;
  gold: number;
  lives: number;
  currentWave: number;
  totalWaves: number;
  enemies: Map<string, EnemyState>;
  towers: Map<string, TowerState>;
  projectiles: Map<string, ProjectileState>;
  hero: HeroState | null;
  buildPads: BuildPadState[];
  pendingSpawns: SpawnEntry[];
  events: GameEvent[];
}
```

For serialization and tests, provide explicit snapshot/clone helpers. Avoid exposing mutable internal Maps to UI code.

### 5. Enemy movement

- Each enemy has a path ID and waypoint index.
- Move toward the current waypoint using speed × delta.
- When a waypoint is reached, advance to the next waypoint.
- Handle large delta values by consuming remaining movement across multiple waypoints.
- When final waypoint is reached, emit one leak event, reduce lives once, then remove the enemy.
- Held enemies do not move; slowed enemies move at reduced speed.
- Flying units use a separate authored path or path class.
- No general pathfinding is needed for fixed authored routes.
- An enemy with `burrow` takes turns above and below the ground. Underground it keeps moving, but towers and the hero cannot target it, area hits do not reach it, and single shots that were already flying miss. A held enemy cannot dig until it is free.

### 6. Wave scheduler

A wave definition includes:
- wave ID and order,
- groups,
- enemy type ID,
- count,
- spawn interval,
- initial delay,
- inter-group delay,
- countdown before the wave (ignored for wave 1),
- optional modifiers.

The player starts wave 1. When a wave completes, the next wave's countdown begins; it starts at zero or when the player starts it early. Only one wave runs at a time.

At most 100 enemies may be active. Further spawns wait for space and are never dropped.

The scheduler must not spawn duplicate enemies after pause/resume or speed changes. Wave completion requires:
- all configured spawns emitted,
- no pending spawn groups,
- no active enemies belonging to the wave,
- any required boss/objective completed.

### 7. Tower placement

Each build pad has stable ID, normalized position, allowed tower categories and occupancy state.

Build command validation:
1. Level is in the `ready` or `playing` phase.
2. Pad exists and is empty.
3. Tower type is unlocked/allowed.
4. Player has sufficient gold.
5. Tower definition is valid.
6. Deduct gold and create tower atomically in simulation state.

### 8. Target acquisition

Tower target candidates must:
- be alive,
- be within tower range,
- match ground/air targeting capability,
- satisfy any status/visibility rules.

Targeting strategies:
- First: enemy closest to the exit along its route, so routes of different lengths compare fairly.
- Last: enemy farthest from the exit along its route.
- Strongest: highest current health.
- Closest: smallest distance to tower.

Break ties by spawn order (lowest entity number). A tower keeps its target while it stays valid; changing the policy makes it choose again. Reacquire target when target dies, exits range or becomes invalid.

### 9. Attack and projectile model

Tower attack definitions include:
- damage,
- damage type,
- cooldown,
- range,
- projectile speed or instant-hit mode,
- target class,
- optional area radius,
- optional status effect.

Use simulation-time cooldowns. A projectile stores source ID, target ID, position, speed, damage packet and optional area radius. A projectile follows its target. If the target is gone, it continues to the target's last position: area shots still explode there, and single-target shots miss. Projectiles never retarget. An area hit affects every enemy in the radius that the tower is allowed to target. At most 200 projectiles may be active; towers hold fire above that.

### 10. Damage and status effects

Damage resolution pipeline:
1. Validate target is alive.
2. Resolve base damage.
3. Apply resistance: `damage × (1 − resistance)` for the packet's damage type. Resistance is 0 to 0.9 per type; `true` damage ignores it.
4. Apply vulnerability/buff/debuff modifiers.
5. Clamp health to zero.
6. Emit damage event.
7. Resolve death exactly once.

Status effects must define duration, tick interval, stacking policy (refresh, stack, replace or ignore), and source attribution. Avoid ambiguous stacking.

Slow does not stack: an equal or stronger slow replaces the current one and restarts its duration; a weaker one is ignored. Enemies with `isImmuneToSlow` are never slowed, but frost still damages them.

### 11. Hero simulation

Hero state includes health, position, destination, attack cooldown, target, ability cooldowns and status effects.

- The hero walks in a straight line at a defined speed and stays inside the map bounds. Destinations off the map are pulled inside.
- The hero attacks the closest valid enemy in range, also while walking.
- The hero's body never blocks enemies. Only Shield Wall can hold them.
- Ground enemies with a contact attack hit the hero on their own cooldown while within contact range. They never stop or change route.
- Shield Wall holds ground enemies in its radius at activation; bosses are slowed and air units are unaffected. Held enemies cannot move or strike the hero, but can still be damaged.
- Rally raises the attack speed of towers in its radius at activation. Reactivating refreshes the effect; it does not stack.
- Both abilities are centered on the hero and need no target.
- Basic attacks use deterministic target acquisition.
- Ability activation validates cooldown and target/location requirements.
- Abilities are implemented as domain effects, not UI-only animations.
- On defeat the hero is removed from combat and respawns at full health at the level's hero start position after `respawnSeconds`. Ability cooldowns keep running.

### 11a. Boss special attacks

- A boss may have one special attack, defined in enemy content. It cycles through cooldown, warning and strike.
- The Forest Guardian's Root Slam stops every tower in its radius from firing for a few seconds. The radius is measured where the boss stands when it lands.
- Below a set share of health the boss is enraged and uses the shorter cooldown.
- Using Shield Wall on the boss during the warning cancels the attack and restarts the cooldown.
- Special attacks update after the hero and before towers.

### 11b. Hazards

- A level may have hazards: freezing weather with a fixed position and radius. Each one cycles through cooldown, warning and strike.
- The cooldown only runs while a wave is active, so nothing freezes while the player prepares. A warning that has started always runs to its end.
- A strike stops every tower in its radius from firing for `freezeSeconds`, except towers that Rally is boosting at that moment.
- Every hazard level keeps at least two pads out of reach. A test checks this.

The order of one tick is: commands, waves, enemy movement, burrowing, hero, boss attacks, hazards, towers, projectiles, deaths, escapes, outcome.

### 11c. Endless battles

See [11-ENDLESS-MODE.md](11-ENDLESS-MODE.md). These rules only apply when the plan has `endless` rules:
- The engine plans each wave when it is first needed, and there is no last wave, so the battle cannot be won.
- Upgrading a tower at its highest level reinforces it.
- Completing a boss wave returns lives, never above the starting lives.
- Starting a wave during the countdown pays gold for the skipped seconds, rounded down.

### 12. Economy and game outcome

All gold mutations pass through EconomySystem. Reward events must be idempotent. Selling tower refund is based on total invested cost and configured refund percentage, rounded down. Shots already in flight from a sold tower still land.

Victory:
- all waves spawned,
- no active enemies,
- no unresolved objective.

Defeat:
- lives <= 0 or explicit level failure condition.

Outcome transitions are one-way and may execute only once. If both conditions are met in the same tick, defeat takes precedence. An enemy killed on the tick it reaches the exit counts as defeated and does not leak.

### 13. Events and rendering snapshots

Use typed events such as:
- `EnemySpawned`
- `EnemyDamaged`
- `EnemyDefeated`
- `EnemyEscaped`
- `TowerBuilt`
- `TowerUpgraded`
- `TowerSold`
- `GoldChanged`
- `LifeChanged`
- `WaveStarted`
- `WaveCompleted`
- `HeroAbilityActivated`
- `SpecialAttackWarning`, `SpecialAttackStruck`
- `HazardWarning`, `HazardStruck`
- `LevelWon`
- `LevelLost`

The renderer consumes compact snapshots. Audio/UI effects subscribe to events but cannot mutate simulation state directly.

### 14. Determinism and testability

- Inject random number generator if randomness is used.
- Prefer seeded randomness for reproducible tests.
- Use fixed simulation steps.
- Avoid Date.now() inside domain systems.
- Test edge cases: zero health, simultaneous hits, target death before projectile impact, enemy escaping on same tick as death, pause during spawn, and speed changes.
