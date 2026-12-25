import { useKeepAwake } from 'expo-keep-awake';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { findLevel, getCampaignOrder, getCatalog } from '@/content';
import type { LevelDefinition } from '@/content/schemas/level';
import { getNextLevelId } from '@/domain/progression';
import type { GameCommand } from '@/engine/commands';
import type { Vec2 } from '@/engine/math/geometry';
import { GameButton } from '@/presentation/components/GameButton';
import { colors, MAX_HUD_FONT_SCALE, MIN_TOUCH_SIZE, spacing } from '@/presentation/theme/theme';
import { useBattlefieldStore } from '@/store/battlefieldStore';
import { useProgressStore } from '@/store/progressStore';

import { Battlefield } from './Battlefield';
import { getBuildOptions } from './buildOptions';
import { BuildPanel } from './BuildPanel';
import { PauseOverlay, ResultOverlay } from './GameOverlay';
import { HeroControls } from './HeroControls';
import { getStartWaveLabel, type HudState } from './hud';
import { TipBanner } from './TipBanner';
import { getBossTip, getTutorialTip, getWavePreview } from './tips';
import { TowerPanel } from './TowerPanel';
import { useGameSession } from './useGameSession';
import { useSaveResult } from './useSaveResult';

/** Pads below this height get their panel at the top, so the panel never covers the pad. */
const LOWER_HALF = 0.5;

export function GameScreen({ level }: { level: LevelDefinition }) {
  const [attempt, setAttempt] = useState(1);
  const isCompleted = useProgressStore((state) => state.levels.get(level.id)?.isCompleted ?? false);
  const [areTipsHidden, setAreTipsHidden] = useState(!level.hasTutorial || isCompleted);
  return (
    <GameAttempt
      key={`${level.id}-${attempt}`}
      level={level}
      onHideTips={areTipsHidden ? null : () => setAreTipsHidden(true)}
      onRestart={() => setAttempt((current) => current + 1)}
    />
  );
}

interface GameAttemptProps {
  level: LevelDefinition;
  /** Null when tutorial tips are off. */
  onHideTips: (() => void) | null;
  onRestart: () => void;
}

function GameAttempt({ level, onHideTips, onRestart }: GameAttemptProps) {
  const router = useRouter();
  const { finished, save } = useSaveResult();
  const { hud, battlePicture, dispatch } = useGameSession(level, save);
  const nextLevelId = getNextLevelId(getCampaignOrder(), level.id);
  const selection = useBattlefieldStore((state) => state.selection);
  const select = useBattlefieldStore((state) => state.select);
  const isHeroSelected = selection?.type === 'hero' && hud.hero.health > 0;
  const selectedPadId = selection?.type === 'pad' ? selection.padId : null;
  const hero = getCatalog().heroes.find(({ id }) => id === level.hero.heroId);
  const startWaveLabel = getStartWaveLabel(hud);
  const [hasMovedHero, setHasMovedHero] = useState(false);
  const isWide = useWindowDimensions().width >= WIDE_SCREEN;

  const bossTip = getBossTip(hud);
  const tutorialTip = onHideTips ? getTutorialTip({ hud, selection, hasMovedHero }) : null;
  const selectedPad = level.buildPads.find(({ id }) => id === selectedPadId);
  const isPanelAtTop = selectedPad !== undefined && selectedPad.position.y > LOWER_HALF;

  useEffect(() => () => select(null), [select]);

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

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const handleTap = (position: Vec2, padId: string | null) => {
    if (isHeroSelected) {
      dispatch({ type: 'MOVE_HERO', destination: position });
      setHasMovedHero(true);
      select(null);
      return;
    }
    select(padId === null ? null : { type: 'pad', padId });
  };

  return (
    <SafeAreaView style={styles.root}>
      {!isPaused && !isFinished && <KeepScreenOn />}
      <TopBar hud={hud} dispatch={dispatch} />
      <View style={styles.main}>
        <View style={styles.field}>
          <Battlefield
            level={level}
            battlePicture={battlePicture}
            towers={hud.towers}
            selectedPadId={selectedPadId}
            onTap={handleTap}
          />
          {selectedPadId !== null && (
            <PadControls level={level} padId={selectedPadId} hud={hud} dispatch={dispatch} />
          )}
          <TipBanner
            tip={bossTip ?? tutorialTip}
            preview={selectedPad ? null : getWavePreview(level, hud)}
            isUrgent={bossTip !== null}
            placement={isPanelAtTop ? 'bottom' : 'top'}
            onHideTips={tutorialTip && !bossTip ? onHideTips : null}
          />
        </View>
        <ScrollView
          style={[styles.sidebar, isWide && styles.wideSidebar]}
          contentContainerStyle={styles.sidebarContent}
        >
          <View style={styles.startWave}>
            {startWaveLabel && (
              <GameButton label={startWaveLabel} onPress={() => dispatch({ type: 'START_WAVE' })} />
            )}
          </View>
          {hero && (
            <HeroControls
              definition={hero}
              hero={hud.hero}
              canMove={level.hero.canMove}
              isSelected={isHeroSelected}
              onToggleSelected={() => select(isHeroSelected ? null : { type: 'hero' })}
              onUseAbility={(abilityId) => dispatch({ type: 'ACTIVATE_HERO_ABILITY', abilityId })}
            />
          )}
        </ScrollView>
      </View>
      {finished && (
        <ResultOverlay
          finished={finished}
          nextLevelName={nextLevelId ? findLevel(nextLevelId)?.name : undefined}
          onRetrySave={() => save(finished.result)}
          onNextLevel={() => {
            if (!nextLevelId) return;
            router.replace({ pathname: '/briefing/[levelId]', params: { levelId: nextLevelId } });
          }}
          onRestart={onRestart}
          onLeave={leave}
        />
      )}
      {!finished && hud.isPaused && (
        <PauseOverlay
          onResume={() => dispatch({ type: 'RESUME' })}
          onRestart={onRestart}
          onLeave={leave}
        />
      )}
    </SafeAreaView>
  );
}

