import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, MIN_TOUCH_SIZE, spacing } from '@/presentation/theme/theme';

import type { BuildOption } from './buildOptions';
import { Panel } from './Panel';
import { getTowerLook } from './towerLooks';

interface BuildPanelProps {
  options: readonly BuildOption[];
  onBuild: (towerDefinitionId: string) => void;
}

export function BuildPanel({ options, onBuild }: BuildPanelProps) {
  return (
    <Panel>
      <View style={styles.row}>
        {options.map(({ tower, cost, missingGold }) => {
          const canAfford = missingGold === 0;
          const status = canAfford ? `${cost} gold` : `Need ${missingGold} more`;
          return (
            <Pressable
              key={tower.id}
              accessibilityRole="button"
              accessibilityLabel={`Build ${tower.name}. ${status}. ${tower.description}`}
              accessibilityState={{ disabled: !canAfford }}
              disabled={!canAfford}
              onPress={() => onBuild(tower.id)}
              style={({ pressed }) => [
                styles.card,
                { borderColor: getTowerLook(tower.id).color },
                !canAfford && styles.unaffordable,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.name}>{tower.name}</Text>
              <Text style={styles.cost}>{status}</Text>
            </Pressable>
          );
        })}
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  card: {
    minHeight: MIN_TOUCH_SIZE,
    minWidth: 84,
    paddingHorizontal: spacing.sm,
    borderRadius: 8,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  unaffordable: { borderStyle: 'dashed', opacity: 0.65 },
  pressed: { opacity: 0.7 },
  name: { color: colors.text, fontSize: 15, fontWeight: '700' },
  cost: { color: colors.textMuted, fontSize: 13 },
});
