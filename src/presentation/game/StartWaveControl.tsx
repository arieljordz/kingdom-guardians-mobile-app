import { Image, StyleSheet, View } from 'react-native';

import type { LevelDefinition } from '@/content/schemas/level';
import { GameText } from '@/presentation/components/GameText';
import { PrimaryButton } from '@/presentation/components/buttons/PrimaryButton';
import { TooltipPanel } from '@/presentation/components/panels/TooltipPanel';
import { getEnemyArt, spacing } from '@/presentation/theme';

import { getStartWaveLabel, type HudState } from './hud';
import { getWaveEnemies, getWavePreview } from './tips';

interface StartWaveControlProps {
  level: LevelDefinition;
  hud: HudState;
  isCompact: boolean;
  onStart: () => void;
}

/** The start button with the enemies that will come. Only there when a wave can be started. */
export function StartWaveControl({ level, hud, isCompact, onStart }: StartWaveControlProps) {
  const label = getStartWaveLabel(hud);
  const rootStyle = [styles.root, isCompact && styles.compact];
  if (!label) return <View style={rootStyle} />;
  const isCountingDown = hud.waveStatus === 'countdown';
  return (
    <View pointerEvents="box-none" style={rootStyle}>
      <View
        accessible
        accessibilityLabel={getWavePreview(level, hud) ?? undefined}
        pointerEvents="none"
      >
        <TooltipPanel style={styles.preview}>
          {getWaveEnemies(level, hud).map(({ enemy, count }) => (
            <View key={enemy.id} style={styles.enemy}>
              <GameText isHud variant="small" tone="primary">
                {count}
              </GameText>
              <Image accessible={false} source={getEnemyArt(enemy.id)} style={styles.art} />
            </View>
          ))}
        </TooltipPanel>
      </View>
      <PrimaryButton
        label={isCountingDown ? `Wave ${hud.waveNumber}` : 'Start'}
        detail={isCountingDown ? `in ${hud.countdownSeconds}s, or now` : `wave ${hud.waveNumber}`}
        accessibilityLabel={label}
        onPress={onStart}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: 118, gap: spacing.xs },
  compact: { width: 92 },
  preview: {
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: spacing.sm,
    rowGap: 0,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  enemy: { flexDirection: 'row', alignItems: 'center' },
  art: { width: 24, height: 24 },
});
