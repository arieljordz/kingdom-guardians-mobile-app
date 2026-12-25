import { useRouter } from 'expo-router';
import { Image, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { findLevel, getCampaignOrder } from '@/content';
import { getContinueLevelId } from '@/domain/progression';
import { GameText } from '@/presentation/components/GameText';
import { PrimaryButton } from '@/presentation/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/presentation/components/buttons/SecondaryButton';
import { Fireflies } from '@/presentation/components/layout/Fireflies';
import { backgrounds, colors, emblem, isLargeScreen, spacing } from '@/presentation/theme';
import { useProgressStore } from '@/store/progressStore';

export function MainMenuScreen() {
  const router = useRouter();
  const isLarge = isLargeScreen(useWindowDimensions());
  const levels = useProgressStore((state) => state.levels);
  const continueLevel = findLevel(getContinueLevelId(getCampaignOrder(), levels) ?? '');
  const openCampaign = () => router.push('/campaign');

  return (
    <View style={styles.root}>
      <Image accessible={false} source={backgrounds.mainMenu} style={styles.background} />
      <Fireflies />
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.menu} showsVerticalScrollIndicator={false}>
          <View style={styles.title}>
            <Image
              accessible={false}
              source={emblem}
              style={isLarge ? styles.largeEmblem : styles.emblem}
            />
            <GameText isOnArt accessibilityRole="header" variant="gameTitle" tone="gold">
              Kingdom{'\n'}Guardians
            </GameText>
          </View>
          <View style={styles.actions}>
            {continueLevel && (
              <PrimaryButton
                label="Continue"
                detail={continueLevel.name}
                icon="play"
                onPress={() =>
                  router.push({
                    pathname: '/briefing/[levelId]',
                    params: { levelId: continueLevel.id },
                  })
                }
              />
            )}
            {continueLevel ? (
              <SecondaryButton label="Play campaign" icon="wave" onPress={openCampaign} />
            ) : (
              <PrimaryButton label="Play campaign" icon="wave" onPress={openCampaign} />
            )}
            <View style={styles.row}>
              <SecondaryButton
                label="Settings"
                containerStyle={styles.half}
                onPress={() => router.push('/settings')}
              />
              <SecondaryButton
                label="Credits"
                containerStyle={styles.half}
                onPress={() => router.push('/credits')}
              />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const MENU_WIDTH = 330;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background.deep },
  background: { position: 'absolute', width: '100%', height: '100%', resizeMode: 'cover' },
  safeArea: { flex: 1, alignItems: 'flex-start' },
  menu: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md,
  },
  title: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  emblem: { width: 144, height: 98 },
  largeEmblem: { width: 206, height: 140 },
  actions: { width: MENU_WIDTH, gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  half: { flex: 1 },
});
