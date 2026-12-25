import {
  createPicture,
  PaintStyle,
  Skia,
  type SkPaint,
  type SkPath,
  type SkPicture,
} from '@shopify/react-native-skia';

import { MAP_HEIGHT, MAP_WIDTH } from '@/engine/math/viewport';
import type { GameSnapshot } from '@/engine/snapshot';

import { getTowerLook } from './towerLooks';

/** Each enemy has its own shape as well as color, so color is never the only cue. */
const ENEMY_LOOKS: Record<string, { sides: number; radius: number; color: string }> = {
  goblin: { sides: 3, radius: 24, color: '#3F7D20' },
  skeleton: { sides: 4, radius: 22, color: '#EDE6D6' },
  orc: { sides: 5, radius: 28, color: '#8C4A2F' },
  troll: { sides: 6, radius: 36, color: '#5B6C8F' },
  'flying-monster': { sides: 8, radius: 22, color: '#8E4FA8' },
  'forest-guardian': { sides: 10, radius: 52, color: '#1E5945' },
};
const FALLBACK_LOOK = { sides: 12, radius: 24, color: '#B3261E' };

const HEALTH_BAR = { width: 48, height: 7, gap: 10 };
const SLOW_RING_GAP = 9;
const PROJECTILE_RADIUS = 9;

export type BattlePainter = (battle: Pick<GameSnapshot, 'enemies' | 'projectiles'>) => SkPicture;

function polygonPath(sides: number, radius: number): SkPath {
  const points = Array.from({ length: sides }, (_, index) => {
    const angle = (index / sides) * Math.PI * 2 - Math.PI / 2;
    return `${Math.cos(angle) * radius} ${Math.sin(angle) * radius}`;
  });
  const path = Skia.Path.MakeFromSVGString(`M ${points.join(' L ')} Z`);
  if (!path) throw new Error('Could not build an enemy shape');
  return path;
}

function fillPaint(color: string): SkPaint {
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  paint.setColor(Skia.Color(color));
  return paint;
}

function createSprite(look: { sides: number; radius: number; color: string }) {
  return {
    path: polygonPath(look.sides, look.radius),
    fill: fillPaint(look.color),
    radius: look.radius,
  };
}

/** Builds shapes and paints once, then draws everything that moves into one picture per frame. */
export function createBattlePainter(): BattlePainter {
  const sprites = new Map(
    Object.entries(ENEMY_LOOKS).map(([id, look]) => [id, createSprite(look)]),
  );
  const fallback = createSprite(FALLBACK_LOOK);
  const outline = fillPaint('#1B1B1B');
  outline.setStyle(PaintStyle.Stroke);
  outline.setStrokeWidth(5);
  const slowRing = fillPaint('#9FE3FF');
  slowRing.setStyle(PaintStyle.Stroke);
  slowRing.setStrokeWidth(5);
  const projectileFills = new Map<string, SkPaint>();
  const projectileFill = (towerDefinitionId: string) => {
    let paint = projectileFills.get(towerDefinitionId);
    if (!paint) {
      paint = fillPaint(getTowerLook(towerDefinitionId).color);
      projectileFills.set(towerDefinitionId, paint);
    }
    return paint;
  };
  const projectileEdge = fillPaint('#FFFFFF');
  const barBack = fillPaint('#1B1B1B');
  const barFill = fillPaint('#F6F1E1');

  return ({ enemies, projectiles }) =>
    createPicture(
      (canvas) => {
        for (const { definitionId, position, healthFraction, isSlowed } of enemies) {
          const sprite = sprites.get(definitionId) ?? fallback;
          canvas.save();
          canvas.translate(position.x, position.y);
          canvas.drawPath(sprite.path, sprite.fill);
          canvas.drawPath(sprite.path, outline);
          if (isSlowed) canvas.drawCircle(0, 0, sprite.radius + SLOW_RING_GAP, slowRing);
          if (healthFraction < 1) {
            const { width, height, gap } = HEALTH_BAR;
            const top = -sprite.radius - gap - height;
            canvas.drawRect(Skia.XYWHRect(-width / 2, top, width, height), barBack);
            canvas.drawRect(
              Skia.XYWHRect(-width / 2, top, width * healthFraction, height),
              barFill,
            );
          }
          canvas.restore();
        }
        for (const { towerDefinitionId, position } of projectiles) {
          canvas.drawCircle(position.x, position.y, PROJECTILE_RADIUS + 3, projectileEdge);
          canvas.drawCircle(
            position.x,
            position.y,
            PROJECTILE_RADIUS,
            projectileFill(towerDefinitionId),
          );
        }
      },
      { width: MAP_WIDTH, height: MAP_HEIGHT },
    );
}
