import { useKeepAwake } from 'expo-keep-awake';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, BackHandler, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getCampaignOrder, getCatalog } from '@/content';
import type { BattleDefinition } from '@/content/schemas/endless';
import { getNextLevelId } from '@/domain/progression';
import type { Vec2 } from '@/engine/math/geometry';
import { GameText } from '@/presentation/components/GameText';
import { PrimaryButton } from '@/presentation/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/presentation/components/buttons/SecondaryButton';
import { FantasyPanel } from '@/presentation/components/panels/FantasyPanel';
import { colors, spacing } from '@/presentation/theme';
import { useBattlefieldStore } from '@/store/battlefieldStore';
import { useProgressStore } from '@/store/progressStore';
import { useSettingsStore } from '@/store/settingsStore';

import { useBattleArt, type BattleArt } from './battleArt';
import { BattlefieldCanvas } from './BattlefieldCanvas';
import { createBattleLayout, getContentRows } from './battleLayout';
import { getBuildOptions, getOpenPadIds } from './buildOptions';
import { GameHUD } from './GameHUD';
import { GameResultOverlay } from './GameResultOverlay';
import { createHint } from './notices';
import { PauseOverlay } from './PauseOverlay';
import { useGameSession } from './useGameSession';
import { saveRunSoFar, useSaveResult } from './useSaveResult';

export function GameScreen({ level }: { level: BattleDefinition }) {
  const router = useRouter();
  const [attempt, setAttempt] = useState(1);
  const isCompleted = useProgressStore((state) => state.levels.get(level.id)?.isCompleted ?? false);
  const [areTipsHidden, setAreTipsHidden] = useState(!level.hasTutorial || isCompleted);
  const { art, hasFailed, retry } = useBattleArt(level);

  if (!art) {
    return (
      <View style={[styles.root, styles.center]}>
        {hasFailed ? (
          <FantasyPanel contentStyle={styles.problem}>
            <GameText>The battlefield could not be loaded.</GameText>
            <PrimaryButton label="Try again" icon="restart" onPress={retry} />
            <SecondaryButton label="Leave" onPress={() => router.replace('/')} />
          </FantasyPanel>
        ) : (
          <>
            <ActivityIndicator
              accessibilityLabel="Loading"
              color={colors.accent.goldLight}
              size="large"
            />
            <GameText>Preparing {level.name}</GameText>
          </>
        )}
      </View>
    );
  }
  return (
    <GameAttempt
      key={`${level.id}-${attempt}`}
      level={level}
      art={art}
      onHideTips={areTipsHidden ? null : () => setAreTipsHidden(true)}
      onRestart={() => setAttempt((current) => current + 1)}
    />
  );
}

interface GameAttemptProps {
  level: BattleDefinition;
  art: BattleArt;
  /** Null when tutorial tips are off. */
  onHideTips: (() => void) | null;
  onRestart: () => void;
}

