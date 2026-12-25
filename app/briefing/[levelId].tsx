import { useLocalSearchParams, useRouter } from 'expo-router';

import { findLevel } from '@/content';
import { BodyText } from '@/presentation/components/BodyText';
import { GameButton } from '@/presentation/components/GameButton';
import { NotFound } from '@/presentation/components/NotFound';
import { Screen } from '@/presentation/components/Screen';

export default function BriefingRoute() {
  const router = useRouter();
  const { levelId } = useLocalSearchParams<{ levelId: string }>();
  const level = findLevel(levelId);
  if (!level) return <NotFound what="Level" />;

  return (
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
  );
}
