import { useLocalSearchParams, useRouter } from 'expo-router';

import { BodyText } from '@/presentation/components/BodyText';
import { GameButton } from '@/presentation/components/GameButton';
import { Screen } from '@/presentation/components/Screen';
import { UnlockedLevel } from '@/presentation/components/UnlockedLevel';
import { getLevelEnemies } from '@/presentation/game/tips';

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
          <BodyText>Enemies in this level:</BodyText>
          {getLevelEnemies(level).map((enemy) => (
            <BodyText key={enemy.id}>
              {enemy.name}. {enemy.description}
            </BodyText>
          ))}
        </Screen>
      )}
    </UnlockedLevel>
  );
}
