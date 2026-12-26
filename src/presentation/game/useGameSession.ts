import type { SkPicture } from '@shopify/react-native-skia';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';

import { playEventFeedback } from '@/application/audio';
import { GameSession, type EnemyLeak } from '@/application/GameSession';
import type { BattleResult } from '@/application/progress';
import type { EndlessResult } from '@/domain/endless';
import type { BattleDefinition } from '@/content/schemas/endless';
import type { GameCommand } from '@/engine/commands';
import { useBattlefieldStore } from '@/store/battlefieldStore';
import { useSettingsStore } from '@/store/settingsStore';

import { BattleActions } from './battleActions';
import type { BattleArt } from './battleArt';
import { createBattlePainter } from './battlePicture';
import { EffectLayer } from './effects';
import { isSameHud, toHudState, type HudState } from './hud';
import { getNotice } from './notices';
import { saveRunSoFar } from './useSaveResult';

const MS_PER_SECOND = 1000;

interface GameSessionView {
  hud: HudState;
  /** Updated every frame without re-rendering React. */
  battlePicture: SharedValue<SkPicture>;
  dispatch: (command: GameCommand) => void;
  /** Ends an endless run and shows its result. */
  endRun: () => void;
  /** How far the endless run is, or null in a level. */
  getRun: () => EndlessResult | null;
}

/** Runs one attempt at a level for as long as the component is mounted. */
export function useGameSession(
  level: BattleDefinition,
  art: BattleArt,
  /** Called once when the level ends. Must be stable between renders. */
  onFinished: (result: BattleResult, leaks: readonly EnemyLeak[]) => void,
): GameSessionView {
  const [session] = useState(() => new GameSession(level));
  const [actions] = useState(() => new BattleActions());
  const [paintBattle] = useState(() => createBattlePainter(art, actions));
  const [firstPicture] = useState(() =>
    paintBattle(session.getSnapshot(), [], { hasReducedEffects: false, isHeroSelected: false }),
  );
  const battlePicture = useSharedValue(firstPicture);
  const [hud, setHud] = useState(() => toHudState(session.getSnapshot()));

  const publishHud = useCallback(() => {
    const next = toHudState(session.getSnapshot());
    setHud((current) => (isSameHud(current, next) ? current : next));
  }, [session]);

  useEffect(() => {
    const effects = new EffectLayer();
    let previousTime: number | null = null;
    let request = requestAnimationFrame(function onFrame(time: number) {
      const delta = previousTime === null ? 0 : (time - previousTime) / MS_PER_SECOND;
      previousTime = time;
      const { snapshot, events } = session.advance(delta);
      const { hasReducedEffects } = useSettingsStore.getState().settings;
      const { selection, showNotice } = useBattlefieldStore.getState();
      playEventFeedback(events);
      actions.update(events, snapshot);
      if (!snapshot.isPaused) {
        effects.advance(delta);
        effects.add(
          events,
          hasReducedEffects,
          (towerId) => snapshot.towers.find((tower) => tower.id === towerId)?.position,
        );
      }
      const notice = getNotice(events, level);
      if (notice) showNotice(notice);
      battlePicture.set(
        paintBattle(snapshot, effects.active, {
          hasReducedEffects,
          isHeroSelected: selection?.type === 'hero',
        }),
      );
      const run = session.getRun();
      if (run && events.some(({ type }) => type === 'WaveCompleted')) void saveRunSoFar(run);
      const result = session.takeResult();
      if (result) onFinished(result, session.getLeaks());
      const next = toHudState(snapshot);
      setHud((current) => (isSameHud(current, next) ? current : next));
      request = requestAnimationFrame(onFrame);
    });
    return () => cancelAnimationFrame(request);
  }, [session, level, actions, paintBattle, battlePicture, onFinished]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') return;
      session.suspend();
      publishHud();
    });
    return () => subscription.remove();
  }, [session, publishHud]);

  const dispatch = useCallback(
    (command: GameCommand) => {
      session.dispatch(command);
      publishHud();
    },
    [session, publishHud],
  );

  const endRun = useCallback(() => session.endRun(), [session]);
  const getRun = useCallback(() => session.getRun(), [session]);

  return { hud, battlePicture, dispatch, endRun, getRun };
}
