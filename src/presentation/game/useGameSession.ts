import type { SkPicture } from '@shopify/react-native-skia';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useSharedValue, type SharedValue } from 'react-native-reanimated';

import { GameSession } from '@/application/GameSession';
import type { LevelDefinition } from '@/content/schemas/level';
import type { LevelResult } from '@/domain/progression';
import type { GameCommand } from '@/engine/commands';

import { createBattlePainter } from './battlePicture';
import { isSameHud, toHudState, type HudState } from './hud';

const MS_PER_SECOND = 1000;

interface GameSessionView {
  hud: HudState;
  /** Updated every frame without re-rendering React. */
  battlePicture: SharedValue<SkPicture>;
  dispatch: (command: GameCommand) => void;
}

/** Runs one attempt at a level for as long as the component is mounted. */
export function useGameSession(
  level: LevelDefinition,
  /** Called once when the level ends. Must be stable between renders. */
  onFinished: (result: LevelResult) => void,
): GameSessionView {
  const [session] = useState(() => new GameSession(level));
  const [paintBattle] = useState(createBattlePainter);
  const [firstPicture] = useState(() => paintBattle(session.getSnapshot()));
  const battlePicture = useSharedValue(firstPicture);
  const [hud, setHud] = useState(() => toHudState(session.getSnapshot()));

  const publishHud = useCallback(() => {
    const next = toHudState(session.getSnapshot());
    setHud((current) => (isSameHud(current, next) ? current : next));
  }, [session]);

  useEffect(() => {
    let previousTime: number | null = null;
    let request = requestAnimationFrame(function onFrame(time: number) {
      const delta = previousTime === null ? 0 : (time - previousTime) / MS_PER_SECOND;
      previousTime = time;
      const snapshot = session.advance(delta);
      battlePicture.set(paintBattle(snapshot));
      const result = session.takeResult();
      if (result) onFinished(result);
      const next = toHudState(snapshot);
      setHud((current) => (isSameHud(current, next) ? current : next));
      request = requestAnimationFrame(onFrame);
    });
    return () => cancelAnimationFrame(request);
  }, [session, paintBattle, battlePicture, onFinished]);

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

  return { hud, battlePicture, dispatch };
}
