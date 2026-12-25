import { useRouter } from 'expo-router';

import { getCatalog } from '@/content';
import { GameButton } from '@/presentation/components/GameButton';
import { Screen } from '@/presentation/components/Screen';

export default function WorldListRoute() {
  const router = useRouter();
  return (
    <Screen title="Choose a world">
      {getCatalog().worlds.map((world) => (
        <GameButton
          key={world.id}
          label={world.name}
          onPress={() =>
            router.push({ pathname: '/campaign/[worldId]', params: { worldId: world.id } })
          }
        />
      ))}
    </Screen>
  );
}
