# Kingdom Guardians — UI/UX Design and Implementation Guidelines

## 1. Your Role

Act as a Senior Mobile Game UI/UX Designer, Senior React Native Developer, and Game Interface Engineer.

Your task is to design and implement a premium-quality, polished, intuitive, mobile-first UI/UX experience for **Kingdom Guardians**, a fantasy medieval tower defense game.

Do not create a generic mobile application interface.

The result should feel like a professionally developed commercial fantasy tower defense game, with cohesive visual identity, immersive battlefield presentation, intuitive controls, smooth animations, and excellent usability.

You are responsible for both:

- UI/UX design quality.
- Actual working React Native implementation.

Do not stop after creating static mockups. Implement functional screens and interactions.

---

## 2. Approved Game Design — Do Not Change

Follow these approved decisions:

| Category         | Decision                                 |
| ---------------- | ---------------------------------------- |
| Game             | Kingdom Guardians                        |
| Genre            | Tower Defense                            |
| Art direction    | Fantasy medieval                         |
| Camera           | 2D top-down                              |
| Orientation      | Landscape-first                          |
| Platform         | Android and iOS                          |
| Framework        | React Native + Expo                      |
| Language         | TypeScript                               |
| Rendering        | React Native Skia                        |
| State management | Zustand                                  |
| Animation        | React Native Reanimated                  |
| Touch input      | React Native Gesture Handler             |
| Persistence      | Expo SQLite                              |
| Game mode        | Offline single-player                    |
| Tower placement  | Fixed build locations                    |
| Progression      | Multi-world campaign                     |
| Difficulty       | Easy to learn, progressively challenging |
| Heroes           | Included                                 |

The MVP includes:

- Enchanted Forest world.
- Five playable levels.
- Archer Tower.
- Mage Tower.
- Cannon Tower.
- Frost Tower.
- Three tower upgrade levels.
- One hero: Sir Aldric.
- Two active hero abilities.
- Multiple enemy types and a boss encounter.

Do not introduce online multiplayer, accounts, backend services, advertisements, or mandatory network functionality.

---

# 3. Overall UI/UX Design Direction

Create a polished fantasy medieval visual identity.

### Visual inspiration

The approved target is `docs/references/kingdom-guardians-3d-hud-reference.png`: lit, 3D-looking art on textured ground, with slate and bronze controls on a stone ledge. The camera stays top-down and the authored paths stay as they are.

Use design inspiration from professional fantasy strategy and tower defense games.

The interface should combine:

- Medieval fantasy artwork.
- Dark slate panels with bronze rims, and carved stone.
- Gold metallic accents.
- Decorative borders.
- Illustrated tower and hero icons.
- Fantasy typography.
- Subtle shadows and depth.
- Smooth and meaningful animations.
- High-quality battlefield presentation.

Avoid:

- Generic Bootstrap-looking interfaces.
- Generic dashboard designs.
- Excessively flat UI.
- Plain rectangular buttons everywhere.
- Excessive gradients.
- Excessive borders.
- Too many competing colors.
- Oversized interface panels.
- Emoji used as final game artwork.
- Excessive visual effects that obscure gameplay.

The battlefield must remain the primary visual focus.

**Design priority:**

1. Gameplay visibility.
2. Clear information hierarchy.
3. Easy touch interaction.
4. Visual consistency.
5. Immersive fantasy atmosphere.
6. Animation and decorative polish.

---

# 4. Design System

Create a centralized design system before implementing individual screens.

Create reusable theme files.

Suggested structure:

```
src/presentation/theme/
├── colors.ts
├── typography.ts
├── spacing.ts
├── dimensions.ts
├── shadows.ts
├── borders.ts
├── animations.ts
├── assets.ts
└── index.ts
```

### 4.1 Color palette

Use these colors as the initial design foundation.

| Token        | Color   | Usage                 |
| ------------ | ------- | --------------------- |
| Slate        | #2A2D32 | Main HUD backgrounds  |
| Light Slate  | #434850 | Secondary panels      |
| Bronze       | #A77B42 | Rims of controls      |
| Gold         | #C69A42 | Primary highlights    |
| Light Gold   | #E6C778 | Selected states       |
| Crimson      | #873E39 | Health and danger     |
| Magic Blue   | #536C8C | Magic and abilities   |
| Frost Blue   | #8FC9E8 | Frost effects         |
| Parchment    | #E9D9B5 | Text and panels       |
| Stone        | #77736A | Disabled controls     |
| White        | #FFFFFF | Primary contrast text |

Create semantic tokens:

