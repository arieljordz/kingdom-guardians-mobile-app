import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { findEndlessMap, getCampaignOrder, getWorldLevels, isEndlessMapUnlocked } from '@/content';
import type { WorldDefinition } from '@/content/schemas/world';
import { getContinueLevelId, summarizeLevels } from '@/domain/progression';
import { MAX_STARS } from '@/domain/scoring';
import { GameText } from '@/presentation/components/GameText';
import { EndlessMarker } from '@/presentation/components/cards/EndlessMarker';
import { LevelMarker } from '@/presentation/components/cards/LevelMarker';
import { MARKER_SIZE, MARKER_WIDTH } from '@/presentation/components/cards/MarkerFrame';
import { Icon } from '@/presentation/components/icons/Icon';
import { Screen } from '@/presentation/components/layout/Screen';
import { TooltipPanel } from '@/presentation/components/panels/TooltipPanel';
import { colors, getWorldMap, radius } from '@/presentation/theme';
import { useProgressStore } from '@/store/progressStore';

import { layoutDots, layoutTrail } from './levelTrail';

export function LevelSelectionScreen({ world }: { world: WorldDefinition }) {
  const router = useRouter();
  const [area, setArea] = useState({ width: 0, height: 0 });
  const progress = useProgressStore((state) => state.levels);
  const records = useProgressStore((state) => state.endlessRecords);
  const levels = getWorldLevels(world);
  const endlessMap = findEndlessMap(world.id);
  const isEndlessOpen = endlessMap !== undefined && isEndlessMapUnlocked(endlessMap.id, progress);
  const nextLevelId = getContinueLevelId(getCampaignOrder(), progress) ?? levels[0]?.id;
  const { stars } = summarizeLevels(world.levelIds, progress);
  const points = layoutTrail(levels.length + (endlessMap ? 1 : 0)).map(({ x, y }) => ({
    x: x * area.width,
    y: y * area.height,
  }));

  const endlessPoint = points[levels.length];
  const openBriefing = (levelId: string) =>
    router.push({ pathname: '/briefing/[levelId]', params: { levelId } });

  return (
    <Screen
      title={world.name}
      background={getWorldMap(world.id)}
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
            const nextLevel = levels[index + 1];
            const isOpen = nextLevel ? progress.get(nextLevel.id)?.isUnlocked : isEndlessOpen;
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
                  onPress={() => openBriefing(level.id)}
                />
              </View>
            );
          })}
        {area.width > 0 && endlessMap && endlessPoint && (
          <View
            style={[
              styles.marker,
              { left: endlessPoint.x - MARKER_WIDTH / 2, top: endlessPoint.y - MARKER_SIZE / 2 },
            ]}
          >
            <EndlessMarker
              map={endlessMap}
              isUnlocked={isEndlessOpen}
              record={records.get(endlessMap.id)}
              lastLevelName={levels[levels.length - 1]?.name ?? ''}
              onPress={() => openBriefing(endlessMap.id)}
            />
          </View>
        )}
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
