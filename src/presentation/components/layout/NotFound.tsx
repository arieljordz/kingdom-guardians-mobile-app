import { GameText } from '@/presentation/components/GameText';
import { FantasyPanel } from '@/presentation/components/panels/FantasyPanel';

import { Screen } from './Screen';

export function NotFound({ what }: { what: string }) {
  return (
    <Screen title={`${what} not found`}>
      <FantasyPanel>
        <GameText>Go back and choose another one.</GameText>
      </FantasyPanel>
    </Screen>
  );
}
