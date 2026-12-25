import { getCatalog } from '@/content';
import type { LevelDefinition } from '@/content/schemas/level';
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
  const selectedTower =
    selection?.type === 'pad' && hud.towers.some((tower) => tower.padId === selection.padId);

  if (hud.towers.length === 0) {
    return selection
      ? 'Choose a tower. Archers are a good start.'
      : 'Tap a square with a plus to build a tower beside the road.';
  }
  if (hud.waveStatus === 'waiting') {
    return 'Build another tower if you can afford it, then press Start wave 1.';
  }
  if (!hasMovedHero && hud.hero.health > 0) {
    return 'Tap Sir Aldric on the right, then tap the road. He fights enemies near him.';
  }
  const canUpgrade = hud.towers.some((tower) => tower.upgrade && tower.upgrade.cost <= hud.gold);
  if (canUpgrade && hud.towers.every((tower) => tower.level === 1)) {
    return selectedTower
      ? 'Press Upgrade to make this tower stronger.'
      : 'You have enough gold for an upgrade. Tap one of your towers.';
  }
  return null;
}

export function getBossTip(hud: HudState): string | null {
  return hud.bossWarning
    ? `${hud.bossWarning} is coming! Use Shield Wall near the boss to cancel it.`
    : null;
}

/** Enemy types and totals of the wave that can be started next, or null during a wave. */
export function getWavePreview(level: LevelDefinition, hud: HudState): string | null {
  if (hud.waveStatus !== 'waiting' && hud.waveStatus !== 'countdown') return null;
  const totals = new Map<string, number>();
  for (const { enemyId, count } of level.waves[hud.waveNumber - 1]?.groups ?? []) {
    totals.set(enemyId, (totals.get(enemyId) ?? 0) + count);
  }
  const { enemies } = getCatalog();
  const parts = Array.from(totals, ([enemyId, count]) => {
    const name = enemies.find(({ id }) => id === enemyId)?.name ?? enemyId;
    return `${count} × ${name}`;
  });
  return `Next wave: ${parts.join(', ')}`;
}

/** Every enemy in a level, in order of first appearance. */
export function getLevelEnemies(level: LevelDefinition) {
  const ids = new Set(level.waves.flatMap((wave) => wave.groups.map((group) => group.enemyId)));
  const { enemies } = getCatalog();
  return Array.from(ids).flatMap((id) => enemies.find((enemy) => enemy.id === id) ?? []);
}
