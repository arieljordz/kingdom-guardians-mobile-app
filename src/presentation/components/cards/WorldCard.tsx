import { Image, StyleSheet, View } from 'react-native';

import { MAX_STARS } from '@/domain/scoring';
import { GameText } from '@/presentation/components/GameText';
import { PressableScale } from '@/presentation/components/buttons/PressableScale';
import { Icon } from '@/presentation/components/icons/Icon';
import { ProgressBar } from '@/presentation/components/progress/ProgressBar';
import {
  borderWidth,
  colors,
  getWorldCard,
  iconSize,
  radius,
  shadows,
  spacing,
} from '@/presentation/theme';

export interface WorldProgress {
  readonly completedLevels: number;
  readonly totalLevels: number;
  readonly stars: number;
}

interface WorldCardProps {
  worldId: string;
  name: string;
  description: string;
  /** Null while the world is locked. */
  progress: WorldProgress | null;
  /** Name of the world that must be completed first. */
  previousName: string | undefined;
  width: number;
  onPress: () => void;
}

export function WorldCard({
  worldId,
  name,
  description,
  progress,
  previousName,
  width,
  onPress,
}: WorldCardProps) {
  const isLocked = progress === null;
  let status = previousName ? `Complete ${previousName} to unlock` : 'Locked';
  if (progress) status = `${progress.completedLevels} of ${progress.totalLevels} levels complete`;
  const stars = progress ? `${progress.stars}/${progress.totalLevels * MAX_STARS}` : null;

  return (
    <PressableScale
      accessibilityLabel={`${name}. ${status}. ${stars ? `${stars} stars. ` : ''}${description}`}
      disabled={isLocked}
      onPress={onPress}
      style={{ ...styles.card, width, ...(isLocked && styles.locked) }}
    >
      <View style={styles.picture}>
        <Image accessible={false} source={getWorldCard(worldId)} style={styles.image} />
        {isLocked && (
          <View style={styles.cover}>
            <Icon name="lock" size={iconSize.xl} />
          </View>
        )}
        {stars && (
          <View style={styles.stars}>
            <Icon name="star" size={iconSize.sm} />
            <GameText isHud variant="label" tone="primary">
              {stars}
            </GameText>
          </View>
        )}
      </View>
      <View style={styles.text}>
        <GameText variant="panelTitle" tone={isLocked ? 'secondary' : 'gold'}>
          {name}
        </GameText>
        <GameText variant="label" tone={isLocked ? 'muted' : 'secondary'} numberOfLines={2}>
          {description}
        </GameText>
        <View style={styles.progress}>
          <GameText variant="small" tone={isLocked ? 'muted' : 'primary'}>
            {status}
          </GameText>
          {progress && (
            <ProgressBar value={progress.completedLevels / progress.totalLevels} height={10} />
          )}
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: borderWidth.thick,
    borderColor: colors.accent.gold,
    backgroundColor: colors.background.primary,
    boxShadow: shadows.panel,
    overflow: 'hidden',
  },
  locked: { borderColor: colors.status.disabled },
  picture: { height: 118 },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },
  cover: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.veil,
  },
  stars: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.round,
    backgroundColor: colors.background.banner,
  },
  text: { gap: spacing.xs, padding: spacing.md },
  progress: { gap: spacing.xs, paddingTop: spacing.xs },
});
