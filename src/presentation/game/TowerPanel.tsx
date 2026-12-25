import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { TowerSnapshot } from '@/engine/snapshot';
import { TARGETING_POLICIES, type TargetingPolicy } from '@/engine/targeting';
import { GameButton } from '@/presentation/components/GameButton';
import { colors, spacing } from '@/presentation/theme/theme';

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
  gold: number;
  onUpgrade: () => void;
  onSell: () => void;
  onSetTargeting: (targeting: TargetingPolicy) => void;
}

/** Shows a stat, and what the next upgrade changes it to. */
function describeStat(label: string, current: number, next?: number): string {
  return next === undefined || next === current
    ? `${label} ${current}`
    : `${label} ${current} → ${next}`;
}

function nextPolicy(current: TargetingPolicy): TargetingPolicy {
  const index = TARGETING_POLICIES.indexOf(current);
  return TARGETING_POLICIES[(index + 1) % TARGETING_POLICIES.length] ?? 'first';
}

export function TowerPanel({
  name,
  tower,
  gold,
  onUpgrade,
  onSell,
  onSetTargeting,
}: TowerPanelProps) {
  const [isConfirmingSale, setIsConfirmingSale] = useState(false);
  const { upgrade } = tower;
  const missingGold = upgrade ? Math.max(upgrade.cost - gold, 0) : 0;
  const stats = [
    describeStat('Damage', tower.damage, upgrade?.damage),
    describeStat('Range', tower.range, upgrade?.range),
    describeStat('Seconds per shot', tower.cooldownSeconds, upgrade?.cooldownSeconds),
  ];

  let upgradeLabel = 'Highest level';
  if (upgrade) {
    upgradeLabel = missingGold > 0 ? `Need ${missingGold} more` : `Upgrade (${upgrade.cost} gold)`;
  }

  return (
    <Panel>
      <Text style={styles.title}>
        {name} level {tower.level}
      </Text>
      <Text style={styles.stats}>{stats.join(' · ')}</Text>
      <View style={styles.row}>
        <GameButton
          label={upgradeLabel}
          disabled={!upgrade || missingGold > 0}
          onPress={onUpgrade}
        />
        <GameButton
          label={`Target: ${POLICY_LABELS[tower.targeting]}`}
          variant="secondary"
          onPress={() => onSetTargeting(nextPolicy(tower.targeting))}
        />
        <GameButton
          label={isConfirmingSale ? `Confirm sale (+${tower.sellValue})` : 'Sell'}
          variant="secondary"
          onPress={isConfirmingSale ? onSell : () => setIsConfirmingSale(true)}
        />
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  stats: { color: colors.textMuted, fontSize: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
