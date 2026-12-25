import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getCatalog } from '@/content';
import type { LevelDefinition } from '@/content/schemas/level';
import { GameButton } from '@/presentation/components/GameButton';
import { colors, spacing } from '@/presentation/theme/theme';
import { useBattlefieldStore } from '@/store/battlefieldStore';

import { Battlefield } from './Battlefield';
import { getBuildOptions } from './buildOptions';
import { BuildPanel } from './BuildPanel';
import { GameOverlay } from './GameOverlay';
import { getStartWaveLabel } from './hud';
import { TowerPanel } from './TowerPanel';
import { useGameSession } from './useGameSession';

export function GameScreen({ level }: { level: LevelDefinition }) {
  const [attempt, setAttempt] = useState(1);
  return (
    <GameAttempt
      key={`${level.id}-${attempt}`}
      level={level}
      onRestart={() => setAttempt((current) => current + 1)}
    />
  );
}

function GameAttempt({ level, onRestart }: { level: LevelDefinition; onRestart: () => void }) {
  const router = useRouter();
  const { hud, battlePicture, dispatch } = useGameSession(level);
  const selectedPadId = useBattlefieldStore((state) => state.selectedPadId);
  const selectPad = useBattlefieldStore((state) => state.selectPad);
  const selectedPad = level.buildPads.find((pad) => pad.id === selectedPadId);
  const selectedTower = hud.towers.find((tower) => tower.padId === selectedPadId);
  const { towers } = getCatalog();
  const startWaveLabel = getStartWaveLabel(hud);

  useEffect(() => () => selectPad(null), [selectPad]);

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.hud}>
        <GameButton label="Pause" variant="secondary" onPress={() => dispatch({ type: 'PAUSE' })} />
        <GameButton
          label={`Speed ${hud.speed}x`}
          variant="secondary"
          onPress={() => dispatch({ type: 'SET_SPEED', speed: hud.speed === 1 ? 2 : 1 })}
        />
        <Text style={styles.stat}>
          Wave {hud.waveNumber}/{hud.totalWaves}
        </Text>
        <Text style={styles.stat}>Enemies {hud.enemiesRemaining}</Text>
        <View style={styles.spacer} />
        <Text style={styles.stat}>Gold {hud.gold}</Text>
        <Text style={styles.stat}>Lives {hud.lives}</Text>
      </View>
      <View style={styles.field}>
        <Battlefield
          level={level}
          battlePicture={battlePicture}
          towers={hud.towers}
          selectedPadId={selectedPadId}
          onSelectPad={selectPad}
        />
        <View pointerEvents="box-none" style={styles.controls}>
          {selectedPad && !selectedTower && (
            <BuildPanel
              options={getBuildOptions(towers, hud.gold, selectedPad.allowedTowerIds)}
              onBuild={(towerDefinitionId) =>
                dispatch({ type: 'BUILD_TOWER', padId: selectedPad.id, towerDefinitionId })
              }
            />
          )}
          {selectedTower && (
            <TowerPanel
              name={
                towers.find((tower) => tower.id === selectedTower.definitionId)?.name ?? 'Tower'
              }
              tower={selectedTower}
              onSetTargeting={(targeting) =>
                dispatch({ type: 'SET_TOWER_TARGETING', towerId: selectedTower.id, targeting })
              }
            />
          )}
          <View pointerEvents="none" style={styles.spacer} />
          {startWaveLabel && (
            <GameButton label={startWaveLabel} onPress={() => dispatch({ type: 'START_WAVE' })} />
          )}
        </View>
      </View>
      <GameOverlay
        hud={hud}
        onResume={() => dispatch({ type: 'RESUME' })}
        onRestart={onRestart}
        onLeave={leave}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  hud: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.sm },
  spacer: { flex: 1 },
  stat: { color: colors.text, fontSize: 16, fontWeight: '700' },
  field: { flex: 1 },
  controls: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
});
