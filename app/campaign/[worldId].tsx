import { useLocalSearchParams } from 'expo-router';

import { findWorld } from '@/content';
import { NotFound } from '@/presentation/components/layout/NotFound';
import { LevelSelectionScreen } from '@/presentation/screens/level-selection/LevelSelectionScreen';

export default function LevelListRoute() {
  const { worldId } = useLocalSearchParams<{ worldId: string }>();
  const world = findWorld(worldId);
  return world ? <LevelSelectionScreen world={world} /> : <NotFound what="World" />;
}
