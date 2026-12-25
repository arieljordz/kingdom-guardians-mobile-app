import { BodyText } from './BodyText';
import { Screen } from './Screen';

export function NotFound({ what }: { what: string }) {
  return (
    <Screen title={`${what} not found`}>
      <BodyText>Go back and choose another one.</BodyText>
    </Screen>
  );
}
