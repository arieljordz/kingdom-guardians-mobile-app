# Game Design Document (GDD)
## Kingdom Guardians

### 1. High concept

Kingdom Guardians is a mobile-first, offline, single-player tower defense game. Players defend a fantasy kingdom by placing defensive towers at fixed build locations, upgrading defenses, deploying a hero, and surviving increasingly difficult enemy waves.

**Player fantasy:** Become the kingdom's commander, build an effective defense, and lead a hero against invading monsters and legendary bosses.

**Design pillars**
1. Readable strategy: players can understand enemy paths, tower ranges and threats at a glance.
2. Easy entry, meaningful mastery: the first levels teach one mechanic at a time; later levels combine enemy traits and wave pressure.
3. Tactical choices: limited gold and fixed build locations make placement and upgrade decisions meaningful.
4. Hero moments: heroes provide active abilities and tactical recovery options without replacing tower strategy.
5. Offline-first: the full campaign, progression, settings and gameplay work without an account or network.

### 2. Target audience and session design

- Casual and strategy players who enjoy short tactical sessions.
- Broad age range; use readable UI, clear icons and non-graphic fantasy combat.
- Target level duration: approximately 3–8 minutes for early levels; later stages may be longer.
- Support pause/resume and speed controls where the level rules allow them.
- Portrait/landscape decision: **landscape is the recommended default** because it gives more room for paths, build pads and HUD. Confirm device layout during the first playable prototype. Design responsive layouts for common phone and tablet aspect ratios.

### 3. Core gameplay loop

1. Select a world and unlocked level.
2. Review the map, enemy route, build pads and starting resources.
3. Start the level or begin the first wave.
4. Build towers on available fixed pads.
5. Earn gold by defeating enemies and through level rewards.
6. Upgrade or sell towers as the threat changes.
7. Select and position the hero at permitted hero locations or move the hero by touch (hero movement is separate from tower build-pad placement).
8. Activate hero abilities at tactical moments.
9. Survive all waves while protecting the kingdom's lives.
10. Receive a result, rewards and campaign progress; replay for a better result if desired.

### 4. Controls

- Tower cards are always visible at the bottom of the screen.
- Tap a tower card, then a glowing build pad. Tapping the pad first and then the card also works.
- Tapping something unaffordable says how much gold is missing.
- Tap an existing tower to open upgrade, sell and targeting options.
- Tap the hero portrait to select the hero; tap a valid map position to issue a move command if hero movement is enabled for that level.
- Tap an ability icon to activate it; if it requires a target, tap the target area.
- Pause, resume, restart, and change simulation speed using visible HUD controls.
- Use large touch targets and avoid relying on multi-touch gestures for essential actions.

### 5. Camera and map presentation

- 2D top-down camera with a fixed authored battlefield per level.
- No free camera rotation.
- Support zoom only if required for smaller screens; default to a carefully framed map.
- Enemies follow authored waypoint paths.
- Build pads are authored, fixed locations and are visually distinct from the enemy route.
- Map art must not obscure enemies, projectiles, pad availability or range indicators.
- Keep a safe HUD region around notches, rounded corners and system gestures.

### 6. World and campaign structure

Launch campaign target:
- World 1: Enchanted Forest — goblins, orcs, skeletons, trolls and flying monsters; Forest Guardian boss; tutorial world.
- World 2: Desert Kingdom — armored raiders, burrowers and faster units.
- World 3: Frozen Mountains — resilient enemies, freezing hazards and flying units.
- World 4: Volcanic Fortress — high-pressure waves, fire-resistant enemies and dragon boss.

The exact number of levels per world is content-configurable. Recommended first release target is 5 levels per world (20 levels total), with the MVP containing 1 world and 5 polished levels.

All four worlds have five levels. World 1 was the MVP; the others followed on 2026-12-26.

| World | New mechanics |
|---|---|
| Enchanted Forest | Armor, flying enemies, two roads, a boss that stops towers |
| Desert Kingdom | Fast enemies; burrowers that nothing can hit while they are underground |
| Frozen Mountains | Enemies that cannot be slowed; freezing weather that stops the towers in a marked circle, except those under Rally |
| Volcanic Fortress | Enemies that resist explosions; the dragon Vharos, whose Fire Breath stops towers in a wide circle |

A world opens when the last level of the one before it is completed.

An endless map for each world is planned as an update after 1.0. See [11-ENDLESS-MODE.md](11-ENDLESS-MODE.md).

Each world should introduce one or two new mechanics. Each level should have a clear difficulty purpose: teach, reinforce, test, combine, or boss encounter.

### 7. Tower roster

Initial tower roster:

