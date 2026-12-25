# CLAUDE.md — Kingdom Guardians

## Project overview

Build **Kingdom Guardians**, a 2D top-down fantasy medieval tower defense game for Android and iOS using React Native, Expo and TypeScript.

It is a fully offline, single-player game. Players defend a kingdom by building towers at fixed pads, upgrading defenses, commanding one hero and surviving enemy waves across a campaign.

## Approved product decisions — do not change without asking

- Art direction: fantasy medieval (knights, goblins, orcs, skeletons, trolls and dragons).
- Camera: 2D top-down.
- Tower placement: fixed authored build locations only.
- Progression: campaign with multiple worlds and levels.
- Difficulty: easy to learn, progressively challenging.
- Heroes: included.
- MVP: one world, five levels, four towers, five enemy types plus a boss variant, one hero, two active hero abilities.
- Offline single-player: no required backend, account, network connection, cloud save or online service.

## Source-of-truth documentation

Read the relevant document before implementing a feature:
- `docs/01-GDD.md` or root `01-GDD.md`: game design.
- `docs/02-SRS.md`: requirements.
- `docs/03-MVP-SCOPE.md`: scope and acceptance criteria.
- `docs/04-TECHNICAL-ARCHITECTURE.md`: architecture.
- `docs/05-SQLITE-SCHEMA.md`: persistence.
- `docs/06-GAME-ENGINE-SPEC.md`: engine rules.
- `docs/07-DEVELOPMENT-ROADMAP.md`: phases.
- `docs/08-TESTING-STRATEGY.md`: QA.

If documents are stored in the project root rather than `docs/`, use the root paths. Do not invent conflicting requirements. If a requirement is ambiguous, identify the ambiguity and propose the smallest decision needed.

## Technology rules

- Expo + React Native + TypeScript.
- TypeScript strict mode.
- React Native Skia for battlefield rendering.
- Zustand for UI/session state only.
- Expo SQLite for durable local data.
- Gesture Handler for touch input.
- Reanimated for UI animation.
- Expo Audio for music and SFX.
- Zod for runtime validation of content and externalized data.
- Expo Router for navigation unless the existing project has an established equivalent.
- Use Expo-compatible package versions. Before adding/upgrading native dependencies, check compatibility with the installed Expo SDK and use the appropriate Expo installation command.

Do not add a backend or network dependency for core gameplay.

## Architecture boundaries

- `domain/` and `engine/` must be pure TypeScript. Do not import React, React Native, Skia, Expo, Zustand or SQLite into domain rules.
- `presentation/` renders UI and maps input to application commands.
- `src/application/` coordinates use cases and sessions. Root `app/` holds Expo Router routes only.
- `content/` contains typed, version-controlled world/level/tower/enemy/hero data.
- `infrastructure/` contains SQLite, audio, asset and platform adapters.
- Engine state is authoritative for real-time gameplay.
- Zustand must not contain a per-frame copy of all entities.
- SQLite stores durable settings and progression, not frame-by-frame simulation state.

## Gameplay rules

- Enemies follow authored waypoint paths; do not implement general pathfinding unless explicitly approved.
- Towers may be built only on configured, empty build pads.
- Build, upgrade, sell, reward and ability commands must be validated by domain/application logic.
- Tower targeting must respect range, movement class and targeting policy.
- Use deterministic tie-breaks for target selection.
- Rewards, leaks, deaths and level outcome transitions must happen once only.
- Pause freezes simulation time and all simulation timers.
- 2x speed changes simulation time, not the UI animation clock.
- One hero is supported in MVP.
- Hero abilities must be real domain effects, not cosmetic-only UI actions.
- Victory requires all configured wave/objective conditions.
- Defeat occurs at zero kingdom lives unless a level explicitly defines another condition.

## Engine implementation rules

