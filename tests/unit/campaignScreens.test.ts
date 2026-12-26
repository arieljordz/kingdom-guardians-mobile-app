import { getCampaignOrder, getCatalog } from '@/content';
import {
  getContinueLevelId,
  isWorldUnlocked,
  summarizeLevels,
  type LevelProgress,
} from '@/domain/progression';
import { layoutDots, layoutTrail } from '@/presentation/screens/level-selection/levelTrail';
import {
  enemyArt,
  enemyWalkArt,
  getAbilityIcon,
  getWorldMap,
  heroArt,
  towerArt,
  worldCards,
} from '@/presentation/theme/assets';

const { enemies, heroes, levels, towers, worlds } = getCatalog();
const order = getCampaignOrder();

function progress(levelId: string, change: Partial<LevelProgress> = {}): [string, LevelProgress] {
  const untouched: LevelProgress = {
    levelId,
    isUnlocked: true,
    isCompleted: false,
    bestStars: 0,
    bestScore: 0,
    bestLivesRemaining: 0,
    attempts: 0,
  };
  return [levelId, { ...untouched, ...change }];
}

describe('continue', () => {
  const won = { isCompleted: true, bestStars: 2, attempts: 1 };

  it('appears after the first battle and points to the next level', () => {
    const [first, second] = order;
    expect(getContinueLevelId(order, new Map([progress(first!)]))).toBeNull();
    expect(getContinueLevelId(order, new Map([progress(first!, { attempts: 1 })]))).toBe(first);
    const next = new Map([progress(first!, won), progress(second!)]);
    expect(getContinueLevelId(order, next)).toBe(second);
  });

  it('disappears when everything is complete', () => {
    expect(getContinueLevelId(order, new Map(order.map((id) => progress(id, won))))).toBeNull();
  });

  it('adds up a world, including levels that were never opened', () => {
    const played = new Map([progress(order[0]!, won), progress(order[1]!)]);
    expect(summarizeLevels(order, played)).toEqual({
      totalLevels: order.length,
      completedLevels: 1,
      stars: 2,
    });
  });
});

describe('campaign content', () => {
  it('has art for everything on screen', () => {
    for (const { id } of towers) expect(towerArt[id]).toHaveLength(3);
    for (const { id } of enemies) {
      expect(enemyArt[id]).toBeDefined();
      expect(enemyWalkArt[id]).toBeDefined();
    }
    for (const { id } of heroes) expect(heroArt[id]).toBeDefined();
    for (const { id } of worlds) expect(worldCards[id]).toBeDefined();
    expect(new Set(worlds.map(({ id }) => getWorldMap(id))).size).toBe(worlds.length);
    for (const { id } of heroes.flatMap((hero) => hero.abilities)) {
      expect(getAbilityIcon(id)).toBe(id);
    }
  });

  it('gives advice for every level', () => {
    for (const { strategy } of levels) expect(strategy).toBeTruthy();
  });

  it('opens a world together with its first level', () => {
    const [forest, desert] = worlds;
    const start = new Map([progress(forest!.levelIds[0]!)]);
    expect(isWorldUnlocked(forest!.levelIds, start)).toBe(true);
    expect(isWorldUnlocked(desert!.levelIds, start)).toBe(false);
    const later = new Map([...start, progress(desert!.levelIds[0]!)]);
    expect(isWorldUnlocked(desert!.levelIds, later)).toBe(true);
  });
});

describe('level trail', () => {
  it('runs from left to right inside the map', () => {
    const points = layoutTrail(5);
    expect(points).toHaveLength(5);
    points.forEach(({ x, y }, index) => {
      expect(x).toBeGreaterThan(points[index - 1]?.x ?? 0);
      expect(x).toBeLessThan(1);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(1);
    });
    expect(layoutTrail(1)).toHaveLength(1);
  });

  it('keeps the dots away from the markers', () => {
    const start = { x: 0, y: 0 };
    const dots = layoutDots(start, { x: 300, y: 0 });
    expect(dots.length).toBeGreaterThan(2);
    for (const { x } of dots) expect(x > 40 && x < 260).toBe(true);
    expect(layoutDots(start, { x: 60, y: 0 })).toEqual([]);
  });
});
