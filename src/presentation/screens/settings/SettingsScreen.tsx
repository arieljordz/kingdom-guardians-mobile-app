import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { resetProgress } from '@/application/progress';
import { GameText } from '@/presentation/components/GameText';
import { SecondaryButton } from '@/presentation/components/buttons/SecondaryButton';
import { ConfirmDialog } from '@/presentation/components/feedback/ConfirmDialog';
import { Screen } from '@/presentation/components/layout/Screen';
import { FantasyPanel } from '@/presentation/components/panels/FantasyPanel';
import { SettingsForm } from '@/presentation/components/SettingsForm';
import { spacing } from '@/presentation/theme';

type ResetStatus = 'idle' | 'asking' | 'working' | 'done' | 'failed';

const RESET_MESSAGES: Partial<Record<ResetStatus, string>> = {
  working: 'Deleting your progress…',
  done: 'Your progress was deleted. Only the first level is unlocked now.',
  failed: 'Your progress could not be deleted. Nothing was changed.',
};

export function SettingsScreen() {
  const [status, setStatus] = useState<ResetStatus>('idle');
  const message = RESET_MESSAGES[status];

  const reset = () => {
    setStatus('working');
    resetProgress().then(
      () => setStatus('done'),
      (error: unknown) => {
        console.error('Could not reset progress', error);
        setStatus('failed');
      },
    );
  };

  return (
    <View style={styles.root}>
      <Screen title="Settings">
        <FantasyPanel>
          <SettingsForm />
        </FantasyPanel>
        <FantasyPanel contentStyle={styles.reset}>
          <View style={styles.text}>
            <GameText variant="cardTitle" tone="primary">
              Saved progress
            </GameText>
            <GameText variant="label" tone={status === 'failed' ? 'danger' : 'secondary'}>
              {message ?? 'Stars, scores and unlocked levels are stored only on this device.'}
            </GameText>
          </View>
          <SecondaryButton
            isDangerous
            label="Delete all progress"
            disabled={status === 'working'}
            onPress={() => setStatus('asking')}
          />
        </FantasyPanel>
      </Screen>
      {status === 'asking' && (
        <ConfirmDialog
          title="Delete all progress?"
          warning="This permanently deletes your stars, scores and unlocked levels. Your settings are kept. It cannot be undone."
          confirmLabel="Delete progress"
          onCancel={() => setStatus('idle')}
          onConfirm={reset}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  reset: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  text: { flex: 1, minWidth: 240 },
});
