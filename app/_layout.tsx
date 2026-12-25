import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { MusicController } from '@/presentation/components/MusicController';
import { StartupGate } from '@/presentation/components/StartupGate';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar hidden />
      <StartupGate>
        <MusicController />
        <Stack screenOptions={{ headerShown: false }}>
          {/* A swipe from the edge must not end a battle. */}
          <Stack.Screen name="game/[levelId]" options={{ gestureEnabled: false }} />
        </Stack>
      </StartupGate>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