function GameAttempt({ level, art, onHideTips, onRestart }: GameAttemptProps) {
  const router = useRouter();
  const safeArea = useSafeAreaInsets();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [hasMovedHero, setHasMovedHero] = useState(false);
  const { finished, save, retrySave } = useSaveResult();
  const { hud, battlePicture, dispatch, endRun, getRun } = useGameSession(level, art, save);
  // The run is saved after every wave, so the results need the record from before it.
  const [previousRecord] = useState(() => useProgressStore.getState().endlessRecords.get(level.id));
  const { selection, select, showNotice, reset } = useBattlefieldStore();
  const hasReducedEffects = useSettingsStore((state) => state.settings.hasReducedEffects);
  const { top, right, bottom, left } = safeArea;
  const layout = useMemo(
    () => createBattleLayout(size, { top, right, bottom, left }, getContentRows(level)),
    [size, top, right, bottom, left, level],
  );
  const openPadIds = useMemo(
    () => getOpenPadIds(level.buildPads, hud.towers, selection),
    [level, hud.towers, selection],
  );

  useEffect(() => reset, [reset]);

  // Back opens or closes the pause menu, so a battle is never lost by accident.
  const { isPaused } = hud;
  const isFinished = finished !== null;
  useEffect(() => {
    if (isFinished) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      dispatch({ type: isPaused ? 'RESUME' : 'PAUSE' });
      return true;
    });
    return () => subscription.remove();
  }, [dispatch, isFinished, isPaused]);

  const build = (padId: string, towerDefinitionId: string) => {
    const pad = level.buildPads.find(({ id }) => id === padId);
    const option = getBuildOptions(getCatalog().towers, hud.gold, pad?.allowedTowerIds).find(
      ({ tower }) => tower.id === towerDefinitionId,
    );
    if (option && option.missingGold > 0) {
      showNotice(createHint(`Need ${option.missingGold} more gold for ${option.tower.name}`));
      return;
    }
    // The engine checks everything again and reports anything it refuses.
    dispatch({ type: 'BUILD_TOWER', padId, towerDefinitionId });
    select(null);
  };

  // Taps read the current selection, because a quick second tap can come before the next render.
  const handleTap = (position: Vec2, padId: string | null) => {
    const { selection } = useBattlefieldStore.getState();
    if (selection?.type === 'hero' && hud.hero.health > 0) {
      dispatch({ type: 'MOVE_HERO', destination: position });
      setHasMovedHero(true);
      select(null);
      return;
    }
    const hasTower = hud.towers.some((tower) => tower.padId === padId);
    if (selection?.type === 'tower' && padId !== null && !hasTower) {
      build(padId, selection.towerDefinitionId);
      return;
    }
    select(padId === null ? null : { type: 'pad', padId });
  };

  const handleChooseTower = (towerDefinitionId: string) => {
    const { selection } = useBattlefieldStore.getState();
    const isEmptyPad =
      selection?.type === 'pad' && !hud.towers.some((tower) => tower.padId === selection.padId);
    if (isEmptyPad) {
      build(selection.padId, towerDefinitionId);
      return;
    }
    const isSame = selection?.type === 'tower' && selection.towerDefinitionId === towerDefinitionId;
    select(isSame ? null : { type: 'tower', towerDefinitionId });
  };

  const goToCampaign = () => (router.canGoBack() ? router.back() : router.replace('/campaign'));
  const restartFromPause = () => {
    const run = getRun();
    if (run) void saveRunSoFar(run).then(onRestart);
    else onRestart();
  };
  const nextLevelId = getNextLevelId(getCampaignOrder(), level.id);

  const handleLayout = useCallback(
    ({ nativeEvent }: { nativeEvent: { layout: { width: number; height: number } } }) => {
      const { width, height } = nativeEvent.layout;
      setSize({ width, height });
    },
    [],
  );

  return (
    <View
      style={[styles.root, { backgroundColor: colors.battlefield.terrain[level.terrain].ground }]}
      onLayout={handleLayout}
    >
      {!isPaused && !isFinished && <KeepScreenOn />}
      {layout && (
        <>
          <BattlefieldCanvas
            level={level}
            art={art}
            size={size}
            viewport={layout.viewport}
            battlePicture={battlePicture}
            towers={hud.towers}
            selectedPadId={selection?.type === 'pad' ? selection.padId : null}
            openPadIds={openPadIds}
            hasReducedEffects={hasReducedEffects}
            onTap={handleTap}
          />
          <GameHUD
            level={level}
            hud={hud}
            layout={layout}
            hasMovedHero={hasMovedHero}
            dispatch={dispatch}
            onChooseTower={handleChooseTower}
            hasTips={onHideTips !== null}
          />
        </>
      )}
      {finished && (
        <GameResultOverlay
          level={level}
          finished={finished}
          previousRecord={previousRecord}
          onRetrySave={retrySave}
          onNextLevel={
            nextLevelId
              ? () =>
                  router.replace({
                    pathname: '/briefing/[levelId]',
                    params: { levelId: nextLevelId },
                  })
              : null
          }
          onRestart={onRestart}
          onLeave={goToCampaign}
        />
      )}
      {!finished && hud.isPaused && (
        <PauseOverlay
          levelName={level.name}
          onHideTips={onHideTips}
          completedWaves={level.endless ? hud.waveNumber - 1 : null}
          onResume={() => dispatch({ type: 'RESUME' })}
          onRestart={restartFromPause}
          onLeave={level.endless ? endRun : () => router.dismissTo('/')}
        />
      )}
    </View>
  );
}

/** Players may watch a whole wave without touching the screen. */
function KeepScreenOn() {
  useKeepAwake();
  return null;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.background.deep,
  },
  problem: { gap: spacing.md },
});
