import type { LevelDefinition } from '@/content/schemas/level';
import { MAP_HEIGHT, MAP_WIDTH, normalizedToMap, type Viewport } from '@/engine/math/viewport';
import { isLargeScreen } from '@/presentation/theme/dimensions';

import { getEnemyWidth, ROAD_WIDTH, UNIT_ANCHOR_Y } from './battlefieldLayout';

export interface Insets {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

/**
 * `band` puts the status along the top edge. `corners` stacks it beside the map,
 * which leaves more height for the battle on long phones.
 */
export type HudMode = 'band' | 'corners';

/** Compact controls keep the start button on screen on narrow phones. */
export type ControlSize = 'compact' | 'regular' | 'large';

export interface BattleLayout {
  readonly mode: HudMode;
  readonly viewport: Viewport;
  readonly controlSize: ControlSize;
  /** Multiplies every value in HUD. */
  readonly hudScale: number;
}

/** Heights and widths kept free for the controls, in points. */
export const HUD = { band: 54, corner: 118, bar: 72, gap: 6 } as const;
const LARGE_HUD_SCALE = 1.3;
/** The bottom controls need this much width at their regular size. */
const REGULAR_CONTROLS_WIDTH = 700;
/** Room beside the map for the outer half of a cave or gate, in map units. */
const ENTRANCE_CLEARANCE = 64;

/** Room above a build pad for the tower that will stand there, in map units. */
const TOWER_CLEARANCE = 118;
const PAD_CLEARANCE = 48;
const HERO_CLEARANCE = 60;
/** Room above an enemy for its health bar. */
const HEALTH_BAR_CLEARANCE = 16;

/** The rows of the map that must stay visible. Everything outside is only scenery. */
export function getContentRows(level: LevelDefinition): { top: number; bottom: number } {
  const rows: { top: number; bottom: number }[] = [];
  const add = (y: number, above: number, below: number) =>
    rows.push({ top: y - above, bottom: y + below });

  for (const pad of level.buildPads) {
    add(normalizedToMap(pad.position).y, TOWER_CLEARANCE, PAD_CLEARANCE);
  }
  add(normalizedToMap(level.hero.startPosition).y, HERO_CLEARANCE, HERO_CLEARANCE / 2);
  const groups = level.waves.flatMap((wave) => wave.groups);
  for (const path of level.paths) {
    const enemyIds = groups
      .filter(({ pathId }) => pathId === path.id)
      .map((group) => group.enemyId);
    const tallest = Math.max(0, ...enemyIds.map(getEnemyWidth)) * UNIT_ANCHOR_Y;
    for (const point of path.waypoints) {
      const { y } = normalizedToMap(point);
      // Enemies that come in from the top edge are only out of sight for a moment.
      add(y, y <= 0 ? 0 : tallest + HEALTH_BAR_CLEARANCE, ROAD_WIDTH);
    }
  }
  return {
    top: Math.min(...rows.map((row) => row.top)),
    bottom: Math.min(Math.max(...rows.map((row) => row.bottom)), MAP_HEIGHT),
  };
}

/** Finds the arrangement that shows the battle as large as possible. Null before layout. */
export function createBattleLayout(
  screen: { width: number; height: number },
  safeArea: Insets,
  rows: { top: number; bottom: number },
): BattleLayout | null {
  const isLarge = isLargeScreen(screen);
  const hudScale = isLarge ? LARGE_HUD_SCALE : 1;
  const width = screen.width - safeArea.left - safeArea.right;
  let controlSize: ControlSize = width < REGULAR_CONTROLS_WIDTH ? 'compact' : 'regular';
  if (isLarge) controlSize = 'large';
  const height = screen.height - safeArea.top - safeArea.bottom - HUD.bar * hudScale;
  const contentHeight = rows.bottom - rows.top;

  const fit = (mode: HudMode): BattleLayout | null => {
    const side = mode === 'corners' ? HUD.corner * hudScale : 0;
    const top = mode === 'corners' ? HUD.gap : HUD.band * hudScale;
    const freeWidth = width - side * 2;
    const freeHeight = height - top;
    if (freeWidth <= 0 || freeHeight <= 0) return null;
    const scale = Math.min(
      freeWidth / (MAP_WIDTH + ENTRANCE_CLEARANCE * 2),
      freeHeight / contentHeight,
    );
    return {
      mode,
      controlSize,
      hudScale,
      viewport: {
        scale,
        offsetX: safeArea.left + (width - MAP_WIDTH * scale) / 2,
        offsetY: safeArea.top + top + (freeHeight - contentHeight * scale) / 2 - rows.top * scale,
      },
    };
  };

  const band = fit('band');
  const corners = fit('corners');
  if (!band || !corners) return band ?? corners;
  return corners.viewport.scale > band.viewport.scale ? corners : band;
}
