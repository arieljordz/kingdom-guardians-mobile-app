import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { getCampaignOrder, getWorldLevels } from '@/content';
import type { WorldDefinition } from '@/content/schemas/world';
import { getContinueLevelId, summarizeLevels } from '@/domain/progression';
import { MAX_STARS } from '@/domain/scoring';
import { GameText } from '@/presentation/components/GameText';
import {
  LevelMarker,
  MARKER_SIZE,
  MARKER_WIDTH,
} from '@/presentation/components/cards/LevelMarker';
import { Icon } from '@/presentation/components/icons/Icon';
import { Screen } from '@/presentation/components/layout/Screen';
import { TooltipPanel } from '@/presentation/components/panels/TooltipPanel';
import { backgrounds, colors, radius } from '@/presentation/theme';
import { useProgressStore } from '@/store/progressStore';

import { layoutDots, layoutTrail } from './levelTrail';

export function LevelSelectionScreen({ world }: { world: WorldDefinition }) {
  const router = useRouter();
  const [area, setArea] = useState({ width: 0, height: 0 });
  const progress = useProgressStore((state) => state.levels);
  const levels = getWorldLevels(world);
  const nextLevelId = getContinueLevelId(getCampaignOrder(), progress) ?? levels[0]?.id;
  const { stars } = summarizeLevels(world.levelIds, progress);
  const points = layoutTrail(levels.length).map(({ x, y }) => ({
    x: x * area.width,
    y: y * area.height,
  }));

  return (
    <Screen
      title={world.name}
      background={backgrounds.campaignMap}
      isDimmed={false}
      isScrollable={false}
      aside={
        <TooltipPanel>
          <Icon name="star" />
          <GameText
            isHud
            variant="counter"
            tone="primary"
            accessibilityLabel={`${stars} of ${levels.length * MAX_STARS} stars`}
          >
            {stars}/{levels.length * MAX_STARS}
          </GameText>
        </TooltipPanel>
      }
    >
      <View
        style={styles.map}
        onLayout={({ nativeEvent }) =>
          setArea({ width: nativeEvent.layout.width, height: nativeEvent.layout.height })
        }
      >
        {area.width > 0 &&
          points.map((point, index) => {
            const next = points[index + 1];
            const isOpen = progress.get(levels[index + 1]?.id ?? '')?.isUnlocked ?? false;
            return next
              ? layoutDots(point, next).map((dot) => (
                  <View
                    key={`${index}-${dot.x}`}
                    style={[styles.dot, isOpen && styles.openDot, { left: dot.x, top: dot.y }]}
                  />
                ))
              : null;
          })}
        {area.width > 0 &&
          levels.map((level, index) => {
            const point = points[index];
            if (!point) return null;
            return (
              <View
                key={level.id}
                style={[
                  styles.marker,
                  { left: point.x - MARKER_WIDTH / 2, top: point.y - MARKER_SIZE / 2 },
                ]}
              >
                <LevelMarker
                  number={index + 1}
                  name={level.name}
                  progress={progress.get(level.id)}
                  previousName={levels[index - 1]?.name}
                  isNext={level.id === nextLevelId}
                  onPress={() =>
                    router.push({ pathname: '/briefing/[levelId]', params: { levelId: level.id } })
                  }
                />
              </View>
            );
          })}
      </View>
    </Screen>
  );
}

const DOT_SIZE = 10;

const styles = StyleSheet.create({
  map: { flex: 1 },
  marker: { position: 'absolute' },
  dot: {
    position: 'absolute',
    width: DOT_SIZE,
    height: DOT_SIZE,
    marginLeft: -DOT_SIZE / 2,
    marginTop: -DOT_SIZE / 2,
    borderRadius: radius.round,
    borderWidth: 2,
    borderColor: colors.border.ink,
    backgroundColor: colors.status.disabled,
  },
  openDot: { backgroundColor: colors.accent.goldLight },
});
