import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Image, ScrollView, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GameText } from '@/presentation/components/GameText';
import { IconButton } from '@/presentation/components/buttons/IconButton';
import { backgrounds, colors, MAX_CONTENT_WIDTH, spacing } from '@/presentation/theme';

interface ScreenProps {
  title: string;
  children: ReactNode;
  background?: ImageSourcePropType;
  /** Darkens the artwork so that panels stand out. */
  isDimmed?: boolean;
  /** Turn off for screens that lay out their own full-size content. */
  isScrollable?: boolean;
  /** Shown at the end of the title row. */
  aside?: ReactNode;
}

export function Screen({
  title,
  children,
  background = backgrounds.mainMenu,
  isDimmed = true,
  isScrollable = true,
  aside,
}: ScreenProps) {
  const router = useRouter();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <View style={styles.root}>
      <Image accessible={false} source={background} resizeMode="cover" style={styles.background} />
      {isDimmed && <View style={styles.dim} />}
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.header, isScrollable && styles.column]}>
          <IconButton accessibilityLabel="Back" icon="back" onPress={goBack} />
          <GameText
            isOnArt
            accessibilityRole="header"
            variant="screenTitle"
            tone="gold"
            style={styles.title}
          >
            {title}
          </GameText>
          {aside}
        </View>
        {isScrollable ? (
          <ScrollView contentContainerStyle={[styles.column, styles.content]}>
            {children}
          </ScrollView>
        ) : (
          <View style={styles.fixed}>{children}</View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background.deep },
  background: { position: 'absolute', width: '100%', height: '100%' },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: colors.background.scrim },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  title: { flex: 1 },
  fixed: { flex: 1 },
  /** Shared by the title and the content, so that their edges line up. */
  column: { width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center' },
  content: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
});
