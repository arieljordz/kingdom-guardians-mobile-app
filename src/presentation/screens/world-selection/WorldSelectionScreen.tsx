import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { getCatalog } from '@/content';
import { isWorldUnlocked, summarizeLevels } from '@/domain/progression';
import { WorldCard } from '@/presentation/components/cards/WorldCard';
import { Screen } from '@/presentation/components/layout/Screen';
import { isLargeScreen, spacing } from '@/presentation/theme';
import { useProgressStore } from '@/store/progressStore';

const CARD_WIDTH = 236;
const LARGE_CARD_WIDTH = 300;

export function WorldSelectionScreen() {
  const router = useRouter();
  const width = isLargeScreen(useWindowDimensions()) ? LARGE_CARD_WIDTH : CARD_WIDTH;
  const levels = useProgressStore((state) => state.levels);

  return (
    <Screen title="Choose a world" isScrollable={false}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.cards}
      >
        {getCatalog().worlds.map((world, index, worlds) => (
          <WorldCard
            key={world.id}
            worldId={world.id}
            name={world.name}
            description={world.description}
            progress={
              isWorldUnlocked(world.levelIds, levels)
                ? summarizeLevels(world.levelIds, levels)
                : null
            }
            previousName={worlds[index - 1]?.name}
            width={width}
            onPress={() =>
              router.push({ pathname: '/campaign/[worldId]', params: { worldId: world.id } })
            }
          />
        ))}
        <View />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cards: {
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
});
