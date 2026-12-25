import { memo } from 'react';
import { StyleSheet } from 'react-native';

import type { TowerDefinition } from '@/content/schemas/tower';
import { TowerCard } from '@/presentation/components/cards/TowerCard';
import { FantasyPanel } from '@/presentation/components/panels/FantasyPanel';
import { spacing } from '@/presentation/theme';

import type { ControlSize } from './battleLayout';
import { getBuildOptions } from './buildOptions';

interface TowerBuildBarProps {
  towers: readonly TowerDefinition[];
  gold: number;
  /** Set while a pad that only accepts some towers is selected. */
  allowedTowerIds: readonly string[] | undefined;
  selectedTowerId: string | null;
  controlSize: ControlSize;
  onChoose: (towerDefinitionId: string) => void;
}

export const TowerBuildBar = memo(function TowerBuildBar({
  towers,
  gold,
  allowedTowerIds,
  selectedTowerId,
  controlSize,
  onChoose,
}: TowerBuildBarProps) {
  return (
    <FantasyPanel isCompact contentStyle={styles.cards}>
      {getBuildOptions(towers, gold).map(({ tower, cost, missingGold }) => (
        <TowerCard
          key={tower.id}
          towerId={tower.id}
          name={tower.name}
          description={tower.description}
          cost={cost}
          missingGold={missingGold}
          isAllowed={!allowedTowerIds || allowedTowerIds.includes(tower.id)}
          isSelected={tower.id === selectedTowerId}
          size={controlSize}
          onPress={() => onChoose(tower.id)}
        />
      ))}
    </FantasyPanel>
  );
});

const styles = StyleSheet.create({
  cards: { flexDirection: 'row', gap: spacing.xs, padding: 2 },
});
