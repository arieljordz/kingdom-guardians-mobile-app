import {
  createPicture,
  PaintStyle,
  Skia,
  type SkCanvas,
  type SkPaint,
  type SkPath,
  type SkPicture,
} from '@shopify/react-native-skia';

import { MAP_HEIGHT, MAP_WIDTH } from '@/engine/math/viewport';
import type { GameSnapshot, HeroSnapshot } from '@/engine/snapshot';

import { colors } from '@/presentation/theme/theme';

import { TOWER_RADIUS } from './battlefieldLayout';
import type { Effect } from './effects';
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
const HOLD_FRAME_GAP = 8;
const BOOST_RING_GAP = 14;
const PROJECTILE_RADIUS = 9;
const HERO_RADIUS = 26;
/** A sword, centered on 0,0. */
const HERO_SYMBOL = 'M 0 16 V -16 M -9 6 H 9';
const DESTINATION_SYMBOL = 'M -12 -12 L 12 12 M -12 12 L 12 -12';

/** How far enemies bounce as they walk. Based on position, so held enemies stand still. */
const STEP_BOUNCE = { height: 4, strideLength: 11 };
const STUNNED_SYMBOL = 'M -20 -20 L 20 20 M -20 20 L 20 -20';
const BURST_DOTS = 7;
const BURST_DOT_RADIUS = 6;

export type BattlePainter = (
  battle: GameSnapshot,
  effects: readonly Effect[],
  hasReducedEffects: boolean,
) => SkPicture;

function parsePath(svg: string): SkPath {
  const path = Skia.Path.MakeFromSVGString(svg);
  if (!path) throw new Error(`Invalid shape "${svg}"`);
  return path;
}

function polygonPath(sides: number, radius: number): SkPath {
  const points = Array.from({ length: sides }, (_, index) => {
    const angle = (index / sides) * Math.PI * 2 - Math.PI / 2;
    return `${Math.cos(angle) * radius} ${Math.sin(angle) * radius}`;
  });
  return parsePath(`M ${points.join(' L ')} Z`);
}

function fillPaint(color: string): SkPaint {
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  paint.setColor(Skia.Color(color));
  return paint;
}