```
export const colors = {
  background: {
    primary: "#2A2D32",
    secondary: "#434850",
  },
  accent: {
    gold: "#C69A42",
    goldLight: "#E6C778",
  },
  status: {
    health: "#873E39",
    magic: "#536C8C",
    frost: "#8FC9E8",
    success: "#5E9562",
    warning: "#D69A3A",
    danger: "#B94B43",
  },
  text: {
    primary: "#FFFFFF",
    secondary: "#E9D9B5",
    muted: "#B8B09F",
  },
};
```

Do not hard-code colors throughout components. Use theme tokens.

### 4.2 Typography

Use a readable fantasy-inspired font for headings and a clean font for gameplay information.

Recommended hierarchy:

- Game title: decorative fantasy display font.
- Screen title: bold fantasy heading.
- Panel heading: semibold.
- Body text: readable sans-serif.
- Resource counters: bold, tabular numbers.
- Small labels: clear and legible.

Never sacrifice readability for decorative typography.

### 4.3 Spacing

Use a consistent spacing scale.

```
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};
```

Use consistent padding, alignment, icon sizes, button heights and panel spacing.

### 4.4 Reusable components

Create reusable components instead of repeating styles.

Required components:

```
src/presentation/components/
├── buttons/
│   ├── PrimaryButton.tsx
│   ├── SecondaryButton.tsx
│   ├── IconButton.tsx
│   └── AbilityButton.tsx
├── panels/
│   ├── FantasyPanel.tsx
│   ├── ModalPanel.tsx
│   └── TooltipPanel.tsx
├── resources/
│   ├── GoldCounter.tsx
│   ├── LivesCounter.tsx
│   └── WaveIndicator.tsx
├── icons/
├── progress/
├── cards/
├── feedback/
└── layout/
```

Every component must support the necessary states:

- Default.
- Pressed.
- Selected.
- Disabled.
- Loading, if applicable.
- Error, if applicable.

---

# 5. Main Gameplay HUD

The gameplay HUD is the most important interface in the game.

Build a clean landscape HUD that maximizes battlefield visibility.

## 5.1 HUD layout

Use five functional areas:

1. Top status bar.
2. Central battlefield.
3. Bottom tower construction bar.
4. Hero controls.
5. Contextual selection panel.

The HUD must adapt to different phone and tablet aspect ratios.

### 5.2 Top status bar

Display:

- Current level.
- Current wave / total waves.
- Gold.
- Kingdom lives.
- Pause.
- Game speed.

Arrangement:

```
(portrait) Sir Aldric      (gold 450) (lives 18) (Wave 3/8)      [1x] [II]
           [health bar]       wave status, level name or tip
```

On long phones the status line moves under the speed and pause buttons, beside the map, so the battle gets its height.

Requirements:

- Gold updates immediately after purchases and rewards.
- Lives update immediately when enemies escape.
- Wave counter updates when a wave starts.
- Low-life states must be visually noticeable.
- Pause and speed controls must always remain accessible.
- Use compact, readable resource indicators.
- Avoid unnecessarily large status panels.

### 5.3 Battlefield

The battlefield occupies the largest available area.

It must display:

- Fantasy environment.
- Enemy path.
- Fixed tower build pads.
- Existing towers.
- Enemies.
- Hero.
- Projectiles.
- Health bars.
- Range indicators.
- Ability effects.

Requirements:

- Enemies must remain visually distinguishable from terrain.
- Build pads must be easy to identify.
- Selected towers must have a visible selection indicator.
- Tower range must be shown when selecting a tower.
- Invalid placement must provide feedback.
- Battlefield decorations must never obscure gameplay information.

Use React Native Skia for the battlefield rendering layer.

Use React Native components for the HUD and menus.

Do not put all gameplay UI inside the Skia canvas.

### 5.4 Bottom tower construction bar

The controls stand on a stone ledge: hero abilities at the left, tower cards in the middle, the start-wave button at the right.

Display four tower cards:

| Tower  | Cost |
| ------ | ---- |
| Archer | 100  |
| Mage   | 150  |
| Cannon | 175  |
| Frost  | 125  |

Each card must display:

- Tower artwork or icon.
- Tower name.
- Gold cost.
- Selected state.
- Disabled state when the player cannot afford it.

Interaction:

1. Player taps a tower card.
2. Tower card becomes selected.
3. Available build pads become highlighted.
4. Player taps a valid build pad.
5. Tower is constructed.
6. Gold is deducted.
7. Placement animation plays.
8. Tower selection is cleared.

