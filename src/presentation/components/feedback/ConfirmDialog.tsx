import { GameText } from '@/presentation/components/GameText';
import { PrimaryButton } from '@/presentation/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/presentation/components/buttons/SecondaryButton';
import { ModalPanel } from '@/presentation/components/panels/ModalPanel';

interface ConfirmDialogProps {
  title: string;
  warning: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Asks before something that cannot be undone. The safe choice is the prominent one. */
export function ConfirmDialog({
  title,
  warning,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <ModalPanel
      title={title}
      footer={
        <>
          <PrimaryButton label={cancelLabel} onPress={onCancel} />
          <SecondaryButton isDangerous label={confirmLabel} onPress={onConfirm} />
        </>
      }
    >
      <GameText align="center">{warning}</GameText>
    </ModalPanel>
  );
}
