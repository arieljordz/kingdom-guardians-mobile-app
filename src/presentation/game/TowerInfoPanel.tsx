import { useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import type { TowerDefinition } from '@/content/schemas/tower';
import type { TowerSnapshot } from '@/engine/snapshot';
import { TARGETING_POLICIES, type TargetingPolicy } from '@/engine/targeting';
import { GameText } from '@/presentation/components/GameText';
import { IconButton } from '@/presentation/components/buttons/IconButton';
import { PressableScale } from '@/presentation/components/buttons/PressableScale';
import { PrimaryButton } from '@/presentation/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/presentation/components/buttons/SecondaryButton';
import { Icon } from '@/presentation/components/icons/Icon';
import { FantasyPanel } from '@/presentation/components/panels/FantasyPanel';
import { borderWidth, colors, enter, getTowerArt, radius, spacing } from '@/presentation/theme';

import { HUD, type BattleLayout } from './battleLayout';
import { compareTiers, type TowerStat } from './towerStats';

const POLICY_LABELS: Record<TargetingPolicy, string> = {
  first: 'First',
  last: 'Last',
  strongest: 'Strongest',
  closest: 'Closest',
};

/** The buttons and the portrait are taller than the counters between them. */
const PAUSE_CLEARANCE = 14;
/** Only the start button has to stay free below the panel, not the enemy preview above it. */
const START_BUTTON_SHARE = 0.7;

interface TowerInfoPanelProps {
  definition: TowerDefinition;
  tower: TowerSnapshot;
  gold: number;
  layout: BattleLayout;
  side: 'left' | 'right';
  onUpgrade: () => void;
  onSell: () => void;
  onSetTargeting: (targeting: TargetingPolicy) => void;
  onClose: () => void;
}

export function TowerInfoPanel({
  definition,
  tower,
  gold,
  layout,
  side,
  onUpgrade,
  onSell,
  onSetTargeting,
  onClose,
}: TowerInfoPanelProps) {
  const [isConfirmingSale, setIsConfirmingSale] = useState(false);
  const { upgrade } = tower;
  const missingGold = upgrade ? Math.max(upgrade.cost - gold, 0) : 0;
  let upgradeDetail = 'Highest level';
  if (upgrade)
    upgradeDetail = missingGold > 0 ? `Need ${missingGold} more` : `${upgrade.cost} gold`;

  // The status, pause and speed controls stay visible and usable.
  // On small phones the panel needs the height of the build bar as well.
  const place = {
    top: layout.topHeight + PAUSE_CLEARANCE,
    bottom:
      layout.controlSize === 'compact'
        ? spacing.xs
        : HUD.bar * layout.hudScale * START_BUTTON_SHARE,
    [side]: spacing.xs,
  };

  return (
    <Animated.View
      entering={side === 'left' ? enter.fromLeft : enter.fromRight}
      style={[styles.root, place]}
    >
      <FantasyPanel isCompact style={styles.frame} contentStyle={styles.content}>
        <View style={styles.header}>
          <Image
            accessible={false}
            source={getTowerArt(definition.id, tower.level)}
            style={styles.art}
          />
          <View style={styles.name}>
            <GameText accessibilityRole="header" variant="panelTitle" tone="gold">
              {definition.name}
            </GameText>
            <GameText isHud variant="small">
              Level {tower.level} of {definition.tiers.length}
              {tower.reinforcements > 0 && `, reinforced ${tower.reinforcements}×`}
            </GameText>
          </View>
          <IconButton accessibilityLabel="Close" icon="close" size={40} onPress={onClose} />
        </View>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.body}>
          <View style={styles.stats}>
            {compareTiers(tower.tier, upgrade?.tier, upgrade?.isReinforcement).map((stat) => (
              <Stat key={stat.label} {...stat} />
            ))}
          </View>
          <View
            accessibilityLabel="Which enemy to attack"
            accessibilityRole="radiogroup"
            style={styles.policies}
          >
            <GameText isHud variant="small">
              Attack
            </GameText>
            {TARGETING_POLICIES.map((policy) => {
              const isChosen = policy === tower.targeting;
              return (
                <PressableScale
                  key={policy}
                  accessibilityRole="radio"
                  accessibilityLabel={`Target ${POLICY_LABELS[policy]}`}
                  accessibilityState={{ checked: isChosen }}
                  hitSlop={{ top: 6, bottom: 6 }}
                  containerStyle={styles.policySlot}
                  onPress={() => onSetTargeting(policy)}
                  style={{ ...styles.policy, ...(isChosen && styles.chosen) }}
                >
                  <GameText isHud variant="small" tone={isChosen ? 'onGold' : 'primary'}>
                    {POLICY_LABELS[policy]}
                  </GameText>
                </PressableScale>
              );
            })}
          </View>
        </ScrollView>
        <View style={styles.actions}>
          {isConfirmingSale ? (
            <SecondaryButton
              label="Keep"
              containerStyle={styles.action}
              onPress={() => setIsConfirmingSale(false)}
            />
          ) : (
            <PrimaryButton
              label={upgrade?.isReinforcement ? 'Reinforce' : 'Upgrade'}
              detail={upgradeDetail}
              disabled={!upgrade || missingGold > 0}
              containerStyle={styles.mainAction}
              onPress={onUpgrade}
            />
          )}
          <SecondaryButton
            isDangerous={isConfirmingSale}
            label={isConfirmingSale ? 'Sell tower' : 'Sell'}
            detail={`+${tower.sellValue} gold`}
            containerStyle={styles.action}
            onPress={isConfirmingSale ? onSell : () => setIsConfirmingSale(true)}
          />
        </View>
      </FantasyPanel>
    </Animated.View>
  );
}

function Stat({ icon, label, value, next }: TowerStat) {
  return (
    <View
      accessible
      accessibilityLabel={
        next ? `${label} ${value}, ${next} after the upgrade` : `${label} ${value}`
      }
      style={styles.stat}
    >
      <Icon name={icon} size={18} />
      <GameText isHud variant="small" style={styles.statLabel}>
        {label}
      </GameText>
      <GameText isHud variant="label" tone="primary">
        {value}
      </GameText>
      {next && (
        <>
          <Icon name="upgrade" size={12} />
          <GameText isHud variant="label" tone="success">
            {next}
          </GameText>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    width: 276,
    justifyContent: 'center',
  },
  frame: { maxHeight: '100%' },
  content: { gap: spacing.xs, padding: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  art: { width: 34, height: 40, resizeMode: 'contain' },
  name: { flex: 1 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  body: { gap: spacing.xs },
  stats: { gap: 2 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  statLabel: { flex: 1 },
  policies: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  policySlot: { flexGrow: 1 },
  policy: {
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderRadius: radius.sm,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.ink,
    backgroundColor: colors.background.secondary,
  },
  chosen: { borderColor: colors.background.parchmentLight, backgroundColor: colors.accent.gold },
  actions: { flexDirection: 'row', gap: spacing.xs },
  mainAction: { flex: 1.3 },
  action: { flex: 1 },
});
