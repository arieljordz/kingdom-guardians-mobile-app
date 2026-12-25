import {
  createPicture,
  PaintStyle,
  Skia,
  StrokeCap,
  type SkCanvas,
  type SkPaint,
  type SkPath,
  type SkPicture,
} from '@shopify/react-native-skia';

import { MAP_HEIGHT, MAP_WIDTH } from '@/engine/math/viewport';
import type { EnemySnapshot, GameSnapshot, HeroSnapshot } from '@/engine/snapshot';
import { colors } from '@/presentation/theme';

import type { BattleArt } from './battleArt';
import { getEnemyWidth, getWalkFrame, TOWER_BODY_OFFSET, TOWER_RADIUS } from './battlefieldLayout';
import type { Effect } from './effects';
import { ANCHORS, createSprite, createWalkSprites, drawSprite, type Sprite } from './sprites';
import { getTowerColor } from './towerLooks';

const HERO_WIDTH = 142;
const UNKNOWN_ENEMY_RADIUS = 25;

const HEALTH_BAR = { width: 60, height: 9, border: 3 };
const FEET = { widthShare: 0.36, heightShare: 0.13 };
const PROJECTILE_RADIUS = 9;
/** Magic shots shine. */
const GLOW = { radius: 20, alpha: 0.35 };
const GLOWING_SHOTS: ReadonlySet<string> = new Set(['mage', 'frost']);
const ARROW_LENGTH = 30;
const DESTINATION_SYMBOL = 'M -12 -9 L 12 9 M -12 9 L 12 -9';
const HOLD_SYMBOL = 'M -8 0 V -10 C -8 -22 8 -22 8 -10 V 0 M -12 0 H 12 V 16 H -12 Z';
const STUNNED_SYMBOL = 'M -20 -20 L 20 20 M -20 20 L 20 -20';

/** How far the hero bounces while walking. Enemies have walking frames instead. */
const STEP_BOUNCE = { height: 5, strideLength: 11 };
/** Each enemy starts this much further into its walk, so a group does not march in step. */
const STEP_OFFSET = 19;
const BURST_DOTS = 7;
const BURST_DOT_RADIUS = 6;

export interface PaintOptions {
  readonly hasReducedEffects: boolean;
  readonly isHeroSelected: boolean;
}

export type BattlePainter = (
  battle: GameSnapshot,
  effects: readonly Effect[],
  options: PaintOptions,
) => SkPicture;

/** Remembers which way and how far things move, because snapshots only hold positions. */
class Headings {
  private readonly entries = new Map<
    string,
    { x: number; y: number; angle: number; isFacingLeft: boolean; travelled: number; frame: number }
  >();
  private frame = 0;
  private seen = 0;

  startFrame(): void {
    this.frame++;
  }

  update(id: string, x: number, y: number) {
    let entry = this.entries.get(id);
    if (!entry) {
      entry = {
        x,
        y,
        angle: 0,
        isFacingLeft: false,
        travelled: this.seen++ * STEP_OFFSET,
        frame: this.frame,
      };
      this.entries.set(id, entry);
    }
    const dx = x - entry.x;
    const dy = y - entry.y;
    if (dx !== 0 || dy !== 0) entry.angle = Math.atan2(dy, dx);
    entry.travelled += Math.hypot(dx, dy);
    // Vertical roads keep the last direction.
    if (Math.abs(dx) > Math.abs(dy)) entry.isFacingLeft = dx < 0;
    entry.x = x;
    entry.y = y;
    entry.frame = this.frame;
    return entry;
  }

  /** Forgets everything that was not drawn this frame. */
  endFrame(): void {
    for (const [id, entry] of this.entries) {
      if (entry.frame !== this.frame) this.entries.delete(id);
    }
  }
}

function parsePath(svg: string): SkPath {
  const path = Skia.Path.MakeFromSVGString(svg);
  if (!path) throw new Error(`Invalid shape "${svg}"`);
  return path;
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
  paint.setStrokeCap(StrokeCap.Round);
  return paint;
}

