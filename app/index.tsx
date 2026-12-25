import { useRouter } from 'expo-router';

import { BodyText } from '@/presentation/components/BodyText';
import { GameButton } from '@/presentation/components/GameButton';
import { Screen } from '@/presentation/components/Screen';

export default function MainMenuRoute() {
  const router = useRouter();
  return (
    <Screen title="Kingdom Guardians" showBack={false}>
      <BodyText>Build your defenses and hold the road.</BodyText>
      <GameButton label="Campaign" onPress={() => router.push('/campaign')} />
      <GameButton label="Settings" variant="secondary" onPress={() => router.push('/settings')} />
      <GameButton label="Credits" variant="secondary" onPress={() => router.push('/credits')} />
    </Screen>
  );
}
