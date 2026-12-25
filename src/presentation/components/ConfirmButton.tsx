import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/presentation/theme/theme';

import { BodyText } from './BodyText';
import { GameButton } from './GameButton';

interface ConfirmButtonProps {
  label: string;
  warning: string;
  confirmLabel: string;
  onConfirm: () => void;
}

/** Asks for confirmation before something that cannot be undone. */
export function ConfirmButton({ label, warning, confirmLabel, onConfirm }: ConfirmButtonProps) {
  const [isAsking, setIsAsking] = useState(false);
  if (!isAsking) {
    return <GameButton label={label} variant="secondary" onPress={() => setIsAsking(true)} />;
  }
  return (
    <View style={styles.root}>
      <BodyText>{warning}</BodyText>
      <View style={styles.actions}>
        <GameButton label="Cancel" onPress={() => setIsAsking(false)} />
        <GameButton
          label={confirmLabel}
          variant="secondary"
          onPress={() => {
            setIsAsking(false);
            onConfirm();
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
