import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { updateSettings } from '@/application/settings';
import { GameButton } from '@/presentation/components/GameButton';
import { describeStars, formatStars } from '@/presentation/components/stars';
import { colors, spacing } from '@/presentation/theme/theme';

import { useSettingsStore } from '@/store/settingsStore';

import type { FinishedLevel } from './useSaveResult';

interface PauseOverlayProps {
  onResume: () => void;
  onRestart: () => void;
  onLeave: () => void;
}

export function PauseOverlay({ onResume, onRestart, onLeave }: PauseOverlayProps) {
  const settings = useSettingsStore((state) => state.settings);
  return (
    <Overlay title="Paused">
      <Text style={styles.detail}>The battle is waiting for you.</Text>
      <View style={styles.actions}>
        <GameButton label="Resume" onPress={onResume} />
        <GameButton label="Restart" variant="secondary" onPress={onRestart} />
        <GameButton label="Leave" variant="secondary" onPress={onLeave} />
      </View>
      <View style={styles.actions}>
        <GameButton
          label={`Music: ${settings.isMusicEnabled ? 'On' : 'Off'}`}
          variant="secondary"
          onPress={() => void updateSettings({ isMusicEnabled: !settings.isMusicEnabled })}
        />
        <GameButton
          label={`Sound: ${settings.isSfxEnabled ? 'On' : 'Off'}`}
          variant="secondary"
          onPress={() => void updateSettings({ isSfxEnabled: !settings.isSfxEnabled })}
        />
      </View>
    </Overlay>
  );
}

interface ResultOverlayProps {
  finished: FinishedLevel;
  nextLevelName: string | undefined;
  onRetrySave: () => void;
  onNextLevel: () => void;
  onRestart: () => void;
  onLeave: () => void;
}

export function ResultOverlay({
  finished: { result, saveStatus },
  nextLevelName,
  onRetrySave,
  onNextLevel,
  onRestart,
  onLeave,
}: ResultOverlayProps) {
  const isVictory = result.outcome === 'victory';
  const canContinue = isVictory && nextLevelName !== undefined;

  return (
    <Overlay title={isVictory ? 'Victory' : 'Defeat'}>
      {isVictory ? (
        <>
          <Text accessibilityLabel={describeStars(result.stars)} style={styles.stars}>
            {formatStars(result.stars)}
          </Text>
          <Text style={styles.detail}>
            Score {result.score} · Lives left {result.livesRemaining}
          </Text>
          {canContinue && <Text style={styles.detail}>Next level: {nextLevelName}</Text>}
        </>
      ) : (
        <Text style={styles.detail}>The kingdom fell. Try different towers.</Text>
      )}
      {saveStatus === 'saving' && <Text style={styles.detail}>Saving…</Text>}
      {saveStatus === 'failed' && (
        <View accessibilityRole="alert" style={styles.actions}>
          <Text style={styles.detail}>Your result could not be saved.</Text>
          <GameButton label="Save again" onPress={onRetrySave} />
        </View>
      )}
      <View style={styles.actions}>
        {canContinue && (
          <GameButton label="Next level" disabled={saveStatus !== 'saved'} onPress={onNextLevel} />
        )}
        <GameButton
          label={isVictory ? 'Play again' : 'Try again'}
          variant={canContinue ? 'secondary' : 'primary'}
          onPress={onRestart}
        />
        <GameButton label="Leave" variant="secondary" onPress={onLeave} />
      </View>
    </Overlay>
  );
}

function Overlay({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View accessibilityViewIsModal style={styles.backdrop}>
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  title: { color: colors.text, fontSize: 26, fontWeight: '800', textAlign: 'center' },
  stars: { color: colors.accent, fontSize: 40, textAlign: 'center' },
  detail: { color: colors.textMuted, fontSize: 16, textAlign: 'center' },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
});
