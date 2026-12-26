import {
  BlurStyle,
  createPicture,
  FilterMode,
  MipmapMode,
  PaintStyle,
  Skia,
  StrokeCap,
  StrokeJoin,
  TileMode,
  type SkCanvas,
  type SkImage,
  type SkPaint,
  type SkPicture,
} from '@shopify/react-native-skia';

import type { LevelDefinition } from '@/content/schemas/level';
import { screenToMap, type Viewport } from '@/engine/math/viewport';
import { colors } from '@/presentation/theme/colors';

import type { BattleArt } from './battleArt';
import { layoutEntrances, layoutRoads, ROAD_WIDTH } from './battlefieldLayout';
import { createSprite, drawSpriteAt, SCENERY_ANCHORS } from './sprites';
import { scatterDecorations, type Decoration } from './terrain';
import { TERRAIN_THEMES } from './terrainThemes';

interface MapArea {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

const ENTRANCE_WIDTH = 250;
/** Plants just off the screen can still reach into it. */
const MARGIN = 160;
const PATCH_SPACING = 260;
/** Makes the edges of the road uneven: a bend of up to `size` every `length` units. */
const ROAD_WOBBLE = { length: 26, size: 3.5 };

/** A repeating picture, or a plain color without it. */
function createTexturePaint(image: SkImage | undefined, color: string): SkPaint {
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  if (!image) {
    paint.setColor(Skia.Color(color));
    return paint;
  }
  paint.setShader(
    image.makeShaderOptions(TileMode.Repeat, TileMode.Repeat, FilterMode.Linear, MipmapMode.None),
  );
  return paint;
}

function createSoftPaint(color: string, blur: number, alpha: number): SkPaint {
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  paint.setColor(Skia.Color(color));
  paint.setAlphaf(alpha);
  paint.setMaskFilter(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, blur, true));
  return paint;
}

function drawGround(
  canvas: SkCanvas,
  art: BattleArt,
  { terrain }: LevelDefinition,
  area: MapArea,
): void {
  const { ground, sunlight, shade: shadeColor } = colors.battlefield.terrain[terrain];
  const { left, top, right, bottom } = area;
  const all = Skia.XYWHRect(left, top, right - left, bottom - top);
  const texture = art.get(`scenery/ground/${TERRAIN_THEMES[terrain].ground}`);
  canvas.drawRect(all, createTexturePaint(texture, ground));
  const sun = createSoftPaint(sunlight, 40, 0.2);
  const shade = createSoftPaint(shadeColor, 40, 0.26);
  let row = 0;
  for (let y = top; y < bottom + PATCH_SPACING; y += PATCH_SPACING / 2) {
    row++;
    for (let x = left; x < right + PATCH_SPACING; x += PATCH_SPACING) {
      const isSunny = (Math.round(x / PATCH_SPACING) + row) % 2 === 0;
      const start = x + (row % 2) * 110 - 130;
      canvas.drawOval(Skia.XYWHRect(start, y - 44, 250, 88), isSunny ? sun : shade);
    }
  }
}

function drawRoads(canvas: SkCanvas, art: BattleArt, level: LevelDefinition): void {
  const roads = layoutRoads(level).flatMap((svg) => Skia.Path.MakeFromSVGString(svg) ?? []);
  const { road: roadColor, roadEdge, roadLight, shade } = colors.battlefield.terrain[level.terrain];
  const texture = art.get(`scenery/ground/${TERRAIN_THEMES[level.terrain].road}`);
  // Each layer covers every road, so crossings look like one road.
  const layers: [SkPaint, number][] = [
    [createSoftPaint(shade, 9, 0.7), ROAD_WIDTH + 22],
    [createSoftPaint(roadEdge, 2, 0.9), ROAD_WIDTH + 9],
    [createTexturePaint(texture, roadColor), ROAD_WIDTH + 2],
    [createSoftPaint(roadLight, 10, 0.4), ROAD_WIDTH * 0.42],
  ];
  const wobble = Skia.PathEffect.MakeDiscrete(ROAD_WOBBLE.length, ROAD_WOBBLE.size, 0);
  for (const [paint, width] of layers) {
    paint.setStyle(PaintStyle.Stroke);
    paint.setStrokeJoin(StrokeJoin.Round);
    paint.setStrokeCap(StrokeCap.Round);
    paint.setStrokeWidth(width);
    paint.setPathEffect(wobble);
    for (const road of roads) canvas.drawPath(road, paint);
  }
}

