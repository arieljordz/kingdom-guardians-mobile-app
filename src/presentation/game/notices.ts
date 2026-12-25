import { getCatalog } from '@/content';
import type { LevelDefinition } from '@/content/schemas/level';
import type { GameEvent } from '@/engine/events';
import type { Notice } from '@/store/battlefieldStore';

const REJECTIONS = {
  'unknown-pad': 'You cannot build there',
  'unknown-tower': 'That tower is gone',
  'pad-occupied': 'A tower already stands there',
  'tower-not-allowed': 'That tower does not fit there',
  'not-enough-gold': 'Not enough gold',
  'max-level': 'This tower is at its highest level',
  'hero-defeated': 'Sir Aldric is recovering',
  'hero-cannot-move': 'Sir Aldric must hold his post here',
  'invalid-position': 'Sir Aldric cannot go there',
  'unknown-ability': 'That ability is not available',
  'on-cooldown': 'That ability is not ready yet',
} as const;

const PRIORITY = { hint: 1, wave: 2, boss: 3 } as const;

export function createHint(title: string): Notice {
  return { tone: 'info', title, priority: PRIORITY.hint };
}

function describeWave(level: LevelDefinition, waveId: string): Notice {
  const index = level.waves.findIndex((wave) => wave.id === waveId);
  const boss = level.waves[index]?.groups
    .map((group) => getCatalog().enemies.find((enemy) => enemy.id === group.enemyId))
    .find((enemy) => enemy?.isBoss);
  if (boss) {
    return { tone: 'danger', title: 'Boss incoming', detail: boss.name, priority: PRIORITY.boss };
  }
  const isLast = index === level.waves.length - 1;
  return {
    tone: 'info',
    title: isLast ? 'Final wave' : `Wave ${index + 1} of ${level.waves.length}`,
    detail: 'Enemies are on the road',
    priority: PRIORITY.wave,
  };
}

function describeEscapes(events: readonly GameEvent[]): Notice | null {
  const escapes = events.filter((event) => event.type === 'EnemyEscaped');
  const [first] = escapes;
  if (!first) return null;
  const lives = escapes.reduce((total, event) => total + event.leakDamage, 0);
  const name = getCatalog().enemies.find(({ id }) => id === first.definitionId)?.name ?? 'Enemy';
  return {
    tone: 'danger',
    title: escapes.length === 1 ? `${name} got through` : `${escapes.length} enemies got through`,
    detail: `${lives} ${lives === 1 ? 'life' : 'lives'} lost`,
    priority: PRIORITY.hint,
  };
}

function describeEvent(event: GameEvent, level: LevelDefinition): Notice | null {
  switch (event.type) {
    case 'WaveStarted':
      return describeWave(level, event.waveId);
    case 'WaveCompleted': {
      const index = level.waves.findIndex((wave) => wave.id === event.waveId);
      const next = level.waves[index + 1];
      if (!next) return null;
      return {
        tone: 'success',
        title: `Wave ${index + 1} cleared`,
        detail: `Next wave in ${next.countdownSeconds} seconds`,
        priority: PRIORITY.wave,
      };
    }
    case 'EnemyDefeated': {
      const enemy = getCatalog().enemies.find(({ id }) => id === event.definitionId);
      if (!enemy?.isBoss) return null;
      return { tone: 'success', title: `${enemy.name} defeated`, priority: PRIORITY.boss };
    }
    case 'HeroDefeated':
      return {
        tone: 'danger',
        title: 'Sir Aldric has fallen',
        detail: 'He will return soon',
        priority: PRIORITY.wave,
      };
    case 'BuildRejected':
    case 'TowerRejected':
    case 'HeroRejected':
      return createHint(REJECTIONS[event.problem]);
    default:
      return null;
  }
}

/** The most important thing to tell the player about this frame, if anything. */
export function getNotice(events: readonly GameEvent[], level: LevelDefinition): Notice | null {
  // The results screen takes over.
  if (events.some(({ type }) => type === 'LevelWon' || type === 'LevelLost')) return null;
  let best = describeEscapes(events);
  for (const event of events) {
    const notice = describeEvent(event, level);
    if (notice && (!best || notice.priority > best.priority)) best = notice;
  }
  return best;
}
