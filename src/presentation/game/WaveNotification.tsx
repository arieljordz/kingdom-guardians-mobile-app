import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';

import { GameText, type TextTone } from '@/presentation/components/GameText';
import { borderWidth, colors, duration, easeOut, radius, spacing } from '@/presentation/theme';
import { useBattlefieldStore, type Notice } from '@/store/battlefieldStore';

const LOOKS: Record<Notice['tone'], { fill: string; edge: string; title: TextTone }> = {
  info: { fill: colors.background.banner, edge: colors.accent.gold, title: 'gold' },
  success: { fill: colors.background.banner, edge: colors.status.successLight, title: 'success' },
  danger: { fill: colors.status.health, edge: colors.status.dangerLight, title: 'primary' },
};

const entering = FadeInUp.duration(duration.normal).easing(easeOut);
const exiting = FadeOutUp.duration(duration.fast);

/** Announces waves, bosses and problems near the top. Never blocks a tap. */
export function WaveNotification({ offset }: { offset: number }) {
  const notice = useBattlefieldStore((state) => state.notice);
  const dismiss = useBattlefieldStore((state) => state.dismissNotice);
  const id = notice?.id;

  useEffect(() => {
    if (id === undefined) return;
    const timer = setTimeout(() => dismiss(id), duration.notice);
    return () => clearTimeout(timer);
  }, [dismiss, id]);

  if (!notice) return null;
  const { tone, title, detail } = notice.content;
  const look = LOOKS[tone];
  return (
    <View pointerEvents="none" style={[styles.root, { top: offset + spacing.sm }]}>
      <Animated.View
        key={notice.id}
        accessibilityLiveRegion="polite"
        entering={entering}
        exiting={exiting}
        style={[styles.plate, { backgroundColor: look.fill, borderColor: look.edge }]}
      >
        <GameText variant="panelTitle" tone={look.title} align="center">
          {title}
        </GameText>
        {detail && (
          <GameText isHud variant="label" tone="primary" align="center">
            {detail}
          </GameText>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  plate: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: borderWidth.regular,
  },
});
