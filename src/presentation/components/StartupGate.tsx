import { useFonts } from 'expo-font';
import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { eraseSaveData, startApp } from '@/application/startApp';
import { backgrounds, colors, emblem, enter, exit, fontFiles, spacing } from '@/presentation/theme';

import { PrimaryButton } from './buttons/PrimaryButton';
import { SecondaryButton } from './buttons/SecondaryButton';
import { ConfirmDialog } from './feedback/ConfirmDialog';
import { GameText } from './GameText';
import { FantasyPanel } from './panels/FantasyPanel';

type StartupState = 'loading' | 'ready' | 'failed';

/** The splash screen. It covers the app until the saved progress and fonts are loaded. */
export function StartupGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StartupState>('loading');
  const [attempt, setAttempt] = useState(0);
  const [areFontsLoaded, fontError] = useFonts(fontFiles);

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

  useEffect(() => {
    if (fontError) console.warn('Could not load the fonts. Using the system font.', fontError);
  }, [fontError]);

  const retry = () => {
    setState('loading');
    setAttempt((current) => current + 1);
  };

  const eraseAndRetry = () => {
    setState('loading');
    eraseSaveData().then(retry, (error: unknown) => {
      console.error('Could not erase the save data', error);
      setState('failed');
    });
  };

  const isReady = state === 'ready' && (areFontsLoaded || fontError !== null);
  return (
    <View style={styles.root}>
      {isReady && children}
      {!isReady && (
        <Animated.View exiting={exit.slowFade} style={styles.splash}>
          <Image accessible={false} source={backgrounds.mainMenu} style={styles.background} />
          <View style={styles.dim} />
          {state === 'failed' ? (
            <StartupProblem onRetry={retry} onErase={eraseAndRetry} />
          ) : (
            <Animated.View entering={enter.slowFade} style={styles.center}>
              <Image accessible={false} source={emblem} style={styles.emblem} />
              {areFontsLoaded && (
                <GameText isOnArt variant="gameTitle" tone="gold" align="center">
                  Kingdom Guardians
                </GameText>
              )}
              <ActivityIndicator
                accessibilityLabel="Loading"
                color={colors.accent.goldLight}
                size="large"
              />
            </Animated.View>
          )}
        </Animated.View>
      )}
    </View>
  );
}

function StartupProblem({ onRetry, onErase }: { onRetry: () => void; onErase: () => void }) {
  const [isConfirming, setIsConfirming] = useState(false);
  return (
    <>
      <SafeAreaView style={styles.center}>
        <FantasyPanel style={styles.problem} contentStyle={styles.problemContent}>
          <GameText variant="panelTitle" tone="gold">
            Your progress did not load
          </GameText>
          <GameText>Try again first. If it keeps failing, you can start over.</GameText>
          <View style={styles.actions}>
            <PrimaryButton label="Try again" icon="restart" onPress={onRetry} />
            <SecondaryButton label="Start over" onPress={() => setIsConfirming(true)} />
          </View>
        </FantasyPanel>
      </SafeAreaView>
      {isConfirming && (
        <ConfirmDialog
          title="Start over?"
          warning="This permanently deletes all saved progress on this device. It cannot be recovered."
          confirmLabel="Delete progress"
          onCancel={() => setIsConfirming(false)}
          onConfirm={onErase}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background.deep },
  splash: { ...StyleSheet.absoluteFill, backgroundColor: colors.background.deep },
  background: { position: 'absolute', width: '100%', height: '100%', resizeMode: 'cover' },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: colors.background.veil },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  emblem: { width: 190, height: 130 },
  problem: { maxWidth: 480, margin: spacing.lg },
  problemContent: { gap: spacing.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
