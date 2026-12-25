import { getNextLevelId, getUnlockedLevelIds } from '@/domain/progression';
import { calculateFinalScore, calculateStars } from '@/domain/scoring';

describe('stars', () => {
  const thresholds = { twoStars: 0.5, threeStars: 0.9 };
  it.each([
    [20, 3],
    [18, 3],
    [17, 2],
    [10, 2],
    [9, 1],
    [1, 1],
    [0, 0],
  ])('%i of 20 lives earns %i', (lives, stars) => {
    expect(calculateStars(lives, 20, thresholds)).toBe(stars);
  });
});

it('adds 100 points per life to the enemy score', () => {
  expect(calculateFinalScore(910, 18)).toBe(2710);
});

describe('campaign order', () => {
  const order = ['a', 'b', 'c'];
  it('finds the next level', () => {
    expect(getNextLevelId(order, 'a')).toBe('b');
    expect(getNextLevelId(order, 'c')).toBeNull();
    expect(getNextLevelId(order, 'x')).toBeNull();
  });

  it('opens the first level and each level after a completed one', () => {
    expect(getUnlockedLevelIds(order, new Set())).toEqual(['a']);
    expect(getUnlockedLevelIds(order, new Set(['a']))).toEqual(['a', 'b']);
  });
});
