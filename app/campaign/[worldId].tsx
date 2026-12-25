import { useLocalSearchParams, useRouter } from 'expo-router';

import { findWorld, getWorldLevels } from '@/content';
import { BodyText } from '@/presentation/components/BodyText';
import { LevelCard } from '@/presentation/components/LevelCard';
import { NotFound } from '@/presentation/components/NotFound';
import { Screen } from '@/presentation/components/Screen';
import { useProgressStore } from '@/store/progressStore';

export default function LevelListRoute() {
  const router = useRouter();
  const { worldId } = useLocalSearchParams<{ worldId: string }>();
  const progress = useProgressStore((state) => state.levels);
  const world = findWorld(worldId);
  if (!world) return <NotFound what="World" />;

  const levels = getWorldLevels(world);
  return (
    <Screen title={world.name}>
      <BodyText>{world.description}</BodyText>
      {levels.map((level, index) => (
        <LevelCard
          key={level.id}
          number={index + 1}
          name={level.name}
          progress={progress.get(level.id)}
          previousName={levels[index - 1]?.name}
          onPress={() =>
            router.push({ pathname: '/briefing/[levelId]', params: { levelId: level.id } })
          }
        />
      ))}
    </Screen>
  );
}
