import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { getCampaignOrder } from '@/content';
import type { BattleDefinition } from '@/content/schemas/endless';
import type { GameCommand } from '@/engine/commands';
import { GameText } from '@/presentation/components/GameText';
import { IconButton } from '@/presentation/components/buttons/IconButton';
import { TooltipPanel } from '@/presentation/components/panels/TooltipPanel';
import { GoldCounter } from '@/presentation/components/resources/GoldCounter';
import { LivesCounter } from '@/presentation/components/resources/LivesCounter';
import { WaveIndicator } from '@/presentation/components/resources/WaveIndicator';
import { MIN_TOUCH_SIZE, spacing } from '@/presentation/theme';

import type { BattleLayout } from './battleLayout';
import { getWaveStatus, type HudState } from './hud';

interface TopStatusBarProps {
  level: BattleDefinition;
  hud: HudState;
  layout: BattleLayout;
  /** The hero's portrait and health. */
  hero: ReactNode;
  /** Takes the place of the wave status, so it cannot cover the battle. */
  tip: ReactNode;
  dispatch: (command: GameCommand) => void;
}

export function TopStatusBar({ level, hud, layout, hero, tip, dispatch }: TopStatusBarProps) {
  const title = level.endless
    ? level.name
    : `Level ${getCampaignOrder().indexOf(level.id) + 1}: ${level.name}`;
  const buttonSize = layout.controlSize === 'large' ? 60 : MIN_TOUCH_SIZE;
  const isBeside = layout.statusPlace === 'side';
  const status = tip ?? (
    <TooltipPanel style={styles.status}>
      <GameText isHud variant="small" tone="secondary" numberOfLines={isBeside ? 3 : 1}>
        {getWaveStatus(hud) ?? title}
      </GameText>
    </TooltipPanel>
  );
  return (
    <View pointerEvents="box-none" style={styles.root}>
      {hero}
      <View pointerEvents="none" style={styles.middle}>
        <View style={[styles.counters, layout.controlSize === 'compact' && styles.close]}>
          <GoldCounter gold={hud.gold} />
          <LivesCounter lives={hud.lives} startingLives={level.startingLives} />
          <WaveIndicator wave={hud.waveNumber} totalWaves={hud.totalWaves} />
        </View>
        {!isBeside && status}
      </View>
      <View pointerEvents="box-none" style={isBeside && { width: buttonSize * 2 + spacing.xs }}>
        <View style={styles.buttons}>
          <IconButton
            accessibilityLabel={`Game speed ${hud.speed}x. Change speed.`}
            isSelected={hud.speed === 2}
            size={buttonSize}
            onPress={() => dispatch({ type: 'SET_SPEED', speed: hud.speed === 1 ? 2 : 1 })}
          >
            <GameText isHud variant="counter" tone={hud.speed === 2 ? 'gold' : 'primary'}>
              {hud.speed}x
            </GameText>
          </IconButton>
          <IconButton
            accessibilityLabel="Pause"
            icon="pause"
            size={buttonSize}
            onPress={() => dispatch({ type: 'PAUSE' })}
          />
        </View>
        {isBeside && status}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.xs,
  },
  middle: { flex: 1, alignItems: 'center', gap: 3 },
  counters: { flexDirection: 'row', gap: spacing.md },
  close: { gap: spacing.xs },
  status: { paddingVertical: 2 },
  buttons: { flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.xs },
});
