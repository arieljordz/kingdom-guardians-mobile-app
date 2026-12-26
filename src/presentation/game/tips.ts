import { getCatalog } from '@/content';
import type { BattleDefinition } from '@/content/schemas/endless';
import { getBattleGroups, getBattleWave } from '@/domain/waves';
import type { Selection } from '@/store/battlefieldStore';

import type { HudState } from './hud';

interface TipContext {
  readonly hud: HudState;
  readonly selection: Selection | null;
  readonly hasMovedHero: boolean;
}

/** The next thing a new player should do, or null when there is nothing to teach. */
export function getTutorialTip({ hud, selection, hasMovedHero }: TipContext): string | null {
  if (selection?.type === 'hero') return 'Now tap where Sir Aldric should go.';
  if (selection?.type === 'tower') return 'Tap a glowing foundation to build here.';
  const selectedTower =
    selection?.type === 'pad' && hud.towers.some((tower) => tower.padId === selection.padId);

  if (hud.towers.length === 0) {
    return selection
      ? 'Choose a tower. Archers are a good start.'
      : 'Choose a tower below, then tap a stone foundation beside the road.';
  }
  if (hud.waveStatus === 'waiting') {
    return 'Build another tower if you can afford it, then press Start for wave 1.';
  }
  if (!hasMovedHero && hud.hero.health > 0) {
    return 'Tap Sir Aldric below, then tap the road. He fights enemies near him.';
  }
  const canUpgrade = hud.towers.some((tower) => tower.upgrade && tower.upgrade.cost <= hud.gold);
  if (canUpgrade && hud.towers.every((tower) => tower.level === 1)) {
    return selectedTower
      ? 'Press Upgrade to make this tower stronger.'
      : 'You have enough gold for an upgrade. Tap one of your towers.';
  }
  return null;
}

/** What to do about an attack that is about to land. Bosses come first, because they hit harder. */
export function getWarningTip({ bossWarning, hazardWarning }: HudState): string | null {
  if (bossWarning) return `${bossWarning} is coming! Use Shield Wall near the boss to cancel it.`;
  if (hazardWarning) {
    return `${hazardWarning} is coming! Use Rally near the marked towers so they do not freeze.`;
  }
  return null;
}

/** Enemy types and totals of the wave that can be started next. Empty during a wave. */
export function getWaveEnemies(level: BattleDefinition, hud: HudState) {
  if (hud.waveStatus !== 'waiting' && hud.waveStatus !== 'countdown') return [];
  const totals = new Map<string, number>();
  for (const { enemyId, count } of getBattleWave(level, hud.waveNumber)?.groups ?? []) {
    totals.set(enemyId, (totals.get(enemyId) ?? 0) + count);
  }
  const { enemies } = getCatalog();
  return Array.from(totals).flatMap(([enemyId, count]) => {
    const enemy = enemies.find(({ id }) => id === enemyId);
    return enemy ? { enemy, count } : [];
  });
}

/** The next wave in words, for screen readers. */
export function getWavePreview(level: BattleDefinition, hud: HudState): string | null {
  const groups = getWaveEnemies(level, hud);
  if (groups.length === 0) return null;
  return `Next wave: ${groups.map(({ enemy, count }) => `${count} × ${enemy.name}`).join(', ')}`;
}

/** Every enemy in a level, in order of first appearance. */
export function getLevelEnemies(level: BattleDefinition) {
  const ids = new Set(getBattleGroups(level).map(({ enemyId }) => enemyId));
  const { enemies } = getCatalog();
  return Array.from(ids).flatMap((id) => enemies.find((enemy) => enemy.id === id) ?? []);
}
