import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GameText } from '@/presentation/components/GameText';
import { colors, enter, spacing } from '@/presentation/theme';

import { FantasyPanel } from './FantasyPanel';

interface ModalPanelProps {
  title: string;
  children: ReactNode;
  /** Stays visible below the scrolling content. */
  footer?: ReactNode;
  width?: number;
}

/** Covers the screen and blocks everything behind it. */
export function ModalPanel({ title, children, footer, width = 460 }: ModalPanelProps) {
  return (
    <Animated.View accessibilityViewIsModal entering={enter.fade} style={styles.scrim}>
      <SafeAreaView style={styles.safeArea}>
        <FantasyPanel style={[styles.panel, { width }]} contentStyle={styles.content}>
          <GameText accessibilityRole="header" variant="screenTitle" tone="gold" align="center">
            {title}
          </GameText>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
            {children}
          </ScrollView>
          {footer && <View style={styles.footer}>{footer}</View>}
        </FantasyPanel>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.background.scrim },
  safeArea: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.sm },
  panel: { maxWidth: '100%', maxHeight: '100%' },
  content: { gap: spacing.sm, paddingVertical: spacing.sm },
  scroll: { flexGrow: 0, flexShrink: 1 },
  scrollContent: { gap: spacing.md },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
});
