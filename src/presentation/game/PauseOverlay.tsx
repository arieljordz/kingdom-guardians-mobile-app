import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { GameText } from '@/presentation/components/GameText';
import { PrimaryButton } from '@/presentation/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/presentation/components/buttons/SecondaryButton';
import { ConfirmDialog } from '@/presentation/components/feedback/ConfirmDialog';
import { ModalPanel } from '@/presentation/components/panels/ModalPanel';
import { SettingsForm } from '@/presentation/components/SettingsForm';
import { spacing } from '@/presentation/theme';

interface PauseOverlayProps {
  levelName: string;
  /** Null when tutorial tips are off. */
  onHideTips: (() => void) | null;
  /** Waves completed in an endless run, or null in a level. */
  completedWaves: number | null;
  onResume: () => void;
  onRestart: () => void;
  onLeave: () => void;
}

type PauseView = 'menu' | 'settings' | 'restart' | 'leave';

/** The battle stands still for as long as this is open. */
export function PauseOverlay({
  levelName,
  onHideTips,
  completedWaves,
  onResume,
  onRestart,
  onLeave,
}: PauseOverlayProps) {
  const [view, setView] = useState<PauseView>('menu');
  const showMenu = () => setView('menu');

  if (view === 'settings') {
    return (
      <ModalPanel
        title="Settings"
        width={520}
        footer={<PrimaryButton label="Done" icon="check" onPress={showMenu} />}
      >
        <SettingsForm />
      </ModalPanel>
    );
  }
  if ((view === 'restart' || view === 'leave') && completedWaves !== null) {
    const isRestart = view === 'restart';
    const waves =
      completedWaves === 1 ? '1 completed wave counts' : `${completedWaves} completed waves count`;
    return (
      <ConfirmDialog
        title={isRestart ? 'Start a new run?' : 'End this run?'}
        warning={`This run ends here. Its ${waves} for your record.`}
        cancelLabel="Keep playing"
        confirmLabel={isRestart ? 'New run' : 'End run'}
        onCancel={showMenu}
        onConfirm={isRestart ? onRestart : onLeave}
      />
    );
  }
  if (view === 'restart' || view === 'leave') {
    const isRestart = view === 'restart';
    return (
      <ConfirmDialog
        title={isRestart ? 'Restart this level?' : 'Leave the battle?'}
        warning="Your progress in this battle will be lost."
        cancelLabel="Keep playing"
        confirmLabel={isRestart ? 'Restart' : 'Leave'}
        onCancel={showMenu}
        onConfirm={isRestart ? onRestart : onLeave}
      />
    );
  }
  return (
    <ModalPanel title="Paused" width={460}>
      <GameText align="center">{levelName}</GameText>
      <View style={styles.actions}>
        <PrimaryButton label="Resume" icon="play" onPress={onResume} />
        <View style={styles.pair}>
          <SecondaryButton
            label={completedWaves === null ? 'Restart level' : 'New run'}
            icon="restart"
            containerStyle={styles.half}
            onPress={() => setView('restart')}
          />
          <SecondaryButton
            label="Settings"
            icon="settings"
            containerStyle={styles.half}
            onPress={() => setView('settings')}
          />
        </View>
        <View style={styles.pair}>
          {onHideTips && (
            <SecondaryButton
              label="Hide tips"
              icon="close"
              containerStyle={styles.half}
              onPress={onHideTips}
            />
          )}
          <SecondaryButton
            label={completedWaves === null ? 'Main menu' : 'End run'}
            icon={completedWaves === null ? 'home' : 'crown'}
            containerStyle={styles.half}
            onPress={() => setView('leave')}
          />
        </View>
      </View>
    </ModalPanel>
  );
}

const styles = StyleSheet.create({
  actions: { gap: spacing.sm },
  pair: { flexDirection: 'row', gap: spacing.sm },
  half: { flex: 1 },
});