function strokePaint(color: string, width: number): SkPaint {
  const paint = fillPaint(color);
  paint.setStyle(PaintStyle.Stroke);
  paint.setStrokeWidth(width);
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
  const outline = strokePaint('#1B1B1B', 5);
  const slowRing = strokePaint('#9FE3FF', 5);
  const holdFrame = strokePaint(colors.accent, 6);
  const boostRing = strokePaint(colors.accent, 7);
  const heroFill = fillPaint(colors.hero);
  const heroLine = strokePaint(colors.text, 5);
  const heroSymbol = parsePath(HERO_SYMBOL);
  const destinationSymbol = parsePath(DESTINATION_SYMBOL);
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

  const stunnedSymbol = parsePath(STUNNED_SYMBOL);
  const dangerLine = strokePaint(colors.danger, 8);
  const dangerFill = fillPaint(colors.dangerFill);
  const effectPaints = new Map<string, { fill: SkPaint; line: SkPaint }>();
  const getEffectPaints = (color: string) => {
    let paints = effectPaints.get(color);
    if (!paints) {
      paints = { fill: fillPaint(color), line: strokePaint(color, 7) };
      effectPaints.set(color, paints);
    }
    return paints;
  };

  const drawEffect = (canvas: SkCanvas, effect: Effect) => {
    const progress = Math.min(effect.ageSeconds / effect.durationSeconds, 1);
    const { fill, line } = getEffectPaints(effect.color);
    const { x, y } = effect.position;
    const radius = effect.radius * (0.3 + 0.7 * progress);
    if (effect.kind === 'ring') {
      line.setAlphaf(1 - progress);
      canvas.drawCircle(x, y, radius, line);
      return;
    }
    fill.setAlphaf(1 - progress);
    for (let dot = 0; dot < BURST_DOTS; dot++) {
      const angle = (dot / BURST_DOTS) * Math.PI * 2;
      const dotX = x + Math.cos(angle) * radius;
      const dotY = y + Math.sin(angle) * radius;
      canvas.drawCircle(dotX, dotY, BURST_DOT_RADIUS, fill);
    }
  };

  const drawHealthBar = (canvas: SkCanvas, radius: number, healthFraction: number) => {
    if (healthFraction >= 1) return;
    const { width, height, gap } = HEALTH_BAR;
    const top = -radius - gap - height;
    canvas.drawRect(Skia.XYWHRect(-width / 2, top, width, height), barBack);
    canvas.drawRect(Skia.XYWHRect(-width / 2, top, width * healthFraction, height), barFill);
  };

  const drawHero = (canvas: SkCanvas, hero: HeroSnapshot) => {
    if (hero.health <= 0) return;
    if (hero.destination) {
      canvas.save();
      canvas.translate(hero.destination.x, hero.destination.y);
      canvas.drawPath(destinationSymbol, heroLine);
      canvas.restore();
    }
    canvas.save();
    canvas.translate(hero.position.x, hero.position.y);
    canvas.drawCircle(0, 0, HERO_RADIUS, heroFill);
    canvas.drawCircle(0, 0, HERO_RADIUS, heroLine);
    canvas.drawPath(heroSymbol, heroLine);
    drawHealthBar(canvas, HERO_RADIUS, hero.health / hero.maxHealth);
    canvas.restore();
  };

  return (
    { enemies, projectiles, hero, boostedTowers, stunnedTowers },
    effects,
    hasReducedEffects,
  ) =>
    createPicture(
      (canvas) => {
        for (const { x, y } of boostedTowers) {
          canvas.drawCircle(x, y, TOWER_RADIUS + BOOST_RING_GAP, boostRing);
        }
        for (const { position, warning } of enemies) {
          if (!warning) continue;
          canvas.drawCircle(position.x, position.y, warning.radius * warning.progress, dangerFill);
          canvas.drawCircle(position.x, position.y, warning.radius, dangerLine);
        }
        for (const { x, y } of stunnedTowers) {
          canvas.save();
          canvas.translate(x, y);
          canvas.drawPath(stunnedSymbol, dangerLine);
          canvas.restore();
        }
        for (const { definitionId, position, healthFraction, isSlowed, isHeld } of enemies) {
          const sprite = sprites.get(definitionId) ?? fallback;
          canvas.save();
          const stride = (position.x + position.y) / STEP_BOUNCE.strideLength;
          const bounce = hasReducedEffects ? 0 : Math.abs(Math.sin(stride)) * STEP_BOUNCE.height;
          canvas.translate(position.x, position.y - bounce);
          canvas.drawPath(sprite.path, sprite.fill);
          canvas.drawPath(sprite.path, outline);
          if (isSlowed) canvas.drawCircle(0, 0, sprite.radius + SLOW_RING_GAP, slowRing);
          if (isHeld) {
            const half = sprite.radius + HOLD_FRAME_GAP;
            canvas.drawRect(Skia.XYWHRect(-half, -half, half * 2, half * 2), holdFrame);
          }
          drawHealthBar(canvas, sprite.radius, healthFraction);
          canvas.restore();
        }
        drawHero(canvas, hero);
        for (const { towerDefinitionId, position } of projectiles) {
          canvas.drawCircle(position.x, position.y, PROJECTILE_RADIUS + 3, projectileEdge);
          canvas.drawCircle(
            position.x,
            position.y,
            PROJECTILE_RADIUS,
            projectileFill(towerDefinitionId),
          );
        }
        for (const effect of effects) drawEffect(canvas, effect);
      },
      { width: MAP_WIDTH, height: MAP_HEIGHT },
    );
}
