import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { startApp } from '@/application/startApp';
import { colors, spacing } from '@/presentation/theme/theme';

import { BodyText } from './BodyText';
import { GameButton } from './GameButton';

type StartupState = 'loading' | 'ready' | 'failed';

export function StartupGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StartupState>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    startApp().then(
      () => isCurrent && setState('ready'),
      (error: unknown) => {
        console.error('Startup failed', error);
        if (isCurrent) setState('failed');
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  if (state === 'ready') return children;

  const retry = () => {
    setState('loading');
    setAttempt((current) => current + 1);
  };

  return (
    <View style={styles.root}>
      {state === 'loading' ? (
        <ActivityIndicator accessibilityLabel="Loading" color={colors.accent} size="large" />
      ) : (
        <>
          <BodyText>The game could not load its data.</BodyText>
          <GameButton label="Try again" onPress={retry} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
  },
});
