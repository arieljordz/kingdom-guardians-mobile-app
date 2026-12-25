import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/presentation/theme';

import { ResourceCounter } from './ResourceCounter';

/** Below this share of the starting lives, the counter turns into a warning. */
const LOW_LIVES_SHARE = 0.3;

export function LivesCounter({ lives, startingLives }: { lives: number; startingLives: number }) {
  const isLow = lives <= startingLives * LOW_LIVES_SHARE;
  return (
    <View style={isLow && styles.low}>
      <ResourceCounter
        icon={isLow ? 'warning' : 'lives'}
        label={isLow ? 'Low on lives,' : 'Lives'}
        value={lives}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  low: {
    paddingHorizontal: spacing.xs,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.status.dangerLight,
    backgroundColor: colors.status.health,
  },
});
