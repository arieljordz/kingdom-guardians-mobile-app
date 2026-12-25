import { StyleSheet, View } from 'react-native';

import type { LevelProgress } from '@/domain/progression';
import { GameText } from '@/presentation/components/GameText';
import { PressableScale } from '@/presentation/components/buttons/PressableScale';
import { Icon } from '@/presentation/components/icons/Icon';
import { describeStars, StarRating } from '@/presentation/components/progress/StarRating';
import { borderWidth, colors, radius, shadows, spacing, typography } from '@/presentation/theme';

interface LevelMarkerProps {
  number: number;
  name: string;
  progress: LevelProgress | undefined;
  /** Name of the level that must be completed first. */
  previousName: string | undefined;
  /** The next level to play stands out. */
  isNext: boolean;
  onPress: () => void;
}

export const MARKER_SIZE = 60;
export const MARKER_WIDTH = 142;

export function LevelMarker({
  number,
  name,
  progress,
  previousName,
  isNext,
  onPress,
}: LevelMarkerProps) {
  const isLocked = !progress?.isUnlocked;
  const isCompleted = progress?.isCompleted ?? false;
  const stars = progress?.bestStars ?? 0;
  let status = 'Ready to play';
  if (isLocked) status = previousName ? `Complete ${previousName} first` : 'Locked';
  else if (isCompleted) status = `Best score ${progress?.bestScore}`;

  return (
    <PressableScale
      accessibilityLabel={`Level ${number}, ${name}. ${isLocked ? 'Locked. ' : ''}${status}${isCompleted ? `. ${describeStars(stars)}` : ''}`}
      disabled={isLocked}
      onPress={onPress}
      style={styles.root}
    >
      <View
        style={[
          styles.medal,
          isCompleted && styles.completed,
          isNext && styles.next,
          isLocked && styles.locked,
        ]}
      >
        {isLocked ? (
          <Icon name="lock" size={28} />
        ) : (
          <GameText isHud tone={isNext ? 'onGold' : 'primary'} style={styles.number}>
            {number}
          </GameText>
        )}
      </View>
      <View style={styles.plate}>
        <GameText isHud variant="label" tone={isLocked ? 'muted' : 'primary'} align="center">
          {name}
        </GameText>
        {isCompleted && <StarRating stars={stars} size={20} />}
        <GameText isHud variant="small" tone={isLocked ? 'muted' : 'gold'} align="center">
          {status}
        </GameText>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  root: { width: MARKER_WIDTH, alignItems: 'center' },
  medal: {
    zIndex: 1,
    width: MARKER_SIZE,
    height: MARKER_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.round,
    borderWidth: borderWidth.thick,
    borderColor: colors.border.ink,
    backgroundColor: colors.background.secondary,
    boxShadow: shadows.raised,
  },
  completed: { backgroundColor: colors.status.magic, borderColor: colors.accent.goldLight },
  next: { backgroundColor: colors.accent.gold, borderColor: colors.background.parchmentLight },
  locked: { backgroundColor: colors.background.deep, borderColor: colors.status.disabled },
  number: { ...typography.screenTitle, lineHeight: 40 },
  plate: {
    alignItems: 'center',
    marginTop: -spacing.sm,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.ink,
    backgroundColor: colors.background.banner,
  },
});
