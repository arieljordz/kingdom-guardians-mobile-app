import { useLocalSearchParams, useRouter } from 'expo-router';

import { BodyText } from '@/presentation/components/BodyText';
import { GameButton } from '@/presentation/components/GameButton';
import { Screen } from '@/presentation/components/Screen';
import { UnlockedLevel } from '@/presentation/components/UnlockedLevel';

export default function BriefingRoute() {
  const router = useRouter();
  const { levelId } = useLocalSearchParams<{ levelId: string }>();

  return (
    <UnlockedLevel levelId={levelId}>
      {(level) => (
        <Screen title={level.name}>
          <BodyText>{level.briefing}</BodyText>
          <BodyText>
            {level.waves.length} waves · {level.startingGold} gold · {level.startingLives} lives
          </BodyText>
          <GameButton
            label="Start level"
            onPress={() =>
              router.replace({ pathname: '/game/[levelId]', params: { levelId: level.id } })
            }
          />
        </Screen>
      )}
    </UnlockedLevel>
  );
}
