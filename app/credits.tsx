import Constants from 'expo-constants';
import { useState } from 'react';

import { BodyText } from '@/presentation/components/BodyText';
import { GameButton } from '@/presentation/components/GameButton';
import { Screen } from '@/presentation/components/Screen';

import licenses from '../assets/licenses.json';

export default function CreditsRoute() {
  const [areLicensesShown, setAreLicensesShown] = useState(false);
  return (
    <Screen title="Credits">
      <BodyText>Kingdom Guardians, version {Constants.expoConfig?.version ?? 'unknown'}</BodyText>
      <BodyText>The art, music and sounds were made for this game.</BodyText>
      <BodyText>
        Kingdom Guardians works offline. It has no ads, accounts or tracking, and your progress
        stays on this device.
      </BodyText>
      <GameButton
        label={areLicensesShown ? 'Hide open-source licenses' : 'Show open-source licenses'}
        variant="secondary"
        onPress={() => setAreLicensesShown(!areLicensesShown)}
      />
      {areLicensesShown &&
        licenses.map(({ packages, text }) => (
          <BodyText key={packages[0]}>
            {packages.join(', ')}
            {'\n\n'}
            {text}
          </BodyText>
        ))}
    </Screen>
  );
}