If the player has insufficient gold:

- Disable the tower card or indicate insufficient resources.
- Show clear feedback.
- Do not allow invalid construction.

Keep the tower bar compact enough that the battlefield remains visible.

### 5.5 Hero controls

The portrait and health are in the top left corner. The abilities are eight-sided stone buttons in the bottom left corner. Do not show values the game does not have, such as a hero level or ability charges.

Display:

- Sir Aldric portrait.
- Hero health bar.
- Hero selection indicator.
- Shield Wall ability.
- Rally ability.
- Ultimate ability placeholder for future expansion.

Ability buttons must display:

- Ability artwork.
- Cooldown overlay.
- Ready state.
- Disabled state.
- Activation feedback.

When the hero is selected, provide clear battlefield feedback.

Do not let hero controls overlap the tower construction cards.

### 5.6 Contextual tower information panel

When a player taps an existing tower, show a contextual panel.

Display:

- Tower name.
- Tower level.
- Damage.
- Attack speed.
- Range.
- Upgrade cost.
- Upgrade description.
- Sell button.
- Targeting mode.

Targeting options:

- First.
- Last.
- Strongest.
- Closest.

Requirements:

- Show the tower's attack range.
- Show upgrade benefits before purchase.
- Clearly display the sell refund.
- Disable unavailable upgrades.
- Close the panel when tapping outside it.
- Do not permanently occupy battlefield space with this panel.

### 5.7 Wave notifications

Create short, polished notifications:

- Wave incoming.
- Wave started.
- Boss incoming.
- Boss defeated.
- Enemy escaped.
- Victory.
- Defeat.

Notifications must not block important gameplay controls.

Use a short entrance and exit animation.

---

# 6. Required Screens

Implement all of the following screens with a consistent design system.

## 6.1 Splash Screen

Requirements:

- Kingdom Guardians logo.
- Fantasy background.
- Subtle animation.
- Loading indicator.
- Smooth transition to main menu.

## 6.2 Main Menu

Display:

- Game logo.
- Play Campaign.
- Continue.
- Settings.
- Credits.

Design:

- Fantasy kingdom background.
- Castle or medieval environment.
- Clear primary Play button.
- Subtle atmospheric animation.

## 6.3 World Selection

Display campaign worlds:

- Enchanted Forest.
- Desert Kingdom.
- Frozen Mountains.
- Volcanic Fortress.

Each world card must show:

- World illustration.
- World name.
- Completion progress.
- Unlock status.
- Number of completed levels.

Locked worlds must be visually distinct but still readable.

## 6.4 Level Selection

Display:

- Level cards.
- Level numbers.
- Star ratings.
- Completion state.
- Locked state.
- Best score, if available.

Use a visual campaign map where practical.

## 6.5 Level Briefing

Before gameplay, show:

- Level title.
- Short mission description.
- Enemy preview.
- Recommended strategy.
- Available hero.
- Start Battle button.

Keep the briefing concise.

## 6.6 Gameplay Screen

Implement the complete HUD defined in Section 5.

The battlefield must remain the primary focus.

## 6.7 Pause Menu

Display:

- Resume.
- Restart Level.
- Settings.
- Return to Main Menu.

Requirements:

- Simulation must stop while paused.
- All simulation timers must freeze.
- Resume must continue the same game state.
- Restart must request confirmation if appropriate.

## 6.8 Victory Screen

Display:

- Victory title.
- Star rating.
- Score.
- Remaining kingdom lives.
- Gold reward.
- Continue.
- Replay.
- Level progress.

Use a rewarding but concise animation.

## 6.9 Defeat Screen

Display:

- Defeat message.
- Final score.
- Cause of defeat.
- Retry.
- Return to campaign.

Avoid making defeat feel unnecessarily punishing.

## 6.10 Settings

Include:

- Music volume.
- Sound effects volume.
- Music enable/disable.
- Sound effects enable/disable.
- Haptics.
- Reduced visual effects.
- Reset game progress with confirmation.

Persist settings locally.

---

# 7. Interaction and Animation Standards

Use Reanimated and Gesture Handler where appropriate.

Create a centralized animation configuration.

Recommended animation behavior:

| Interaction        | Animation                |
| ------------------ | ------------------------ |
| Button press       | Subtle scale feedback    |
| Panel opening      | Smooth slide/fade        |
| Panel closing      | Smooth fade/slide        |
| Tower selection    | Highlight transition     |
| Tower construction | Short placement effect   |
| Upgrade            | Gold and visual feedback |
| Wave notification  | Brief entrance/exit      |
| Victory            | Reward reveal            |
| Defeat             | Subtle transition        |
| Ability activation | Short visual effect      |

