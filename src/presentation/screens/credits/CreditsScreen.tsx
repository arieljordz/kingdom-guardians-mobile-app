import Constants from 'expo-constants';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { GameText } from '@/presentation/components/GameText';
import { SecondaryButton } from '@/presentation/components/buttons/SecondaryButton';
import { Screen } from '@/presentation/components/layout/Screen';
import { FantasyPanel } from '@/presentation/components/panels/FantasyPanel';
import { spacing } from '@/presentation/theme';

import licenses from '../../../../assets/licenses.json';

export function CreditsScreen() {
  const [areLicensesShown, setAreLicensesShown] = useState(false);
  return (
    <Screen title="Credits">
      <FantasyPanel tone="parchment" contentStyle={styles.section}>
        <GameText variant="panelTitle" tone="onParchment">
          Kingdom Guardians {Constants.expoConfig?.version ?? ''}
        </GameText>
        <GameText tone="onParchment">The art, music and sounds were made for this game.</GameText>
        <GameText tone="onParchment">
          The lettering is Grenze Gotisch and Signika, used under the SIL Open Font License.
        </GameText>
        <GameText tone="onParchment">
          The game works offline. It has no ads, accounts or tracking, and your progress stays on
          this device.
        </GameText>
      </FantasyPanel>
      <SecondaryButton
        label={areLicensesShown ? 'Hide open-source licenses' : 'Show open-source licenses'}
        onPress={() => setAreLicensesShown(!areLicensesShown)}
      />
      {areLicensesShown && (
        <FantasyPanel contentStyle={styles.section}>
          {licenses.map(({ packages, text }) => (
            <GameText key={packages[0]} variant="label">
              {packages.join(', ')}
              {'\n\n'}
              {text}
            </GameText>
          ))}
        </FantasyPanel>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ section: { gap: spacing.md } });
