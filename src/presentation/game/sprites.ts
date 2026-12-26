import {
  FilterMode,
  MipmapMode,
  Skia,
  type SkCanvas,
  type SkImage,
  type SkPaint,
  type SkRect,
} from '@shopify/react-native-skia';

import { UNIT_ANCHOR_Y, type Entrance } from './battlefieldLayout';
import type { SheetGrid } from './battleManifest';
import type { DecorationKind } from './terrainThemes';

/** Where a picture sits around its position, as shares of its size. */
export interface Anchor {
  readonly x: number;
  readonly y: number;
}

/** The point of each picture that stands on the map position. */
export const ANCHORS = {
  unit: { x: 0.5, y: UNIT_ANCHOR_Y },
  tower: { x: 0.5, y: 0.8 },
  pad: { x: 0.5, y: 0.56 },
  center: { x: 0.5, y: 0.5 },
} as const satisfies Record<string, Anchor>;

/** Matches the `ground` of each model in scripts/art/models/scenery.js and lands.js. */
export const SCENERY_ANCHORS: Record<DecorationKind | Entrance['kind'], Anchor> = {
  tree: { x: 0.49, y: 0.88 },
  pine: { x: 0.49, y: 0.89 },
  bush: { x: 0.48, y: 0.74 },
  rock: { x: 0.47, y: 0.74 },
  cliff: { x: 0.46, y: 0.75 },
  mushrooms: { x: 0.47, y: 0.74 },
  flowers: { x: 0.5, y: 0.67 },
  tuft: { x: 0.48, y: 0.75 },
  house: { x: 0.49, y: 0.75 },
  banner: { x: 0.45, y: 0.85 },
  fence: { x: 0.48, y: 0.73 },
  cart: { x: 0.51, y: 0.69 },
  cactus: { x: 0.49, y: 0.85 },
  palm: { x: 0.48, y: 0.88 },
  sandstone: { x: 0.46, y: 0.75 },
  'desert-rock': { x: 0.47, y: 0.74 },
  'dry-bush': { x: 0.48, y: 0.74 },
  'dry-grass': { x: 0.48, y: 0.75 },
  bones: { x: 0.47, y: 0.69 },
  tent: { x: 0.49, y: 0.69 },
  'snow-pine': { x: 0.49, y: 0.89 },
  'snow-rock': { x: 0.47, y: 0.74 },
  'snow-cliff': { x: 0.46, y: 0.75 },
  'ice-spikes': { x: 0.48, y: 0.76 },
  'burnt-tree': { x: 0.48, y: 0.87 },
  'lava-rock': { x: 0.47, y: 0.74 },
  'lava-cliff': { x: 0.46, y: 0.75 },
  'ember-vent': { x: 0.48, y: 0.58 },
  cave: { x: 0.5, y: 0.71 },
  gate: { x: 0.49, y: 0.76 },
};

export interface Sprite {
  readonly image: SkImage;
  readonly source: SkRect;
  readonly target: SkRect;
  /** Distance from the position to the top edge. */
  readonly top: number;
}

export function createSprite(image: SkImage, width: number, anchor: Anchor): Sprite {
  const height = (width * image.height()) / image.width();
  return {
    image,
    source: Skia.XYWHRect(0, 0, image.width(), image.height()),
    target: Skia.XYWHRect(-width * anchor.x, -height * anchor.y, width, height),
    top: height * anchor.y,
  };
}

/** One sprite per frame of an animation. */
export function createSheetSprites(
  sheet: SkImage,
  { columns, frames }: SheetGrid,
  width: number,
  anchor: Anchor,
): Sprite[] {
  const frameWidth = sheet.width() / columns;
  const frameHeight = sheet.height() / Math.ceil(frames / columns);
  const height = (width * frameHeight) / frameWidth;
  const target = Skia.XYWHRect(-width * anchor.x, -height * anchor.y, width, height);
  return Array.from({ length: frames }, (_, frame) => ({
    image: sheet,
    source: Skia.XYWHRect(
      (frame % columns) * frameWidth,
      Math.floor(frame / columns) * frameHeight,
      frameWidth,
      frameHeight,
    ),
    target,
    top: height * anchor.y,
  }));
}

/** Draws at the canvas origin. */
export function drawSprite(
  canvas: SkCanvas,
  { image, source, target }: Sprite,
  paint: SkPaint | null = null,
): void {
  // Small phones shrink the pictures a lot. Mipmaps keep their fine detail from shimmering.
  canvas.drawImageRectOptions(image, source, target, FilterMode.Linear, MipmapMode.Linear, paint);
}

export function drawSpriteAt(canvas: SkCanvas, sprite: Sprite, x: number, y: number): void {
  canvas.save();
  canvas.translate(x, y);
  drawSprite(canvas, sprite);
  canvas.restore();
}