| Tower | Role | Targets | Damage type | Strength | Limitation |
|---|---|---|---|---|---|
| Archer | Fast single-target | Ground + air | Physical | Reliable, low cost, good against basic enemies | Lower burst and weak against armor |
| Mage | Magic damage | Ground + air | Magic | Effective against armored targets | Moderate attack cadence |
| Cannon | Area damage | Ground only | Explosive | Strong against clustered ground enemies | Slow, may struggle against fast targets |
| Frost | Control/support | Ground + air | Magic | Slows groups and creates time for other towers | Lower direct damage |

Tower levels:
- Level 1: base function.
- Level 2: improved range, damage or utility.
- Level 3: stronger specialization.
- Future update: branching upgrades after balance validation.

Targeting policies: First, Last, Strongest, Closest. Start with First as the default. Tower targeting must be deterministic when targets have equal priority (stable enemy ID tie-break).

### 8. Hero system

Heroes are playable battlefield units with movement/positioning and active abilities. Heroes complement towers rather than replace them.

Initial MVP hero: **Sir Aldric**, a kingdom knight.
- Role: frontline defender and emergency response.
- Basic attack: short-range melee strike against nearby ground enemies.
- Ability 1 — Shield Wall: holds ground enemies inside a small radius around Sir Aldric in place for a few seconds. Bosses are slowed instead of held; air units are unaffected. Radius, duration and boss slow are defined in data.
- Ability 2 — Rally: grants a temporary attack-speed or damage boost to nearby towers.
- Post-MVP — King's Resolve: a high-cooldown ultimate. Not part of the MVP, which ships Shield Wall and Rally only.

Hero rules:
- One hero deployed per level in MVP.
- Hero has health, attack cadence, move speed, attack range, respawn/cooldown policy and ability cooldowns.
- Ground enemies with a contact attack damage the hero while passing within their contact range. They do not stop or change route to fight.
- A defeated hero respawns at the level's hero start position after a data-defined delay.
- Hero death must not automatically end the level unless the level explicitly defines that rule.
- Ability effects must be data-driven and tested for stacking behavior.
- Hero selection and additional heroes are post-MVP unless the initial release schedule allows them.

### 9. Enemy roster

| Enemy | Role | Behavior |
|---|---|---|
| Goblin | Basic | Fast, low health |
| Orc | Bruiser | Slower, higher health |
| Skeleton | Basic swarm | Low-to-medium health, inexpensive threat |
| Troll | Tank | High health, slow movement |
| Flying monster | Air unit | Uses an authored air path; only eligible towers can target it |
| Forest Guardian | MVP boss (World 1) | Ground unit; large health pool, telegraphed special behavior |
| Jackal | Runner (World 2) | The fastest ground enemy, low health |
| Sand raider | Armored runner (World 2) | Quick for its armor; weak to magic |
| Burrower | Digger (World 2) | Digs in and comes up again; nothing can hit it underground |
| Ice golem | Tank (World 3) | Cannot be slowed; weak to explosions |
| Frost wyvern | Armored air unit (World 3) | Resists magic; weak to arrows |
| Fire imp | Fast swarm (World 4) | Resists explosions |
| Magma brute | Heavy tank (World 4) | Resists arrows and explosions; weak to magic |
| Vharos the Dragon | Boss (World 4) | Ground unit; large health pool, telegraphed Fire Breath |

Enemy data includes max health, speed, armor/resistance, reward, damage to kingdom, optional contact attack against the hero, size, movement class, visual key and optional ability definitions.

### 10. Waves and difficulty

- Each level defines ordered waves using data, not code branches.
- A wave contains spawn groups, delays, enemy type, count, interval and optional modifiers.
- The player starts wave 1 manually, so towers can be built first. Each later wave starts after a data-defined countdown, which the player may skip with a "start early" button.
- The countdown to the next wave begins when the current wave is complete.
- Use preview hints for the next wave when useful.
- Difficulty increases through combinations, not only inflated health values.
- Introduce one new enemy/mechanic at a time before combining them.
- Use a difficulty curve with early recovery opportunities and clear escalation.
- Bosses use readable telegraphs and distinct phases; avoid unavoidable damage without warning.

### 11. Economy and lives

Initial tuning values (placeholders for playtesting):
- Starting gold: 300.
- Starting kingdom lives: 20.
- Archer: 100.
- Mage: 150.
- Cannon: 175.
- Frost: 125.

Draft starting stats for every tower, enemy, boss and the hero are in Appendix A.

Defeated enemies grant gold according to enemy data. Selling a tower returns a configurable fraction of total invested gold (recommended initial tuning: 60%). Upgrades cost gold and must show their cost and effect before confirmation.

If an enemy reaches the exit, kingdom lives decrease by its leak damage. At zero lives, the level is defeated. Winning requires all configured waves to finish and no remaining required boss objective.

### 12. Rewards and progression