/** Darkens the edges a little, so the eye rests on the battle. */
function drawVignette(canvas: SkCanvas, { left, top, right, bottom }: MapArea): void {
  const paint = Skia.Paint();
  const center = Skia.Point((left + right) / 2, (top + bottom) / 2);
  const reach = Math.hypot(right - left, bottom - top) / 2;
  paint.setShader(
    Skia.Shader.MakeRadialGradient(
      center,
      reach,
      [Skia.Color('transparent'), Skia.Color('transparent'), Skia.Color(colors.background.veil)],
      [0, 0.62, 1],
      TileMode.Clamp,
    ),
  );
  canvas.drawRect(Skia.XYWHRect(left, top, right - left, bottom - top), paint);
}

/** Everything that never moves, in map units. */
export function createTerrainPicture(
  level: LevelDefinition,
  art: BattleArt,
  viewport: Viewport,
  size: { width: number; height: number },
): SkPicture {
  const topLeft = screenToMap(viewport, { x: 0, y: 0 });
  const bottomRight = screenToMap(viewport, { x: size.width, y: size.height });
  const area = { left: topLeft.x, top: topLeft.y, right: bottomRight.x, bottom: bottomRight.y };
  const isVisible = ({ position }: Decoration) =>
    position.x > area.left - MARGIN &&
    position.x < area.right + MARGIN &&
    position.y > area.top - MARGIN &&
    position.y < area.bottom + MARGIN;

  const entrancePaint = createTexturePaint(undefined, colors.battlefield.outline);

  return createPicture(
    (canvas) => {
      drawGround(canvas, art, level, area);
      drawRoads(canvas, art, level);
      for (const { kind, position, width } of scatterDecorations(level).filter(isVisible)) {
        const image = art.get(`scenery/${kind}`);
        if (!image) continue;
        const sprite = createSprite(image, width, SCENERY_ANCHORS[kind]);
        drawSpriteAt(canvas, sprite, position.x, position.y);
      }
      for (const { kind, position } of layoutEntrances(level)) {
        const image = art.get(`scenery/${kind}`);
        if (!image) {
          canvas.drawCircle(position.x, position.y, ROAD_WIDTH / 2, entrancePaint);
          continue;
        }
        const sprite = createSprite(image, ENTRANCE_WIDTH, SCENERY_ANCHORS[kind]);
        drawSpriteAt(canvas, sprite, position.x, position.y);
      }
      drawVignette(canvas, area);
    },
    Skia.XYWHRect(area.left, area.top, area.right - area.left, area.bottom - area.top),
  );
}

/**
 * Turns the terrain into one image as sharp as the screen, so a frame only copies it
 * instead of drawing every plant again. Null when the device cannot make the image.
 */
export function createTerrainImage(
  terrain: SkPicture,
  viewport: Viewport,
  size: { width: number; height: number },
  pixelRatio: number,
): SkImage | null {
  const surface = Skia.Surface.MakeOffscreen(
    Math.ceil(size.width * pixelRatio),
    Math.ceil(size.height * pixelRatio),
  );
  if (!surface) return null;
  const canvas = surface.getCanvas();
  canvas.scale(pixelRatio, pixelRatio);
  canvas.translate(viewport.offsetX, viewport.offsetY);
  canvas.scale(viewport.scale, viewport.scale);
  canvas.drawPicture(terrain);
  surface.flush();
  // Other threads draw it, so it cannot stay on this surface.
  return surface.makeImageSnapshot().makeNonTextureImage();
}
