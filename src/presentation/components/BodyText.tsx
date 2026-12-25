import type { ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';

import { colors } from '@/presentation/theme/theme';

export function BodyText({ children }: { children: ReactNode }) {
  return <Text style={styles.text}>{children}</Text>;
}

const styles = StyleSheet.create({
  text: { color: colors.textMuted, fontSize: 16, lineHeight: 23 },
});
