import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { getCampaignOrder } from '@/content';
import type { LevelDefinition } from '@/content/schemas/level';
import type { GameCommand } from '@/engine/commands';
import { GameText } from '@/presentation/components/GameText';
import { IconButton } from '@/presentation/components/buttons/IconButton';
import { FantasyPanel } from '@/presentation/components/panels/FantasyPanel';
import { GoldCounter } from '@/presentation/components/resources/GoldCounter';
import { LivesCounter } from '@/presentation/components/resources/LivesCounter';
import { ResourceCounter } from '@/presentation/components/resources/ResourceCounter';
import { WaveIndicator } from '@/presentation/components/resources/WaveIndicator';
import { MIN_TOUCH_SIZE, spacing } from '@/presentation/theme';

import { HUD, type BattleLayout } from './battleLayout';
import type { HudState } from './hud';

interface TopStatusBarProps {
  level: LevelDefinition;
  hud: HudState;
  layout: BattleLayout;
  /** Placed where it cannot cover the battle. */
  tip: ReactNode;
  dispatch: (command: GameCommand) => void;
}

export function TopStatusBar({ level, hud, layout, tip, dispatch }: TopStatusBarProps) {
  const isStacked = layout.mode === 'corners';
  const levelNumber = getCampaignOrder().indexOf(level.id) + 1;
  const buttonSize = layout.controlSize === 'large' ? 56 : MIN_TOUCH_SIZE;
  return (
    <View pointerEvents="box-none" style={styles.root}>
      <FantasyPanel
        isCompact
        style={isStacked && styles.stackedPanel}
        contentStyle={isStacked ? styles.stack : styles.row}
      >
        <GameText isHud variant="label" tone="secondary" numberOfLines={1}>
          {isStacked || (tip && layout.controlSize !== 'large')
            ? `Level ${levelNumber}`
            : `Level ${levelNumber}, ${level.name}`}
        </GameText>
        <GoldCounter gold={hud.gold} />
        <LivesCounter lives={hud.lives} startingLives={level.startingLives} />
        <WaveIndicator wave={hud.waveNumber} totalWaves={hud.totalWaves} />
        <ResourceCounter icon="enemies" label="Enemies left" value={hud.enemiesRemaining} />
      </FantasyPanel>
      {!isStacked && <View style={styles.tip}>{tip}</View>}
      <View pointerEvents="box-none" style={isStacked && styles.column}>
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
        {isStacked && tip}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: spacing.xs,
  },
  row: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  stackedPanel: { width: HUD.corner - spacing.xs * 2 },
  stack: { alignItems: 'flex-start', gap: spacing.xs, paddingHorizontal: spacing.sm },
  buttons: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.xs },
  column: { width: HUD.corner - spacing.xs * 2, gap: spacing.xs },
  tip: { flex: 1, alignItems: 'center', paddingHorizontal: spacing.sm },
});
