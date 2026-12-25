import { useLocalSearchParams } from 'expo-router';

import { findLevel } from '@/content';
import { NotFound } from '@/presentation/components/NotFound';
import { GameScreen } from '@/presentation/game/GameScreen';

export default function GameRoute() {
  const { levelId } = useLocalSearchParams<{ levelId: string }>();
  const level = findLevel(levelId);
  return level ? <GameScreen level={level} /> : <NotFound what="Level" />;
}
