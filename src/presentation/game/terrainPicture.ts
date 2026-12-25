import {
  createPicture,
  PaintStyle,
  Skia,
  StrokeCap,
  StrokeJoin,
  type SkCanvas,
  type SkPicture,
} from '@shopify/react-native-skia';

import type { LevelDefinition } from '@/content/schemas/level';
import { colors } from '@/presentation/theme';

import type { BattleArt } from './battleArt';
import { layoutEntrances, layoutRoads, ROAD_WIDTH } from './battlefieldLayout';
import { ANCHORS, createSprite, drawSpriteAt } from './sprites';
import { scatterDecorations, type Decoration } from './terrain';

export interface MapArea {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

const ROAD_EDGE_WIDTH = 14;
const ENTRANCE_WIDTH = 190;
/** Plants just off the screen can still reach into it. */
const MARGIN = 160;
const PATCH_SPACING = 230;

function drawGrass(canvas: SkCanvas, area: MapArea): void {
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  paint.setColor(Skia.Color(colors.battlefield.grass));
  const width = area.right - area.left;
  const height = area.bottom - area.top;
  canvas.drawRect(Skia.XYWHRect(area.left, area.top, width, height), paint);
  let row = 0;
  for (let y = area.top; y < area.bottom + PATCH_SPACING; y += PATCH_SPACING / 2) {
    row++;
    for (let x = area.left; x < area.right + PATCH_SPACING; x += PATCH_SPACING) {
      const isLight = (Math.round(x / PATCH_SPACING) + row) % 2 === 0;
      paint.setColor(
        Skia.Color(isLight ? colors.battlefield.grassLight : colors.battlefield.grassDark),
      );
      paint.setAlphaf(0.28);
      const left = x + (row % 2) * 96 - 110;
      canvas.drawOval(Skia.XYWHRect(left, y - 34, 220, 68), paint);
    }
  }
}

function drawRoads(canvas: SkCanvas, level: LevelDefinition): void {
  const roads = layoutRoads(level).flatMap((svg) => Skia.Path.MakeFromSVGString(svg) ?? []);
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  paint.setStyle(PaintStyle.Stroke);
  paint.setStrokeJoin(StrokeJoin.Round);
  paint.setStrokeCap(StrokeCap.Round);
  // Each layer covers every road, so crossings look like one road.
  const layers = [
    [colors.battlefield.roadEdge, ROAD_WIDTH + ROAD_EDGE_WIDTH],
    [colors.battlefield.road, ROAD_WIDTH],
    [colors.battlefield.roadLight, ROAD_WIDTH * 0.5],
  ] as const;
  for (const [color, width] of layers) {
    paint.setColor(Skia.Color(color));
    paint.setStrokeWidth(width);
    for (const road of roads) canvas.drawPath(road, paint);
  }
  // Cart tracks.
  paint.setColor(Skia.Color(colors.battlefield.roadMark));
  paint.setStrokeWidth(5);
  paint.setPathEffect(Skia.PathEffect.MakeDash([16, 30], 0));
  for (const road of roads) canvas.drawPath(road, paint);
}

/** Everything that never moves, drawn once per level and screen size. */
export function createTerrainPicture(
  level: LevelDefinition,
  art: BattleArt,
  area: MapArea,
): SkPicture {
  const isVisible = ({ position }: Decoration) =>
    position.x > area.left - MARGIN &&
    position.x < area.right + MARGIN &&
    position.y > area.top - MARGIN &&
    position.y < area.bottom + MARGIN;

  return createPicture(
    (canvas) => {
      drawGrass(canvas, area);
      drawRoads(canvas, level);
      for (const { kind, position, width } of scatterDecorations(level).filter(isVisible)) {
        const sprite = createSprite(art.scenery[kind], width, ANCHORS.plant);
        drawSpriteAt(canvas, sprite, position.x, position.y);
      }
      for (const { kind, position } of layoutEntrances(level)) {
        const sprite = createSprite(art.scenery[kind], ENTRANCE_WIDTH, ANCHORS.entrance);
        drawSpriteAt(canvas, sprite, position.x, position.y);
      }
    },
    Skia.XYWHRect(area.left, area.top, area.right - area.left, area.bottom - area.top),
  );
}
