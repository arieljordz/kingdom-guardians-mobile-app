import {
  Canvas,
  Circle,
  DashPathEffect,
  Group,
  Image,
  Picture,
  type SkImage,
  type SkPicture,
} from '@shopify/react-native-skia';
import { memo, useEffect, useMemo } from 'react';
import { PixelRatio, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import {
  useDerivedValue,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import type { LevelDefinition } from '@/content/schemas/level';
import type { Vec2 } from '@/engine/math/geometry';
import { screenToMap, type Viewport } from '@/engine/math/viewport';
import type { TowerSnapshot } from '@/engine/snapshot';
import { colors, duration, easeOut } from '@/presentation/theme';

import type { BattleArt } from './battleArt';
import { findTappedPad, layoutPads, TOWER_BODY_OFFSET } from './battlefieldLayout';
import { ANCHORS } from './sprites';
import { createTerrainImage, createTerrainPicture } from './terrainPicture';

/** The foundation of a tower is the same stone as its empty pad. */
const PAD_WIDTH = 160;
const TOWER_WIDTH = PAD_WIDTH;

interface BattlefieldCanvasProps {
  level: LevelDefinition;
  art: BattleArt;
  size: { width: number; height: number };
  viewport: Viewport;
  battlePicture: SharedValue<SkPicture>;
  towers: readonly TowerSnapshot[];
  selectedPadId: string | null;
  /** Pads that accept the tower the player is about to build. */
  openPadIds: ReadonlySet<string>;
  hasReducedEffects: boolean;
  /** Reports the tapped position in map units and the pad there, if any. */
  onTap: (position: Vec2, padId: string | null) => void;
}

export const BattlefieldCanvas = memo(function BattlefieldCanvas({
  level,
  art,
  size,
  viewport,
  battlePicture,
  towers,
  selectedPadId,
  openPadIds,
  hasReducedEffects,
  onTap,
}: BattlefieldCanvasProps) {
  const pads = useMemo(() => layoutPads(level.buildPads), [level]);
  const terrain = useMemo(() => {
    const picture = createTerrainPicture(level, art, viewport, size);
    return { picture, image: createTerrainImage(picture, viewport, size, PixelRatio.get()) };
  }, [level, art, size, viewport]);
  const selectedTower = towers.find((tower) => tower.padId === selectedPadId);
  const occupiedPadIds = new Set(towers.map((tower) => tower.padId));

  const tap = Gesture.Tap()
    .runOnJS(true)
    .onEnd((event, success) => {
      if (!success) return;
      // Towers rise above their pads, and tapping the roof should work too.
      const towerBodies = pads
        .filter((pad) => occupiedPadIds.has(pad.id))
        .map(({ id, position }) => ({
          id,
          position: { x: position.x, y: position.y - TOWER_BODY_OFFSET },
        }));
      const pad =
        findTappedPad(pads, viewport, event) ?? findTappedPad(towerBodies, viewport, event);
      onTap(screenToMap(viewport, event), pad?.id ?? null);
    });

  return (
    <GestureDetector gesture={tap}>
      <View
        accessible
        accessibilityLabel={`${level.name} battlefield with ${pads.length} build pads and ${towers.length} towers`}
        collapsable={false}
        style={StyleSheet.absoluteFill}
      >
        <Canvas style={StyleSheet.absoluteFill}>
          {terrain.image && (
            <Image
              image={terrain.image}
              x={0}
              y={0}
              width={terrain.image.width() / PixelRatio.get()}
              height={terrain.image.height() / PixelRatio.get()}
              fit="fill"
            />
          )}
          <Group
            transform={[
              { translateX: viewport.offsetX },
              { translateY: viewport.offsetY },
              { scale: viewport.scale },
            ]}
          >
            {!terrain.image && <Picture picture={terrain.picture} />}
            {pads.map(({ id, position }) => {
              if (occupiedPadIds.has(id)) return null;
              const isHighlighted = id === selectedPadId || openPadIds.has(id);
              return (
                <AnchoredImage
                  key={id}
                  image={art.scenery[isHighlighted ? 'pad-open' : 'pad']}
                  position={position}
                  width={isHighlighted ? PAD_WIDTH * 1.08 : PAD_WIDTH}
                  anchor={ANCHORS.pad}
                />
              );
            })}
            {selectedTower && <RangeRing tower={selectedTower} />}
            {towers.map((tower) => (
              <Tower
                key={`${tower.id}-${tower.level}`}
                tower={tower}
                image={art.towers.get(tower.definitionId)?.[tower.level - 1]}
                isAnimated={!hasReducedEffects}
              />
            ))}
            <Picture picture={battlePicture} />
          </Group>
        </Canvas>
      </View>
    </GestureDetector>
  );
});

interface AnchoredImageProps {
  image: SkImage;
  position: Vec2;
  width: number;
  anchor: Vec2;
}

function AnchoredImage({ image, position, width, anchor }: AnchoredImageProps) {
  const height = (width * image.height()) / image.width();
  return (
    <Image
      image={image}
      x={position.x - width * anchor.x}
      y={position.y - height * anchor.y}
      width={width}
      height={height}
      fit="fill"
    />
  );
}

interface TowerProps {
  tower: TowerSnapshot;
  image: SkImage | undefined;
  isAnimated: boolean;
}

/** Grows out of the ground when it is built or upgraded. */
function Tower({ tower, image, isAnimated }: TowerProps) {
  const growth = useSharedValue(isAnimated ? 0.6 : 1);
  useEffect(() => {
    growth.set(withTiming(1, { duration: duration.normal, easing: easeOut }));
  }, [growth]);
  const transform = useDerivedValue(() => [{ scaleY: growth.value }]);
  if (!image) return null;
  return (
    <Group origin={tower.position} transform={transform}>
      <AnchoredImage
        image={image}
        position={tower.position}
        width={TOWER_WIDTH}
        anchor={ANCHORS.tower}
      />
    </Group>
  );
}

function RangeRing({ tower }: { tower: TowerSnapshot }) {
  const circle = { cx: tower.position.x, cy: tower.position.y, r: tower.range };
  return (
    <>
      <Circle {...circle} color={colors.battlefield.rangeFill} />
      <Circle {...circle} color={colors.border.ink} style="stroke" strokeWidth={8} opacity={0.5} />
      <Circle {...circle} color={colors.battlefield.range} style="stroke" strokeWidth={5}>
        <DashPathEffect intervals={[26, 14]} />
      </Circle>
    </>
  );
}