- Use a fixed timestep with capped frame delta and a maximum step count per rendered frame.
- Reset timing accumulator after app suspension; resume into paused state.
- Inject random sources if randomness is needed; use seeded randomness in tests.
- Do not use `Date.now()` inside simulation systems.
- Do not perform SQLite, file or network operations inside the frame loop.
- Use typed commands/events and explicit state transitions.
- Avoid mutating state from rendering components.
- Avoid unnecessary per-frame allocations; profile before optimizing.
- Define and enforce active entity/effect limits.

## Content rules

- Use stable IDs for every world, level, tower, enemy, hero, ability, build pad and wave.
- Keep balance values data-driven.
- Validate content with Zod or equivalent at load/build time.
- Use normalized coordinates for authored map paths and pads.
- Do not put executable logic in content data.
- Add content validation tests whenever new content is added.
- Never silently rename an ID used by saved progress; provide a migration/alias strategy.

## SQLite rules

- Use numbered migrations; never modify a migration that may have shipped.
- Apply migrations transactionally.
- Use parameterized queries.
- Enable and use foreign keys.
- Save result and unlock changes atomically.
- Preserve best results; a replay must not downgrade previous best progress.
- Do not write to SQLite every frame.
- Add tests for every migration and repository operation.
- Data reset must require an explicit confirmation.

## UI and UX rules

- Landscape-first is the current design recommendation; confirm orientation during prototype and implement safe-area-aware responsive layout.
- Keep enemies, paths, build pads, range overlays and HUD visually distinguishable.
- Use large touch targets and clear feedback for invalid actions.
- Provide pause/resume and visible game speed controls.
- Support sound/music mute and volume settings.
- Do not rely on color alone to communicate status.
- Provide loading, empty, disabled and error states.
- Avoid excessive flashing, screen shake and particles.

## UI/UX Development Standards

Before implementing or modifying any screen, read:

- docs/UI-UX-GUIDELINES.md
- docs/01-GDD.md
- docs/02-SRS.md

All UI/UX work must follow the approved Kingdom Guardians design system.

Do not implement generic interfaces. Preserve the battlefield-first layout,
fantasy medieval visual identity, responsive landscape design,
and reusable component architecture.

## Code quality

- Prefer small, focused modules and explicit types.
- Avoid `any`; use `unknown` plus validation at boundaries when needed.
- Do not create giant components or giant engine classes.
- Keep business rules out of UI components.
- Use named constants/configuration rather than magic numbers.
- Handle errors explicitly; do not swallow exceptions.
- Do not add dependencies for functionality that can be implemented cleanly with existing packages.
- Do not introduce premature abstractions; keep the MVP simple but modular.

## Required workflow for every task

1. Inspect the existing files and understand the current implementation before editing.
2. Identify the relevant requirement and acceptance criteria.
3. Propose a short implementation plan for non-trivial tasks.
4. Implement the smallest coherent vertical slice.
5. Add or update tests for behavior and edge cases.
6. Run typecheck, lint and relevant tests.
7. Report changed files, behavior, test commands/results and remaining risks.
8. Do not claim tests passed unless they were actually run.

## Commands

Use the scripts that actually exist in `package.json`. Prefer to maintain:
- `npm run typecheck`
- `npm run lint`
- `npm test`
- `npx expo start`
- `npx expo-doctor`

Do not invent scripts. If a script is missing, explain and add it only when appropriate.

## Git and safety

- Do not delete or overwrite user work without explicit approval.
- Do not reset branches, rewrite Git history, or force-push.
- Do not commit secrets, signing keys, API keys or personal data.
- Keep `.env` files and credentials out of version control.
- Do not add analytics, ads, tracking or online services without explicit approval.
- Before changing app identifiers, signing configuration, native project files or release settings, explain the impact.

## Definition of done

A task is complete when:
- Requirements are met.
- Types compile.
- Relevant tests pass.
- UI states and edge cases are handled.
- No unnecessary network dependency is introduced.
- Documentation is updated when architecture, schema, content format or workflow changes.
- A concise implementation summary and test report are provided.