/** Builds sprites and paints once, then draws everything that moves into one picture per frame. */
export function createBattlePainter(art: BattleArt): BattlePainter {
  const sprites = new Map<string, Sprite>();
  for (const [id, image] of art.enemies) {
    const width = getEnemyWidth(id);
    sprites.set(id, createSprite(image, width, ANCHORS.unit));
  }
  const walks = new Map(
    Array.from(art.enemyWalks, ([id, sheet]) => [
      id,
      createWalkSprites(sheet, getEnemyWidth(id), ANCHORS.unit),
    ]),
  );
  const heroSprites = new Map(
    Array.from(art.heroes, ([id, image]) => [id, createSprite(image, HERO_WIDTH, ANCHORS.unit)]),
  );
  const headings = new Headings();

  const slowRing = strokePaint(colors.battlefield.slow, 6);
  const slowFill = fillPaint(colors.battlefield.slow);
  slowFill.setAlphaf(0.4);
  const holdRing = strokePaint(colors.battlefield.boost, 7);
  const holdLine = strokePaint(colors.battlefield.boost, 5);
  const holdSymbol = parsePath(HOLD_SYMBOL);
  const boostRing = strokePaint(colors.battlefield.boost, 7);
  const selectRing = strokePaint(colors.battlefield.range, 6);
  const markerEdge = strokePaint(colors.border.ink, 12);
  const markerLine = strokePaint(colors.battlefield.range, 6);
  const destinationSymbol = parsePath(DESTINATION_SYMBOL);
  const stunnedSymbol = parsePath(STUNNED_SYMBOL);
  const dangerLine = strokePaint(colors.battlefield.danger, 8);
  const dangerFill = fillPaint(colors.battlefield.dangerFill);
  const unknownEnemy = fillPaint(colors.status.danger);
  const barBack = fillPaint(colors.battlefield.outline);
  const enemyBar = fillPaint(colors.battlefield.health);
  const heroBar = fillPaint(colors.battlefield.heroHealth);
  const arrowEdge = strokePaint(colors.border.ink, 9);
  const arrowLine = strokePaint(colors.battlefield.arrow, 4);
  const projectileEdge = fillPaint(colors.text.primary);

  const colorPaints = new Map<string, { fill: SkPaint; line: SkPaint }>();
  const getColorPaints = (color: string) => {
    let paints = colorPaints.get(color);
    if (!paints) {
      paints = { fill: fillPaint(color), line: strokePaint(color, 7) };
      colorPaints.set(color, paints);
    }
    return paints;
  };

  const drawFeetRing = (canvas: SkCanvas, width: number, paint: SkPaint) => {
    const radiusX = width * FEET.widthShare;
    const radiusY = width * FEET.heightShare;
    const y = width * 0.13;
    canvas.drawOval(Skia.XYWHRect(-radiusX, y - radiusY, radiusX * 2, radiusY * 2), paint);
  };

  const drawHealthBar = (canvas: SkCanvas, y: number, healthFraction: number, fill: SkPaint) => {
    if (healthFraction >= 1) return;
    const { width, height, border } = HEALTH_BAR;
    const left = -width / 2;
    canvas.drawRect(
      Skia.XYWHRect(left - border, y - border, width + border * 2, height + border * 2),
      barBack,
    );
    canvas.drawRect(Skia.XYWHRect(left, y, width * Math.max(healthFraction, 0), height), fill);
  };

  const drawUnit = (canvas: SkCanvas, sprite: Sprite, isFacingLeft: boolean, bounce = 0) => {
    canvas.save();
    canvas.translate(0, -bounce);
    if (isFacingLeft) canvas.scale(-1, 1);
    drawSprite(canvas, sprite);
    canvas.restore();
  };

  const drawEnemy = (canvas: SkCanvas, enemy: EnemySnapshot, hasReducedEffects: boolean) => {
    const { id, definitionId, position, healthFraction, isSlowed, isHeld } = enemy;
    const sprite = sprites.get(definitionId);
    canvas.save();
    canvas.translate(position.x, position.y);
    if (!sprite) {
      canvas.drawCircle(0, 0, UNKNOWN_ENEMY_RADIUS, unknownEnemy);
      canvas.restore();
      return;
    }
    const { width } = sprite.target;
    if (isSlowed) {
      drawFeetRing(canvas, width, slowFill);
      drawFeetRing(canvas, width, slowRing);
    }
    if (isHeld) drawFeetRing(canvas, width * 1.2, holdRing);
    const { isFacingLeft, travelled } = headings.update(id, position.x, position.y);
    const isWalking = !isHeld && !hasReducedEffects;
    const step = isWalking
      ? walks.get(definitionId)?.[getWalkFrame(definitionId, travelled)]
      : undefined;
    drawUnit(canvas, step ?? sprite, isFacingLeft);
    drawHealthBar(canvas, -sprite.top - 4, healthFraction, enemyBar);
    if (isHeld) {
      canvas.translate(0, -sprite.top - 28);
      canvas.drawPath(holdSymbol, holdLine);
    }
    canvas.restore();
  };

  const drawHero = (
    canvas: SkCanvas,
    hero: HeroSnapshot,
    { hasReducedEffects, isHeroSelected }: PaintOptions,
  ) => {
    const sprite = heroSprites.get(hero.definitionId);
    if (hero.health <= 0 || !sprite) return;
    if (hero.destination) {
      canvas.save();
      canvas.translate(hero.destination.x, hero.destination.y);
      canvas.drawPath(destinationSymbol, markerEdge);
      canvas.drawPath(destinationSymbol, markerLine);
      canvas.restore();
    }
    canvas.save();
    canvas.translate(hero.position.x, hero.position.y);
    if (isHeroSelected) drawFeetRing(canvas, HERO_WIDTH * 1.25, selectRing);
    const { x, y } = hero.position;
    const { isFacingLeft } = headings.update('hero', x, y);
    const isBouncing = hero.destination !== null && !hasReducedEffects;
    const stride = (x + y) / STEP_BOUNCE.strideLength;
    const bounce = isBouncing ? Math.abs(Math.sin(stride)) * STEP_BOUNCE.height : 0;
    drawUnit(canvas, sprite, isFacingLeft, bounce);
    drawHealthBar(canvas, -sprite.top - 8, hero.health / hero.maxHealth, heroBar);
    canvas.restore();
  };

  const drawProjectile = (
    canvas: SkCanvas,
    { id, towerDefinitionId, position: { x, y } }: GameSnapshot['projectiles'][number],
  ) => {
    const { angle } = headings.update(id, x, y);
    if (towerDefinitionId === 'archer') {
      const dx = (Math.cos(angle) * ARROW_LENGTH) / 2;
      const dy = (Math.sin(angle) * ARROW_LENGTH) / 2;
      canvas.drawLine(x - dx, y - dy, x + dx, y + dy, arrowEdge);
      canvas.drawLine(x - dx, y - dy, x + dx, y + dy, arrowLine);
      return;
    }
    const { fill } = getColorPaints(getTowerColor(towerDefinitionId));
    if (GLOWING_SHOTS.has(towerDefinitionId)) {
      fill.setAlphaf(GLOW.alpha);
      canvas.drawCircle(x, y, GLOW.radius, fill);
      fill.setAlphaf(1);
    }
    canvas.drawCircle(x, y, PROJECTILE_RADIUS + 3, projectileEdge);
    canvas.drawCircle(x, y, PROJECTILE_RADIUS, fill);
  };

  const drawEffect = (canvas: SkCanvas, effect: Effect) => {
    const progress = Math.min(effect.ageSeconds / effect.durationSeconds, 1);
    const { fill, line } = getColorPaints(effect.color);
    const { x, y } = effect.position;
    const radius = effect.radius * (0.3 + 0.7 * progress);
    if (effect.kind === 'ring') {
      line.setAlphaf(1 - progress);
      canvas.drawCircle(x, y, radius, line);
      line.setAlphaf(1);
      return;
    }
    fill.setAlphaf(1 - progress);
    for (let dot = 0; dot < BURST_DOTS; dot++) {
      const angle = (dot / BURST_DOTS) * Math.PI * 2;
      const dotX = x + Math.cos(angle) * radius;
      const dotY = y + Math.sin(angle) * radius;
      canvas.drawCircle(dotX, dotY, BURST_DOT_RADIUS, fill);
    }
    // Projectiles share these paints.
    fill.setAlphaf(1);
  };

  return ({ enemies, projectiles, hero, boostedTowers, stunnedTowers }, effects, options) =>
    createPicture(
      (canvas) => {
        headings.startFrame();
        for (const { x, y } of boostedTowers) canvas.drawCircle(x, y, TOWER_RADIUS + 10, boostRing);
        for (const { position, warning } of enemies) {
          if (!warning) continue;
          canvas.drawCircle(position.x, position.y, warning.radius * warning.progress, dangerFill);
          canvas.drawCircle(position.x, position.y, warning.radius, dangerLine);
        }
        // Lower on the map is nearer to the viewer.
        const byDepth = [...enemies].sort((a, b) => a.position.y - b.position.y);
        for (const enemy of byDepth) drawEnemy(canvas, enemy, options.hasReducedEffects);
        drawHero(canvas, hero, options);
        for (const { x, y } of stunnedTowers) {
          canvas.save();
          canvas.translate(x, y - TOWER_BODY_OFFSET);
          canvas.drawPath(stunnedSymbol, dangerLine);
          canvas.restore();
        }
        for (const projectile of projectiles) drawProjectile(canvas, projectile);
        for (const effect of effects) drawEffect(canvas, effect);
        headings.endFrame();
      },
      { width: MAP_WIDTH, height: MAP_HEIGHT },
    );
}
