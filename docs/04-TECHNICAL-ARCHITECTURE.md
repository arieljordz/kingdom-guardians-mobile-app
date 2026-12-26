# Technical Architecture
## Kingdom Guardians — React Native + Expo + TypeScript

### 1. Architecture goals

- Offline-first and single-player.
- Simulation independent from React component lifecycle.
- Data-driven content and balance.
- Predictable deterministic combat.
- Testable domain systems.
- Smooth rendering on mobile devices.
- Simple local persistence with versioned migrations.

### 2. Recommended stack

| Concern | Technology |
|---|---|
| App runtime | Expo + React Native |
| Language | TypeScript, strict |
| Game rendering | React Native Skia |
| UI animation | Reanimated |
| Touch gestures | React Native Gesture Handler |
| UI/session state | Zustand |
| Local database | Expo SQLite |
| Audio | Expo Audio |
| Navigation | Expo Router |
| Validation | Zod |
| Unit tests | Jest with `jest-expo` |
| E2E | Maestro or Detox after native build pipeline is stable |
| Quality | ESLint, Prettier, TypeScript compiler |

Use Expo development builds for native modules that require custom native configuration. Verify package compatibility with the selected Expo SDK using Expo's dependency validation tools. Avoid upgrading core runtime dependencies independently.

### 3. High-level layers

1. Presentation: screens, HUD, menus, panels and accessibility.
2. Application: use cases, session orchestration, commands and selectors.
3. Domain: simulation state, entities, combat rules, economy and progression rules.
4. Content: typed world/level/tower/enemy/hero definitions.
5. Infrastructure: SQLite repositories, audio adapters, asset loading and platform lifecycle.

`app/` at the project root is reserved for Expo Router routes. The application layer lives in `src/application/`; do not create `src/app/`, which Expo Router can also treat as a route folder.

Dependency direction should point inward. Domain code must not import React Native, Skia, SQLite or Expo modules.

### 4. Suggested project structure

```text
kingdom-guardians/
├── app/                         # Expo Router screens/routes
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── campaign/
│   ├── settings/
│   └── game/[levelId].tsx
├── src/
│   ├── application/              # use cases, controllers, session facade
│   ├── presentation/
│   │   ├── components/
│   │   ├── screens/
│   │   ├── game/
│   │   └── theme/
│   ├── domain/
│   │   ├── entities/
│   │   ├── value-objects/
│   │   ├── systems/
│   │   ├── rules/
│   │   └── ports/
│   ├── engine/
│   │   ├── GameEngine.ts
│   │   ├── GameClock.ts
│   │   ├── GameLoop.ts
│   │   ├── systems/
│   │   ├── math/
│   │   └── events/
│   ├── content/
│   │   ├── schemas/
│   │   ├── worlds/
│   │   ├── levels/
│   │   ├── towers/
│   │   ├── enemies/
│   │   └── heroes/
│   ├── infrastructure/
│   │   ├── database/
│   │   ├── repositories/
│   │   ├── audio/
│   │   └── assets/
│   ├── store/
│   ├── hooks/
│   ├── utils/
│   └── types/
├── assets/
│   ├── images/
│   ├── sprites/
│   ├── audio/
│   └── fonts/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── fixtures/
├── docs/
├── CLAUDE.md
├── app.json
├── package.json
└── tsconfig.json
```

### 5. State ownership

- Engine owns authoritative real-time simulation state.
- Zustand owns presentation/session state: selected pad, selected tower, open panels, pause menu, speed selection and screen state.
- SQLite owns durable player settings and campaign progress.
- Content files own static definitions.
- Do not mirror every frame of the full simulation into Zustand. Publish compact render snapshots/events at a controlled cadence.

### 6. Core interfaces

```ts
export type EntityId = string;
export type Team = "player" | "enemy";
export type MovementClass = "ground" | "air";

export interface Vec2 {
  x: number;
  y: number;
}

export interface DamagePacket {
  amount: number;
  damageType: "physical" | "magic" | "explosive" | "true";
  sourceId: EntityId;
}

export interface GameCommand {
  type:
    | "START_WAVE"
    | "BUILD_TOWER"
    | "UPGRADE_TOWER"
    | "SELL_TOWER"
    | "SET_TOWER_TARGETING"
    | "MOVE_HERO"
    | "ACTIVATE_HERO_ABILITY"
    | "PAUSE"
    | "RESUME"
    | "SET_SPEED";
  payload?: unknown;
}

export interface GameSystem {
  update(state: GameState, deltaSeconds: number): void;
}

export interface ProgressRepository {
  getLevelProgress(levelId: string): Promise<LevelProgress | null>;
  saveLevelResult(result: LevelResult): Promise<void>;
}
```

Replace `unknown` command payloads with a discriminated union per command before production implementation.

### 7. Engine orchestration

Recommended update order per simulation tick:
1. Apply queued gameplay commands. Pause, resume and speed are session controls handled outside the tick (see the engine spec, section 3).
2. Update wave scheduler and spawn queue.
3. Update enemy movement.
4. Update hero movement, attacks and respawn, then enemy contact attacks against the hero, then boss special attacks.
5. Update tower target acquisition and attack timers.
6. Update projectiles.
7. Resolve damage and status effects.
8. Resolve enemy deaths and rewards.
9. Resolve escaped enemies and kingdom lives.
10. Evaluate level outcome (defeat before victory), then wave completion.
11. Publish a render snapshot and events.