- Stars come from the share of starting lives remaining at victory: 3 stars at 90% or more, 2 stars at 50% or more, otherwise 1 star. Thresholds are data-driven and may be overridden per level.
- Score = total enemy score value defeated + (lives remaining × 100). Enemy score value equals its gold reward × 10.
- Rewards in the MVP are stars, score and unlocks. Gold exists only within a level; no currency carries between levels.
- Store best stars, best remaining lives, completion state and best score.
- Unlock the next level/world using explicit prerequisites.
- Provide replay without losing prior best results.
- Avoid pay-to-win systems; no monetization is required for the offline MVP.
- Optional future cosmetics must not affect balance.

### 13. UI screens

1. Splash/loading.
2. Main menu: Continue (after the first battle), Campaign, Settings, Credits.
3. World selection. A locked world names the world that must be completed first.
4. Level selection with lock/completion/star states.
5. Pre-level briefing.
6. Gameplay HUD.
7. Tower build/upgrade panel.
8. Hero panel and ability controls.
9. Pause overlay.
10. Victory results.
11. Defeat results.
12. Settings: sound, music, haptics, language placeholder, accessibility options.
13. Data/reset confirmation.

### 14. Audio and visual direction

- Warm, colorful fantasy illustration with strong silhouettes.
- Readable contrast between enemies, paths, pads, tower range and effects.
- Distinct tower attack sounds and enemy hit/death feedback.
- Subtle UI feedback for build, upgrade, insufficient gold, wave start and results.
- Include mute controls and separate music/SFX volume.
- Avoid excessive screen shake and flashing; provide reduced-effects option if feasible.

### 15. Accessibility and usability

- Scalable UI and readable text.
- Color must not be the only indicator of state; pair with icon/shape/label.
- Large touch controls.
- Pause at any time outside transitions.
- Clear error feedback for unavailable build pads, insufficient gold and invalid targets.
- Haptic feedback optional and configurable.
- Reduced motion/effects option where practical.

### 16. Success criteria

- New players understand build, upgrade and wave flow within the tutorial.
- Players can finish the first five levels without external instructions.
- No core feature requires connectivity.
- Gameplay remains responsive on the agreed minimum device tier.
- Save data survives app restart and normal OS process termination.
- No critical progression blockers or data corruption in release testing.

### Appendix A. Draft balance values

Untested starting values for playtesting. Once content files exist, the content files are authoritative and this table is background only.

Distances use logical map units (the map is 1600 × 900). Speeds are units per second and times are seconds.

**Towers** (values are level 1 / 2 / 3)

| Tower | Cost (build / upgrade / upgrade) | Damage | Cooldown | Range | Extra |
|---|---|---|---|---|---|
| Archer | 100 / 80 / 140 | 12 / 18 / 28 | 0.8 / 0.7 / 0.6 | 220 / 240 / 260 | Single target |
| Mage | 150 / 120 / 200 | 30 / 46 / 70 | 1.5 / 1.4 / 1.3 | 200 / 215 / 230 | Single target |
| Cannon | 175 / 140 / 230 | 35 / 55 / 85 | 2.4 / 2.3 / 2.1 | 190 / 200 / 215 | Area radius 60 / 70 / 80 |
| Frost | 125 / 100 / 170 | 6 / 10 / 16 | 1.6 / 1.5 / 1.4 | 180 / 195 / 210 | Area radius 70; slow 30% / 40% / 50% for 2 s |

**Enemies** (resistances are physical / magic / explosive)

| Enemy | Health | Speed | Resistance | Gold | Leak | Contact attack (range 50; Troll 60, Guardian 80) |
|---|---|---|---|---|---|---|
| Goblin | 50 | 95 | 0% / 0% / 0% | 8 | 1 | 4 per 1.0 s |
| Skeleton | 70 | 70 | 10% / 0% / 0% | 9 | 1 | 5 per 1.0 s |
| Orc | 160 | 55 | 60% / 0% / 10% | 16 | 2 | 10 per 1.2 s |
| Troll | 420 | 38 | 50% / 0% / 20% | 35 | 3 | 20 per 1.6 s |
| Flying monster | 90 | 80 | 0% / 20% / 0% | 14 | 1 | None |
| Forest Guardian | 2200 | 28 | 50% / 10% / 25% | 150 | 10 | 35 per 1.8 s |

The enemies of Worlds 2 to 4 were tuned with the bot in the tests. Their values are only in `src/content/enemies/index.ts`.

**Sir Aldric:** health 300, speed 130, damage 18 physical, cooldown 0.9, attack range 60, respawn 15 s.

| Ability | Radius | Duration | Cooldown | Effect |
|---|---|---|---|---|
| Shield Wall | 110 | 3 s | 25 s | Holds ground enemies; bosses slowed 50% |
| Rally | 200 | 6 s | 30 s | Nearby towers attack 30% faster |
