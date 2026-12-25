import { useLocalSearchParams, useRouter } from 'expo-router';

import { findWorld, getWorldLevels } from '@/content';
import { BodyText } from '@/presentation/components/BodyText';
import { GameButton } from '@/presentation/components/GameButton';
import { NotFound } from '@/presentation/components/NotFound';
import { Screen } from '@/presentation/components/Screen';

export default function LevelListRoute() {
  const router = useRouter();
  const { worldId } = useLocalSearchParams<{ worldId: string }>();
  const world = findWorld(worldId);
  if (!world) return <NotFound what="World" />;

  return (
    <Screen title={world.name}>
      <BodyText>{world.description}</BodyText>
      {getWorldLevels(world).map((level, index) => (
        <GameButton
          key={level.id}
          label={`${index + 1}. ${level.name}`}
          onPress={() =>
            router.push({ pathname: '/briefing/[levelId]', params: { levelId: level.id } })
          }
        />
      ))}
    </Screen>
  );
}