/** Players may watch a whole wave without touching the screen. */
function KeepScreenOn() {
  useKeepAwake();
  return null;
}

interface ControlProps {
  hud: HudState;
  dispatch: (command: GameCommand) => void;
}

function TopBar({ hud, dispatch }: ControlProps) {
  return (
    <View style={styles.topBar}>
      <GameButton label="Pause" variant="secondary" onPress={() => dispatch({ type: 'PAUSE' })} />
      <GameButton
        label={`Speed ${hud.speed}x`}
        variant="secondary"
        onPress={() => dispatch({ type: 'SET_SPEED', speed: hud.speed === 1 ? 2 : 1 })}
      />
      <Text maxFontSizeMultiplier={MAX_HUD_FONT_SCALE} style={styles.stat}>
        Wave {hud.waveNumber}/{hud.totalWaves}
      </Text>
      <Text maxFontSizeMultiplier={MAX_HUD_FONT_SCALE} style={styles.stat}>
        Enemies {hud.enemiesRemaining}
      </Text>
      <View style={styles.spacer} />
      <Text maxFontSizeMultiplier={MAX_HUD_FONT_SCALE} style={styles.stat}>
        Gold {hud.gold}
      </Text>
      <Text maxFontSizeMultiplier={MAX_HUD_FONT_SCALE} style={styles.stat}>
        Lives {hud.lives}
      </Text>
    </View>
  );
}

interface PadControlsProps extends ControlProps {
  level: LevelDefinition;
  padId: string;
}

/** Build choices for an empty pad, or the controls of the tower standing on it. */
function PadControls({ level, padId, hud, dispatch }: PadControlsProps) {
  const pad = level.buildPads.find(({ id }) => id === padId);
  if (!pad) return null;
  const { towers } = getCatalog();
  const tower = hud.towers.find((candidate) => candidate.padId === padId);
  const placement = pad.position.y > LOWER_HALF ? styles.panelTop : styles.panelBottom;

  return (
    <View pointerEvents="box-none" style={[styles.panel, placement]}>
      {tower ? (
        <TowerPanel
          key={tower.id}
          name={towers.find(({ id }) => id === tower.definitionId)?.name ?? 'Tower'}
          tower={tower}
          gold={hud.gold}
          onUpgrade={() => dispatch({ type: 'UPGRADE_TOWER', towerId: tower.id })}
          onSell={() => dispatch({ type: 'SELL_TOWER', towerId: tower.id })}
          onSetTargeting={(targeting) =>
            dispatch({ type: 'SET_TOWER_TARGETING', towerId: tower.id, targeting })
          }
        />
      ) : (
        <BuildPanel
          options={getBuildOptions(towers, hud.gold, pad.allowedTowerIds)}
          onBuild={(towerDefinitionId) =>
            dispatch({ type: 'BUILD_TOWER', padId, towerDefinitionId })
          }
        />
      )}
    </View>
  );
}

const SIDEBAR_WIDTH = 104;
const WIDE_SIDEBAR_WIDTH = 150;
/** Tablets and other screens with room for larger side controls. */
const WIDE_SCREEN = 1000;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.sm },
  spacer: { flex: 1 },
  stat: { color: colors.text, fontSize: 16, fontWeight: '700' },
  main: { flex: 1, flexDirection: 'row' },
  field: { flex: 1 },
  sidebar: { width: SIDEBAR_WIDTH, flexGrow: 0, flexShrink: 0 },
  wideSidebar: { width: WIDE_SIDEBAR_WIDTH },
  sidebarContent: {
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
  },
  startWave: { minHeight: MIN_TOUCH_SIZE },
  panel: { position: 'absolute', left: spacing.sm, right: spacing.sm, flexDirection: 'row' },
  panelTop: { top: spacing.sm },
  panelBottom: { bottom: spacing.sm },
});
