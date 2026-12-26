import { useLocalSearchParams } from 'expo-router';

import { UnlockedLevel } from '@/presentation/components/UnlockedLevel';
import { GameScreen } from '@/presentation/game/GameScreen';

export default function GameRoute() {
  const { levelId } = useLocalSearchParams<{ levelId: string }>();
  return (
    <UnlockedLevel levelId={levelId}>
      {(level) => <GameScreen key={level.id} level={level} />}
    </UnlockedLevel>
  );
}