This order must be stable and documented. If a system needs a different order, add an explicit test.

### 8. Content pipeline

Each content definition must:
- Have a stable ID and schema version.
- Be validated at load/build time.
- Reference existing assets and other content IDs.
- Avoid executable gameplay logic inside JSON-like data.
- Include balance values and display metadata.
- Be covered by content validation tests.

Use TypeScript objects or JSON validated by Zod. Prefer authored waypoint coordinates normalized to map dimensions (0..1) so maps can scale across aspect ratios.

### 9. Rendering

React Native Skia renders the battlefield:
- Background and route.
- Build pads and range overlays.
- Towers and animation states.
- Enemies and health bars.
- Projectiles and hit effects.
- Hero and ability effects.
- Lightweight particles.

Render from immutable or safely copied snapshots. Avoid allocating large object graphs every frame. Reuse sprite/image resources and cap particle counts. Keep menus/HUD in regular React Native components.

**Layout.** `battleLayout.ts` places the map. The counters are along the top edge and the build controls along the bottom. The wave status and tips go beside the map when there is room, which leaves more height for the battle, and under the counters otherwise. Build pads, entrances and the tallest enemy of each level always stay clear of the controls. Narrow phones get compact controls and tablets get larger ones. Tips only use reserved HUD space.

**Static and moving layers.** Terrain, roads and scenery are drawn once per level and screen size into a single image, or a recorded picture if the device cannot make the image. Everything that moves is recorded once per frame.

**Design system.** Screens take colors, type, spacing, sizes and pictures from `src/presentation/theme/` and are built from `src/presentation/components/`. Routes in `app/` only connect a URL to a screen in `src/presentation/screens/`.

**Art.** `theme/assets.ts` lists every picture, and [10-ASSET-MANIFEST.md](10-ASSET-MANIFEST.md) covers naming, animation sheets, loading and fallbacks for the battlefield. `npm run generate:art` draws them, and replacing a picture with one of the same proportions replaces the art. Towers, units, scenery and most icons are 3D models in `scripts/art/models/`, rendered to ordinary PNG files by `scripts/art/sculpt.js`; the game itself does no 3D work. Models marked `isDetailed` (towers, units and scenery) also get worn edges, a tint per stone and dark contours. Parts used by both towers and scenery, such as arches, windows and banners, are in `models/parts.js`. The backgrounds show the scenery pictures, so run `npm run generate:art backgrounds/` after changing scenery.

**Terrain.** Every level names its `terrain`. `terrainThemes.ts` says which ground, road and scenery each terrain uses, and `colors.battlefield.terrain` holds its tints. A new terrain needs an entry in both, in the schema, and models in `scripts/art/models/lands.js`.

**Attacks and defeats.** `BattleActions` turns engine events into animation frames for the hero and the towers, using the simulation's clock, and `EffectLayer` plays hits and defeats. Shots are drawn above their simulated position on the ground, so they leave from the top of the tower. None of this changes the simulation.

**Walking.** Each enemy has a still picture and an `<id>-walk` sheet with 12 frames of one cycle, in 4 columns. `scripts/art/models/walk.js` moves the legs, arms and body of the models. In battle `getWalkFrame` picks the frame from the distance an enemy has covered, so the steps slow down with a slowed enemy, stop on pause and speed up at 2x without any timer. Held enemies and the reduced effects setting use the still picture. A new enemy needs both pictures and a stride in `battlefieldLayout.ts`. A full run takes several minutes; `npm run generate:art towers/` redraws only the models whose file name contains that text. If a model stands on a different point of its picture, update the anchors in `game/sprites.ts`. New towers, enemies, heroes and worlds need an entry there; tests check this.

### 10. Persistence

SQLite repository layer:
- Initialize database once.
- Set `PRAGMA foreign_keys = ON` when opening the connection, before any transaction.
- Apply numbered migrations in a transaction.
- Use parameterized statements.
- Use transactions for result/progression writes.
- Keep a schema version.
- Store only durable data; never persist every frame.
- Consider an atomic checkpoint only if mid-level resume becomes a product requirement.

### 11. Lifecycle

When app enters background:
- Pause simulation.
- Persist any pending durable result/settings writes.
- Release or pause audio as appropriate.

When app returns:
- Do not silently resume an active wave; show paused state and let player resume.
- Reconcile audio focus and safe-area/layout changes.
- Ensure delta time does not include time spent backgrounded.

### 12. Performance budgets

Initial targets to validate on representative devices:
- 60 FPS preferred; stable 30 FPS fallback.
- Simulation update target under 4–6 ms at expected peak entity count.
- Avoid per-frame SQLite or network operations.
- Pool or reuse transient projectile/particle objects if profiling shows allocation pressure.
- Define a maximum active enemy/projectile/particle count per level and test the cap.

### 13. Architecture decisions to record

- Landscape-first layout recommendation.
- Fixed authored maps and build pads.
- Waypoint path movement, not general pathfinding.
- One hero in MVP.
- Data-driven balance and waves.
- Local-only persistence.
- Engine owns simulation; UI store does not.
