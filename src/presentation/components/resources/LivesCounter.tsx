import { ResourceCounter } from './ResourceCounter';

/** Below this share of the starting lives, the counter turns into a warning. */
const LOW_LIVES_SHARE = 0.3;

export function LivesCounter({ lives, startingLives }: { lives: number; startingLives: number }) {
  const isLow = lives <= startingLives * LOW_LIVES_SHARE;
  return (
    <ResourceCounter
      icon={isLow ? 'warning' : 'lives'}
      label={isLow ? 'Low on lives,' : 'Lives'}
      value={lives}
      isUrgent={isLow}
    />
  );
}
