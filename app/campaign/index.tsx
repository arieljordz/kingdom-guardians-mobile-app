import { useRouter } from 'expo-router';

import { getCatalog } from '@/content';
import { MAX_STARS } from '@/domain/scoring';
import { GameButton } from '@/presentation/components/GameButton';
import { Screen } from '@/presentation/components/Screen';
import { useProgressStore } from '@/store/progressStore';

export default function WorldListRoute() {
  const router = useRouter();
  const levels = useProgressStore((state) => state.levels);
  const countStars = (levelIds: readonly string[]) =>
    levelIds.reduce((total, id) => total + (levels.get(id)?.bestStars ?? 0), 0);

  return (
    <Screen title="Choose a world">
      {getCatalog().worlds.map((world) => (
        <GameButton
          key={world.id}
          label={`${world.name} (${countStars(world.levelIds)} of ${world.levelIds.length * MAX_STARS} stars)`}
          onPress={() =>
            router.push({ pathname: '/campaign/[worldId]', params: { worldId: world.id } })
          }
        />
      ))}
    </Screen>
  );
}
