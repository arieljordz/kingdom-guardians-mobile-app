import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { LevelDefinition } from '@/content/schemas/level';
import { GameButton } from '@/presentation/components/GameButton';
import { colors, spacing } from '@/presentation/theme/theme';
import { useBattlefieldStore } from '@/store/battlefieldStore';

import { Battlefield } from './Battlefield';
import { PadPanel } from './PadPanel';

export function GameScreen({ level }: { level: LevelDefinition }) {
  const router = useRouter();
  const selectedPadId = useBattlefieldStore((state) => state.selectedPadId);
  const selectPad = useBattlefieldStore((state) => state.selectPad);
  const selectedIndex = level.buildPads.findIndex((pad) => pad.id === selectedPadId);

  useEffect(() => () => selectPad(null), [level.id, selectPad]);

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.hud}>
        <GameButton label="Leave" variant="secondary" onPress={leave} />
        <Text style={styles.title}>{level.name}</Text>
        <Text style={styles.stat}>Gold {level.startingGold}</Text>
        <Text style={styles.stat}>Lives {level.startingLives}</Text>
      </View>
      <View style={styles.field}>
        <Battlefield level={level} selectedPadId={selectedPadId} onSelectPad={selectPad} />
        {selectedIndex >= 0 && <PadPanel padNumber={selectedIndex + 1} />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  hud: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.sm },
  title: { color: colors.text, fontSize: 18, fontWeight: '800', flex: 1 },
  stat: { color: colors.text, fontSize: 16, fontWeight: '700' },
  field: { flex: 1 },
});