Rules:

- Animations should be quick and purposeful.
- Avoid long animations that delay gameplay.
- Avoid unnecessary bouncing and exaggerated scaling.
- Avoid excessive flashing and screen shake.
- Support reduced-effects settings.
- Important interactions must provide immediate feedback.
- Do not animate every UI element continuously.

Use haptic feedback sparingly for important actions such as building, upgrading, ability activation and major results.

---

# 8. Responsive Mobile Layout

The game is landscape-first.

Requirements:

- Support Android and iOS.
- Respect device safe areas.
- Support different screen sizes and aspect ratios.
- Keep touch controls comfortably accessible.
- Prevent HUD overlap with notches and system navigation.
- Support phone and tablet layouts.
- Avoid fixed screen dimensions that only work on one device.
- Scale the battlefield and UI independently where necessary.

Use logical dimensions and responsive layout calculations.

Do not assume every device has the same width or height.

Test both smaller phones and larger tablets.

---

# 9. Accessibility and Usability

Implement:

- Readable text.
- Strong contrast.
- Large touch targets.
- Clear disabled states.
- Clear selected states.
- Icons paired with labels where necessary.
- Meaningful accessibility labels.
- No reliance on color alone.
- Reduced visual effects option.
- Sound and haptic controls.

Gameplay information must remain readable against the battlefield.

Do not hide important information inside tiny tooltips.

---

# 10. Asset and Artwork Guidelines

Use original fantasy-themed assets or properly licensed assets.

Recommended asset categories:

```
assets/
├── backgrounds/
│   ├── main-menu/
│   ├── enchanted-forest/
│   ├── desert-kingdom/
│   ├── frozen-mountains/
│   └── volcanic-fortress/
├── towers/
│   ├── archer/
│   ├── mage/
│   ├── cannon/
│   └── frost/
├── heroes/
│   └── sir-aldric/
├── enemies/
├── icons/
├── ui/
│   ├── panels/
│   ├── buttons/
│   ├── frames/
│   └── resources/
├── effects/
└── audio/
```

Rules:

- Do not use random unrelated artwork.
- Keep visual styles consistent.
- Use transparent backgrounds for character and tower sprites when appropriate.
- Keep icons recognizable at small sizes.
- Use consistent sprite dimensions and animation conventions.
- Avoid stretching artwork.
- Use placeholders during early development, but keep the asset structure ready for production artwork.
- Do not use emoji as permanent production assets.

If an asset is missing, use a deliberate temporary placeholder and document the missing asset.

Do not invent image paths or silently reference nonexistent files.

---

# 11. Component Architecture

Keep the UI modular.

Suggested structure:

```
src/presentation/
├── theme/
├── components/
│   ├── buttons/
│   ├── panels/
│   ├── cards/
│   ├── resources/
│   ├── progress/
│   └── feedback/
├── screens/
│   ├── splash/
│   ├── main-menu/
│   ├── campaign/
│   ├── world-selection/
│   ├── level-selection/
│   ├── briefing/
│   ├── gameplay/
│   ├── victory/
│   ├── defeat/
│   └── settings/
├── game/
│   ├── BattlefieldCanvas.tsx
│   ├── GameHUD.tsx
│   ├── TopStatusBar.tsx
│   ├── TowerBuildBar.tsx
│   ├── HeroBadge.tsx
│   ├── HeroAbilities.tsx
│   ├── TowerInfoPanel.tsx
│   ├── WaveNotification.tsx
│   ├── PauseOverlay.tsx
│   └── GameResultOverlay.tsx
└── hooks/
```

Do not put every HUD component into one enormous component.

Keep battlefield rendering separate from interface rendering.

Use typed props and reusable components.

---

# 12. State Management and Interaction Rules

Use Zustand for UI/session state.

Examples:

- Selected tower type.
- Selected build pad.
- Selected tower instance.
- Selected hero.
- Active panel.
- Pause overlay visibility.
- Game speed.
- Current notification.
- Settings state.

The game engine remains the authoritative source of gameplay state.

Do not duplicate the complete real-time game state in Zustand.

All gameplay actions must be sent through validated engine/application commands.

The UI must never directly mutate tower, enemy, hero or economy state.

---

# 13. Performance Requirements

The UI must remain smooth during intense gameplay.

Requirements:

- Avoid unnecessary React re-renders.
- Avoid expensive calculations inside render functions.
- Memoize appropriate components.
- Use Skia for battlefield rendering.
- Avoid sending the entire simulation state to React every frame.
- Avoid database operations during frame updates.
- Limit particle and visual effect counts.
- Reuse assets and textures where practical.
- Profile performance on physical devices.
- Test in release builds, not only development mode.

Target smooth 60 FPS where the device supports it.

Provide a fallback performance profile for lower-end devices.

---

# 14. Implementation Workflow

Do not attempt to implement all screens in one uncontrolled code change.

Follow these phases.

## Phase 1 — Inspect and plan

1. Inspect the existing repository.
2. Read `CLAUDE.md`.
3. Read the GDD, SRS and architecture documentation.
4. Inspect installed dependencies.
5. Identify existing screens and reusable components.
6. Identify existing functionality that must not break.
7. Propose the UI architecture and implementation plan.

Do not replace working architecture without explaining why.

## Phase 2 — Design system

Implement:

- Theme tokens.
- Typography.
- Spacing.
- Shared buttons.
- Shared panels.
- Shared cards.
- Shared icons.
- Shared feedback components.

Validate the design system before continuing.

## Phase 3 — Main menu and campaign

Implement:

- Splash.
- Main menu.
- World selection.
- Level selection.
- Level briefing.

Make sure navigation works.

## Phase 4 — Gameplay HUD

Implement:

- Top status bar.
- Battlefield container.
- Tower construction bar.
- Hero controls.
- Tower selection panel.
- Upgrade panel.
- Wave notifications.
- Pause overlay.

Connect the HUD to real game state.

Do not use fake resource counters or placeholder gameplay interactions once the engine is available.

## Phase 5 — Results and settings

Implement:

- Victory.
- Defeat.
- Settings.
- Confirmation dialogs.
- Progress display.

Connect settings and progression to local persistence.

## Phase 6 — Animation and polish

Add:

- Button feedback.
- Panel transitions.
- Tower placement feedback.
- Ability feedback.
- Wave notifications.
- Victory and defeat animations.

Respect reduced-effects settings.

## Phase 7 — Quality assurance

Test:

- Small Android phones.
- Large Android phones.
- iPhones.
- Tablets.
- Safe areas.
- Touch interactions.
- Landscape layout.
- Performance.
- Pause/resume.
- Offline operation.

Fix visual inconsistencies before considering the UI complete.

---

# 15. Required Quality Checklist

Before marking the UI/UX implementation complete, verify:

### Visual quality

- Consistent fantasy medieval design.
- Consistent color palette.
- Consistent typography.
- Consistent spacing.
- Consistent buttons and panels.
- High-quality visual hierarchy.
- No generic placeholder interface remaining in completed screens.

### Gameplay HUD

- Battlefield remains clearly visible.
- Gold counter works.
- Kingdom lives counter works.
- Wave indicator works.
- Tower selection works.
- Fixed build pads highlight correctly.
- Tower construction works.
- Hero controls work.
- Ability cooldowns work.
- Tower upgrade panel works.
- Targeting controls work.
- Pause and speed controls work.

### Navigation

- Main menu works.
- World selection works.
- Level selection works.
- Level briefing works.
- Victory screen works.
- Defeat screen works.
- Settings work.

### Mobile usability

- Android safe areas handled.
- iOS safe areas handled.
- Small screens supported.
- Tablet layouts supported.
- Touch targets are comfortable.
- No overlapping UI.
- No clipped text.
- No accidental interactions.

### Performance

- No unnecessary re-rendering.
- No excessive animations.
- No unnecessary allocations during gameplay.
- Battlefield rendering remains smooth.
- Release-build performance tested.

---

# 16. Final Instructions to Claude Code

Your objective is not simply to make the application colorful.

Your objective is to create a professional mobile game experience that players can understand immediately and enjoy for extended sessions.

Prioritize:

1. Battlefield visibility.
2. Intuitive gameplay controls.
3. Beautiful fantasy artwork.
4. Consistent UI design.
5. Responsive mobile layouts.
6. Smooth animations.
7. Performance and maintainability.

Before implementing each phase:

- Inspect existing code.
- Explain your plan.
- Identify files to create or modify.
- Preserve working features.
- Implement the feature.
- Run type checking and tests.
- Report the results.

Do not claim a feature works unless it has been implemented and tested.

Do not mark a screen complete just because it renders.

A screen is complete only when its interactions, states, navigation, layout and visual quality have been verified.

**Final quality target: Kingdom Guardians should look and feel like a polished commercial fantasy tower defense game, not a generic React Native application.**
