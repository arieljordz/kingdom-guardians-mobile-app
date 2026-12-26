import type { GameSnapshot, HeroSnapshot } from '@/engine/snapshot';

type HeroHud = Omit<HeroSnapshot, 'position' | 'destination'>;

/** The parts of a snapshot shown as text or controls. Excludes anything that changes every frame. */
export type HudState = Omit<
  GameSnapshot,
  | 'enemies'
  | 'projectiles'
  | 'hazards'
  | 'boostedTowers'
  | 'stunnedTowers'
  | 'elapsedSeconds'
  | 'hero'
> & {
  readonly hero: HeroHud;
  /** Name of the boss attack that is about to land. */
  readonly bossWarning: string | null;
  /** Name of the freezing weather that is about to strike. */
  readonly hazardWarning: string | null;
};

export function toHudState(snapshot: GameSnapshot): HudState {
  const {
    enemies,
    projectiles: _projectiles,
    hazards,
    boostedTowers: _boostedTowers,
    stunnedTowers: _stunnedTowers,
    elapsedSeconds: _elapsedSeconds,
    hero,
    ...rest
  } = snapshot;
  return {
    ...rest,
    bossWarning: enemies.find((enemy) => enemy.warning)?.warning?.name ?? null,
    hazardWarning: hazards.find(({ warningProgress }) => warningProgress !== null)?.name ?? null,
    countdownSeconds: Math.ceil(rest.countdownSeconds),
    hero: {
      definitionId: hero.definitionId,
      health: Math.ceil(hero.health),
      maxHealth: hero.maxHealth,
      respawnSeconds: Math.ceil(hero.respawnSeconds),
      abilities: hero.abilities.map(({ id, cooldownSeconds }) => ({
        id,
        cooldownSeconds: Math.ceil(cooldownSeconds),
      })),
    },
  };
}

function isSameHero(a: HeroHud, b: HeroHud): boolean {
  return (
    a.definitionId === b.definitionId &&
    a.health === b.health &&
    a.maxHealth === b.maxHealth &&
    a.respawnSeconds === b.respawnSeconds &&
    a.abilities.every(
      (ability, index) => ability.cooldownSeconds === b.abilities[index]?.cooldownSeconds,
    )
  );
}

export function isSameHud(a: HudState, b: HudState): boolean {
  return (Object.keys(a) as (keyof HudState)[]).every((key) =>
    key === 'hero' ? isSameHero(a.hero, b.hero) : a[key] === b[key],
  );
}

/** What the current wave is doing, or null before the first one. */
export function getWaveStatus(hud: HudState): string | null {
  if (hud.waveStatus === 'waiting') return null;
  if (hud.waveStatus === 'countdown') return `Next wave in ${hud.countdownSeconds}s`;
  const { enemiesRemaining } = hud;
  return enemiesRemaining === 1 ? '1 enemy left' : `${enemiesRemaining} enemies left`;
}

/** Label for the start-wave button, or null when no wave can be started. */
export function getStartWaveLabel(hud: HudState): string | null {
  if (hud.isPaused) return null;
  if (hud.waveStatus === 'waiting') return 'Start wave 1';
  if (hud.waveStatus === 'countdown') {
    const bonus = hud.earlyStartGold > 0 ? `, ${hud.earlyStartGold} extra gold` : '';
    return `Start wave ${hud.waveNumber} (${hud.countdownSeconds}s${bonus})`;
  }
  return null;
}
