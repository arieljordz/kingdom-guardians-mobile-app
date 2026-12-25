import {
  Canvas,
  Circle,
  Fill,
  Group,
  Path,
  Picture,
  RoundedRect,
  type SkPicture,
} from '@shopify/react-native-skia';
import { useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import type { SharedValue } from 'react-native-reanimated';

import type { LevelDefinition } from '@/content/schemas/level';
import type { Vec2 } from '@/engine/math/geometry';
import { createViewport, screenToMap } from '@/engine/math/viewport';
import type { TowerSnapshot } from '@/engine/snapshot';
import { colors } from '@/presentation/theme/theme';

import {
  findTappedPad,
  layoutPads,
  layoutRoads,
  PAD_SIZE,
  ROAD_WIDTH,
  TOWER_RADIUS,
  type PadLayout,
} from './battlefieldLayout';
import { getTowerLook } from './towerLooks';

const ROAD_EDGE_WIDTH = 12;
const PAD_CORNER = 14;
const PAD_MARK_SIZE = 18;
const LEVEL_PIP = { radius: 5, spacing: 16, top: 50 };

interface BattlefieldProps {
  level: LevelDefinition;
  battlePicture: SharedValue<SkPicture>;
  towers: readonly TowerSnapshot[];
  selectedPadId: string | null;
  /** Reports the tapped position in map units and the pad there, if any. */
  onTap: (position: Vec2, padId: string | null) => void;
}

export function Battlefield({
  level,
  battlePicture,
  towers,
  selectedPadId,
  onTap,
}: BattlefieldProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const pads = useMemo(() => layoutPads(level.buildPads), [level]);
  const roads = useMemo(() => layoutRoads(level), [level]);
  const viewport = createViewport(size.width, size.height);
  const selectedTower = towers.find((tower) => tower.padId === selectedPadId);

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  };

  const tap = Gesture.Tap()
    .runOnJS(true)
    .onEnd((event, success) => {
      if (!success || !viewport) return;
      onTap(screenToMap(viewport, event), findTappedPad(pads, viewport, event)?.id ?? null);
    });

  return (
    <GestureDetector gesture={tap}>
      <View
        accessible
        accessibilityLabel={`${level.name} battlefield with ${pads.length} build pads and ${towers.length} towers`}
        collapsable={false}
        onLayout={handleLayout}
        style={styles.root}
      >
        {viewport && (
          <Canvas style={StyleSheet.absoluteFill}>
            <Fill color={colors.grass} />
            <Group
              transform={[
                { translateX: viewport.offsetX },
                { translateY: viewport.offsetY },
                { scale: viewport.scale },
              ]}
            >
              {roads.map((road) => (
                <Road key={road} path={road} />
              ))}
              {pads.map((pad) => (
                <BuildPad key={pad.id} pad={pad} isSelected={pad.id === selectedPadId} />
              ))}
              {towers.map((tower) => (
                <Tower key={tower.id} tower={tower} />
              ))}
              {selectedTower && <RangeRing tower={selectedTower} />}
              <Picture picture={battlePicture} />
            </Group>
          </Canvas>
        )}
      </View>
    </GestureDetector>
  );
}

function Road({ path }: { path: string }) {
  const stroke = { path, style: 'stroke', strokeJoin: 'round' } as const;
  return (
    <>
      <Path {...stroke} color={colors.roadEdge} strokeWidth={ROAD_WIDTH + ROAD_EDGE_WIDTH} />
      <Path {...stroke} color={colors.road} strokeWidth={ROAD_WIDTH} />
    </>
  );
}

function BuildPad({ pad, isSelected }: { pad: PadLayout; isSelected: boolean }) {
  const { x, y } = pad.position;
  const half = PAD_SIZE / 2;
  const square = { x: x - half, y: y - half, width: PAD_SIZE, height: PAD_SIZE, r: PAD_CORNER };
  const plus =
    `M ${x - PAD_MARK_SIZE} ${y} H ${x + PAD_MARK_SIZE} ` +
    `M ${x} ${y - PAD_MARK_SIZE} V ${y + PAD_MARK_SIZE}`;
  return (
    <>
      {isSelected && (
        <Circle
          cx={x}
          cy={y}
          r={PAD_SIZE * 0.8}
          color={colors.accent}
          style="stroke"
          strokeWidth={8}
        />
      )}
      <RoundedRect {...square} color={colors.padFill} />
      <RoundedRect {...square} color={colors.padEdge} style="stroke" strokeWidth={6} />
      <Path path={plus} color={colors.padMark} style="stroke" strokeWidth={8} strokeCap="round" />
    </>
  );
}

function Tower({ tower }: { tower: TowerSnapshot }) {
  const { x, y } = tower.position;
  const look = getTowerLook(tower.definitionId);
  return (
    <Group transform={[{ translateX: x }, { translateY: y }]}>
      <Circle cx={0} cy={0} r={TOWER_RADIUS} color={look.color} />
      <Circle cx={0} cy={0} r={TOWER_RADIUS} color={colors.text} style="stroke" strokeWidth={5} />
      <Path
        path={look.symbol}
        color={colors.text}
        style="stroke"
        strokeWidth={6}
        strokeCap="round"
        strokeJoin="round"
      />
      {Array.from({ length: tower.level }, (_, index) => (
        <Circle
          key={index}
          cx={(index - (tower.level - 1) / 2) * LEVEL_PIP.spacing}
          cy={LEVEL_PIP.top}
          r={LEVEL_PIP.radius}
          color={colors.accent}
        />
      ))}
    </Group>
  );
}

function RangeRing({ tower }: { tower: TowerSnapshot }) {
  const circle = { cx: tower.position.x, cy: tower.position.y, r: tower.range };
  return (
    <>
      <Circle {...circle} color={colors.rangeFill} />
      <Circle {...circle} color={colors.text} style="stroke" strokeWidth={4} />
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
});
