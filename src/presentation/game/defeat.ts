import type { EnemyLeak } from '@/application/GameSession';
import { getCatalog } from '@/content';

interface DefeatCause {
  readonly enemyId: string;
  readonly summary: string;
  /** How to do better next time. */
  readonly advice: string;
}

/** Names the enemy that cost the most lives, so the player knows what to change. */
export function describeDefeat(leaks: readonly EnemyLeak[]): DefeatCause | null {
  const [first, ...others] = leaks;
  if (!first) return null;
  const worst = others.reduce((a, b) => (b.livesLost > a.livesLost ? b : a), first);
  const enemy = getCatalog().enemies.find(({ id }) => id === worst.enemyId);
  if (!enemy) return null;
  const lives = worst.livesLost === 1 ? '1 life' : `${worst.livesLost} lives`;
  return {
    enemyId: enemy.id,
    summary: `${enemy.name} attacks cost you the most: ${lives}`,
    advice: enemy.description,
  };
}
