import {
  FilterMode,
  MipmapMode,
  Skia,
  type SkCanvas,
  type SkImage,
  type SkRect,
} from '@shopify/react-native-skia';

import { UNIT_ANCHOR_Y } from './battlefieldLayout';

/** Where a picture sits around its position, as shares of its size. */
interface Anchor {
  readonly x: number;
  readonly y: number;
}

/** The point of each picture that stands on the map position. */
export const ANCHORS = {
  unit: { x: 0.5, y: UNIT_ANCHOR_Y },
  tower: { x: 0.5, y: 0.8 },
  pad: { x: 0.5, y: 0.55 },
  plant: { x: 0.5, y: 0.92 },
  entrance: { x: 0.5, y: 0.72 },
} as const satisfies Record<string, Anchor>;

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

/** Draws at the canvas origin. */
export function drawSprite(canvas: SkCanvas, { image, source, target }: Sprite): void {
  canvas.drawImageRectOptions(image, source, target, FilterMode.Linear, MipmapMode.None);
}

export function drawSpriteAt(canvas: SkCanvas, sprite: Sprite, x: number, y: number): void {
  canvas.save();
  canvas.translate(x, y);
  drawSprite(canvas, sprite);
  canvas.restore();
}
