import { useState } from 'react';

import { resetProgress } from '@/application/progress';
import { BodyText } from '@/presentation/components/BodyText';
import { ConfirmButton } from '@/presentation/components/ConfirmButton';
import { Screen } from '@/presentation/components/Screen';

type ResetStatus = 'idle' | 'working' | 'done' | 'failed';

const RESET_MESSAGES: Record<ResetStatus, string | null> = {
  idle: null,
  working: 'Deleting your progress…',
  done: 'Your progress was deleted. Only the first level is unlocked now.',
  failed: 'Your progress could not be deleted. Nothing was changed.',
};

export default function SettingsRoute() {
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
    <Screen title="Settings">
      {status !== 'working' && (
        <ConfirmButton
          label="Delete all progress"
          warning="This permanently deletes your stars, scores and unlocked levels. Progress is stored only on this device, so it cannot be recovered."
          confirmLabel="Delete progress"
          onConfirm={reset}
        />
      )}
      {message && <BodyText>{message}</BodyText>}
    </Screen>
  );
}
