import { StyleSheet } from 'react-native';

import type { LevelProgress } from '@/domain/progression';
import { GameText } from '@/presentation/components/GameText';
import { describeStars, StarRating } from '@/presentation/components/progress/StarRating';
import { typography } from '@/presentation/theme';

import { MarkerFrame } from './MarkerFrame';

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

  let look: 'plain' | 'completed' | 'next' | 'locked' = isCompleted ? 'completed' : 'plain';
  if (isLocked) look = 'locked';
  else if (isNext) look = 'next';

  return (
    <MarkerFrame
      accessibilityLabel={`Level ${number}, ${name}. ${isLocked ? 'Locked. ' : ''}${status}${isCompleted ? `. ${describeStars(stars)}` : ''}`}
      name={name}
      status={status}
      look={look}
      medal={
        <GameText isHud tone={isNext ? 'onGold' : 'primary'} style={styles.number}>
          {number}
        </GameText>
      }
      onPress={onPress}
    >
      {isCompleted && <StarRating stars={stars} size={20} />}
    </MarkerFrame>
  );
}

const styles = StyleSheet.create({ number: { ...typography.screenTitle, lineHeight: 40 } });
