import { bundledContent, getCatalog, getWorldLevels } from '@/content';
import { parseCatalog } from '@/content/catalog';
import { normalizedToMap } from '@/engine/math/viewport';
import { PAD_SIZE, ROAD_WIDTH } from '@/presentation/game/battlefieldLayout';

type Content = typeof bundledContent;

function withChange(change: (content: Content) => void): Content {
  const copy = structuredClone(bundledContent);
  change(copy);
  return copy;
}

function distanceToSegment(
  p: { x: number; y: number },
  a: { x: number; y: number },
  b: { x: number; y: number },
): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

describe('bundled content', () => {
  it('is valid', () => {
    expect(() => parseCatalog(bundledContent)).not.toThrow();
  });

  it('resolves every level in play order', () => {
    for (const world of getCatalog().worlds) {
      expect(getWorldLevels(world).map((level) => level.id)).toEqual(world.levelIds);
    }
  });

  it('has the whole roster', () => {
    const { towers, enemies, heroes } = getCatalog();
    expect(towers.map((tower) => tower.id)).toEqual(['archer', 'mage', 'cannon', 'frost']);
    expect(enemies.filter((enemy) => !enemy.isBoss)).toHaveLength(12);
    expect(enemies.filter((enemy) => enemy.isBoss)).toHaveLength(2);
    expect(heroes).toHaveLength(1);
    expect(heroes[0]?.abilities).toHaveLength(2);
  });

  it('has four worlds of five levels, and every enemy fights in one of them', () => {
    const { worlds, levels, enemies } = getCatalog();
    expect(worlds.map(({ levelIds }) => levelIds.length)).toEqual([5, 5, 5, 5]);
    const used = levels.flatMap(({ waves }) => waves.flatMap(({ groups }) => groups));
    const usedIds = new Set(used.map(({ enemyId }) => enemyId));
    expect(enemies.filter(({ id }) => !usedIds.has(id))).toEqual([]);
  });

  it('gives each world its own terrain', () => {
    const terrains = getCatalog().worlds.map((world) => [
      ...new Set(getWorldLevels(world).map(({ terrain }) => terrain)),
    ]);
    expect(terrains).toEqual([['forest'], ['desert'], ['snow'], ['volcano']]);
  });

  it('puts some pads outside the reach of all freezing weather', () => {
    for (const { hazards = [], buildPads } of getCatalog().levels) {
      if (hazards.length === 0) continue;
      const isSafe = (pad: (typeof buildPads)[number]) =>
        hazards.every(({ position, radius }) => {
          const [a, b] = [normalizedToMap(pad.position), normalizedToMap(position)];
          return Math.hypot(a.x - b.x, a.y - b.y) > radius;
        });
      expect(buildPads.filter(isSafe).length).toBeGreaterThanOrEqual(2);
      expect(buildPads.filter((pad) => !isSafe(pad)).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('lets every tower except the cannon hit air units', () => {
    const groundOnly = getCatalog().towers.filter((tower) => !tower.targets.includes('air'));
    expect(groundOnly.map((tower) => tower.id)).toEqual(['cannon']);
  });

  it('keeps build pads clear of roads but within reach of them', () => {
    const { levels, towers } = getCatalog();
    const shortestRange = Math.min(...towers.flatMap((t) => t.tiers.map((tier) => tier.range)));
    for (const level of levels) {
      for (const pad of level.buildPads) {
        const distances = level.paths
          .filter((path) => path.movementClass === 'ground')
          .flatMap(({ waypoints }) =>
            waypoints
              .slice(1)
              .map((end, index) =>
                distanceToSegment(
                  normalizedToMap(pad.position),
                  normalizedToMap(waypoints[index]!),
                  normalizedToMap(end),
                ),
              ),
          );
        expect(Math.min(...distances)).toBeGreaterThan((ROAD_WIDTH + PAD_SIZE) / 2);
        expect(Math.min(...distances)).toBeLessThan(shortestRange);
      }
    }
  });
});

describe('content validation', () => {
  const cases: [string, (content: Content) => void, RegExp][] = [
    [
      'an unknown enemy',
      (c) => (c.levels[0]!.waves[0]!.groups[0]!.enemyId = 'ghost'),
      /unknown enemy/,
    ],
    [
      'an unknown path',
      (c) => (c.levels[0]!.waves[0]!.groups[0]!.pathId = 'nowhere'),
      /unknown path/,
    ],
    ['an unknown hero', (c) => (c.levels[0]!.hero.heroId = 'nobody'), /unknown hero/],
    [
      'an unknown tower on a pad',
      (c) => (c.levels[0]!.buildPads[0]!.allowedTowerIds = ['laser']),
      /unknown tower/,
    ],
    ['an unknown level', (c) => c.worlds[0]!.levelIds.push('missing'), /unknown level/],
    ['a duplicate tower ID', (c) => (c.towers[1]!.id = 'archer'), /duplicate ID/],
    ['a duplicate pad ID', (c) => (c.levels[0]!.buildPads[1]!.id = 'pad-1'), /duplicate build pad/],
    [
      'an air unit on a ground path',
      (c) => (c.levels[0]!.waves[0]!.groups[0]!.enemyId = 'flying-monster'),
      /along a ground path/,
    ],
    [
      'a repeated waypoint',
      (c) => (c.levels[0]!.paths[0]!.waypoints[1] = { x: 0, y: 0.25 }),
      /repeats a waypoint/,
    ],
    [
      'a duplicate hazard ID',
      (c) => {
        const { hazards } = c.levels.find(({ id }) => id === 'frozen-lake')!;
        hazards![1]!.id = hazards![0]!.id;
      },
      /duplicate hazard/,
    ],
    ['negative health', (c) => (c.enemies[0]!.maxHealth = -1), /maxHealth/],
    ['a negative cost', (c) => (c.towers[0]!.tiers[0]!.cost = -5), /cost/],
    ['a zero cooldown', (c) => (c.towers[0]!.tiers[0]!.cooldownSeconds = 0), /cooldownSeconds/],
    ['a zero spawn count', (c) => (c.levels[0]!.waves[0]!.groups[0]!.count = 0), /count/],
    ['a position off the map', (c) => (c.levels[0]!.buildPads[0]!.position.x = 1.5), /position/],
  ];

  it.each(cases)('rejects %s', (_name, change, message) => {
    expect(() => parseCatalog(withChange(change))).toThrow(message);
  });
});
