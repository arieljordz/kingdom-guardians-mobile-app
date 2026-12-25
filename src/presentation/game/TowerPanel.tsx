import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { TowerSnapshot } from '@/engine/snapshot';
import { TARGETING_POLICIES, type TargetingPolicy } from '@/engine/targeting';
import { colors, MIN_TOUCH_SIZE, spacing } from '@/presentation/theme/theme';

import { Panel } from './Panel';

const POLICY_LABELS: Record<TargetingPolicy, string> = {
  first: 'First',
  last: 'Last',
  strongest: 'Strongest',
  closest: 'Closest',
};

interface TowerPanelProps {
  name: string;
  tower: TowerSnapshot;
  onSetTargeting: (targeting: TargetingPolicy) => void;
}

export function TowerPanel({ name, tower, onSetTargeting }: TowerPanelProps) {
  return (
    <Panel>
      <Text style={styles.title}>
        {name} level {tower.level}
      </Text>
      <Text style={styles.stats}>
        Damage {tower.damage} · Range {tower.range} · Every {tower.cooldownSeconds}s
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Target" style={styles.row}>
        {TARGETING_POLICIES.map((policy) => {
          const isSelected = policy === tower.targeting;
          return (
            <Pressable
              key={policy}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              onPress={() => onSetTargeting(policy)}
              style={[styles.option, isSelected && styles.selected]}
            >
              <Text style={[styles.label, isSelected && styles.selectedLabel]}>
                {POLICY_LABELS[policy]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  stats: { color: colors.textMuted, fontSize: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  option: {
    minHeight: MIN_TOUCH_SIZE,
    paddingHorizontal: spacing.sm,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.accent, borderColor: colors.accent },
  label: { color: colors.text, fontSize: 14 },
  selectedLabel: { color: colors.accentText, fontWeight: '800', textDecorationLine: 'underline' },
});
