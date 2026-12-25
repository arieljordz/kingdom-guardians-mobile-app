import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { LevelProgress } from '@/domain/progression';
import { colors, MIN_TOUCH_SIZE, spacing } from '@/presentation/theme/theme';

import { describeStars, formatStars } from './stars';

interface LevelCardProps {
  number: number;
  name: string;
  progress: LevelProgress | undefined;
  /** Name of the level that must be completed first. */
  previousName: string | undefined;
  onPress: () => void;
}

export function LevelCard({ number, name, progress, previousName, onPress }: LevelCardProps) {
  const isLocked = !progress?.isUnlocked;
  let status = 'Not completed yet';
  if (isLocked) status = previousName ? `Locked. Complete ${previousName} first.` : 'Locked';
  else if (progress.isCompleted) status = `Best score ${progress.bestScore}`;
  const stars = progress?.bestStars ?? 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Level ${number}, ${name}. ${status}${isLocked ? '' : `. ${describeStars(stars)}`}`}
      accessibilityState={{ disabled: isLocked }}
      disabled={isLocked}
      onPress={onPress}
      style={({ pressed }) => [styles.card, isLocked && styles.locked, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <Text style={styles.name}>
          {number}. {name}
        </Text>
        <Text style={styles.status}>{status}</Text>
      </View>
      {!isLocked && <Text style={styles.stars}>{formatStars(stars)}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: MIN_TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
  locked: { borderStyle: 'dashed', borderColor: colors.border, opacity: 0.7 },
  pressed: { opacity: 0.7 },
  text: { flex: 1 },
  name: { color: colors.text, fontSize: 18, fontWeight: '700' },
  status: { color: colors.textMuted, fontSize: 14 },
  stars: { color: colors.accent, fontSize: 24 },
});
