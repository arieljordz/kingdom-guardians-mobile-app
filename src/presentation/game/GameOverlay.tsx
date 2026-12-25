import { StyleSheet, Text, View } from 'react-native';

import { GameButton } from '@/presentation/components/GameButton';
import { colors, spacing } from '@/presentation/theme/theme';

import type { HudState } from './hud';

interface GameOverlayProps {
  hud: HudState;
  onResume: () => void;
  onRestart: () => void;
  onLeave: () => void;
}

function getMessage(hud: HudState): { title: string; detail: string } | null {
  if (hud.phase === 'victory') {
    return { title: 'Victory', detail: `The road is safe. Lives left: ${hud.lives}` };
  }
  if (hud.phase === 'defeat') {
    return { title: 'Defeat', detail: `The kingdom fell on wave ${hud.waveNumber}.` };
  }
  return hud.isPaused ? { title: 'Paused', detail: 'The battle is waiting for you.' } : null;
}

export function GameOverlay({ hud, onResume, onRestart, onLeave }: GameOverlayProps) {
  const message = getMessage(hud);
  if (!message) return null;
  const canResume = hud.phase === 'ready' || hud.phase === 'playing';

  return (
    <View accessibilityViewIsModal style={styles.backdrop}>
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.title}>
          {message.title}
        </Text>
        <Text style={styles.detail}>{message.detail}</Text>
        <View style={styles.actions}>
          {canResume && <GameButton label="Resume" onPress={onResume} />}
          <GameButton
            label="Restart"
            variant={canResume ? 'secondary' : 'primary'}
            onPress={onRestart}
          />
          <GameButton label="Leave" variant="secondary" onPress={onLeave} />
        </View>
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
  detail: { color: colors.textMuted, fontSize: 16, textAlign: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
});
