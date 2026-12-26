import type { BattleDefinition } from '@/content/schemas/endless';
import { getBattleGroups } from '@/domain/waves';
import { MAP_HEIGHT, MAP_WIDTH, normalizedToMap, type Viewport } from '@/engine/math/viewport';
import { isLargeScreen } from '@/presentation/theme/dimensions';

import { getEnemyWidth, ROAD_WIDTH, UNIT_ANCHOR_Y } from './battlefieldLayout';

export interface Insets {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

/** Compact controls keep the start button on screen on narrow phones. */
export type ControlSize = 'compact' | 'regular' | 'large';

export interface BattleLayout {
  readonly viewport: Viewport;
  readonly controlSize: ControlSize;
  /** Where the wave status and tips go. Beside the map leaves more height for the battle. */
  readonly statusPlace: 'top' | 'side';
  /** Height of the controls along the top edge, in points. */
  readonly topHeight: number;
  /** Multiplies every value in HUD. */
  readonly hudScale: number;
}

/** Heights and widths kept free for the controls, in points. */
export const HUD = { counters: 40, status: 21, bar: 80, side: 112 } as const;
const LARGE_HUD_SCALE = 1.3;
/** The bottom controls need this much width at their regular size. */
const REGULAR_CONTROLS_WIDTH = 700;
/** Room beside the map for the outer half of a cave or gate, in map units. */
const ENTRANCE_CLEARANCE = 72;

/** Room above a build pad for the tower that will stand there, in map units. */
const TOWER_CLEARANCE = 112;
const PAD_CLEARANCE = 48;
const HERO_CLEARANCE = 60;
/** Room above an enemy for its health bar. */
const HEALTH_BAR_CLEARANCE = 16;

/** The rows of the map that must stay visible. Everything outside is only scenery. */
export function getContentRows(level: BattleDefinition): { top: number; bottom: number } {
  const rows: { top: number; bottom: number }[] = [];
  const add = (y: number, above: number, below: number) =>
    rows.push({ top: y - above, bottom: y + below });

  for (const pad of level.buildPads) {
    add(normalizedToMap(pad.position).y, TOWER_CLEARANCE, PAD_CLEARANCE);
  }
  add(normalizedToMap(level.hero.startPosition).y, HERO_CLEARANCE, HERO_CLEARANCE / 2);
  const groups = getBattleGroups(level);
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

/** Shows the battle as large as possible between the controls. Null before layout. */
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
  const contentWidth = MAP_WIDTH + ENTRANCE_CLEARANCE * 2;
  const contentHeight = rows.bottom - rows.top;

  const fit = (statusPlace: BattleLayout['statusPlace']): BattleLayout | null => {
    const topHeight = (HUD.counters + (statusPlace === 'top' ? HUD.status : 0)) * hudScale;
    const height = screen.height - safeArea.top - safeArea.bottom - topHeight - HUD.bar * hudScale;
    if (width <= 0 || height <= 0) return null;
    const scale = Math.min(width / contentWidth, height / contentHeight);
    return {
      controlSize,
      hudScale,
      statusPlace,
      topHeight,
      viewport: {
        scale,
        offsetX: safeArea.left + (width - MAP_WIDTH * scale) / 2,
        offsetY: safeArea.top + topHeight + (height - contentHeight * scale) / 2 - rows.top * scale,
      },
    };
  };

  const beside = fit('side');
  const sideRoom = beside ? (width - contentWidth * beside.viewport.scale) / 2 : 0;
  return sideRoom >= HUD.side * hudScale ? beside : fit('top');
}
