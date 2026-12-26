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
import type { EnemySnapshot, GameSnapshot, HazardSnapshot, HeroSnapshot } from '@/engine/snapshot';
import { colors } from '@/presentation/theme/colors';

import type { BattleActions } from './battleActions';
import type { BattleArt } from './battleArt';
import {
  getEnemyWidth,
  getShotAngle,
  getShotHeight,
  getWalkFrame,
  HERO_WIDTH,
  TOWER_BODY_OFFSET,
  TOWER_RADIUS,
} from './battlefieldLayout';
import { TOWER_ATTACKS } from './battleManifest';
import type { Effect } from './effects';
import { drawSprite, drawSpriteAt, type Sprite } from './sprites';
import { createSpriteSet } from './spriteSet';
import { getTowerColor } from './towerLooks';

/** Units without a picture are plain circles. */
const PLAIN_UNIT = { radius: 25, top: 50 };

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
const FROST_SYMBOL =
  'M 0 -30 V 30 M -26 -15 L 26 15 M -26 15 L 26 -15 M -8 -26 L 0 -18 L 8 -26 M -8 26 L 0 18 L 8 26';
/** Between strikes, hazards only leave a mark, so the battle stays easy to read. */
const IDLE_HAZARD_ALPHA = 0.5;
/** The moving heap of earth above a burrowed enemy, and the clods that roll off it. */
const MOUND = {
  heap: 'M -46 10 C -44 -8 -30 -34 -4 -36 C 22 -38 42 -12 46 10 C 24 20 -24 20 -46 10 Z',
  light: 'M -26 -8 C -20 -24 -8 -30 4 -28 C 12 -26 18 -20 22 -12 C 8 -20 -12 -18 -26 -8 Z',
  clods: [
    { x: -40, y: 8, radius: 8 },
    { x: -14, y: 15, radius: 6 },
    { x: 16, y: 14, radius: 9 },
    { x: 42, y: 7, radius: 6 },
  ],
  bounce: 5,
};

/** Pictures of effects fade out after this share of their animation. Smoke clears sooner. */
const FADE_START = { unit: 0.65, other: 0.4 };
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
    {
      x: number;
      y: number;
      angle: number;
      isFacingLeft: boolean;
      travelled: number;
      /** Where in its walk a unit started. */
      readonly offset: number;
      frame: number;
    }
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
        travelled: 0,
        offset: this.seen++ * STEP_OFFSET,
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

  /** Whether a unit that left the battle faced left. Keeps it in memory for another frame. */
  wasFacingLeft(id: string): boolean {
    const entry = this.entries.get(id);
    if (entry) entry.frame = this.frame;
    return entry?.isFacingLeft ?? false;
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
export function createBattlePainter(art: BattleArt, actions: BattleActions): BattlePainter {
  const sprites = createSpriteSet(art);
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
  const frostSymbol = parsePath(FROST_SYMBOL);
  const frostLine = strokePaint(colors.battlefield.frost, 6);
  const frostFill = fillPaint(colors.battlefield.frostFill);
  const moundHeap = parsePath(MOUND.heap);
  const moundTop = parsePath(MOUND.light);
  const moundEdge = strokePaint(colors.battlefield.outline, 5);
  const moundClodEdge = fillPaint(colors.battlefield.outline);
  const moundFill = fillPaint(colors.battlefield.mound);
  const moundLight = fillPaint(colors.battlefield.moundLight);
  const plainEnemy = fillPaint(colors.status.danger);
  const plainHero = fillPaint(colors.status.magic);
  const fadePaint = Skia.Paint();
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

  const drawUnit = (
    canvas: SkCanvas,
    sprite: Sprite | undefined,
    isFacingLeft: boolean,
    plain: SkPaint,
  ) => {
    if (!sprite) {
      canvas.drawCircle(0, -PLAIN_UNIT.radius, PLAIN_UNIT.radius, plain);
      return;
    }
    canvas.save();
    if (isFacingLeft) canvas.scale(-1, 1);
    drawSprite(canvas, sprite);
    canvas.restore();
  };

  /** Shows where a burrowed enemy is, without a health bar because nothing can hit it. */
  const drawMound = (canvas: SkCanvas, travelled: number) => {
    canvas.drawPath(moundHeap, moundEdge);
    canvas.drawPath(moundHeap, moundFill);
    canvas.drawPath(moundTop, moundLight);
    MOUND.clods.forEach(({ x, y, radius }, index) => {
      const top = y - Math.abs(Math.sin(travelled / 12 + index * 2)) * MOUND.bounce;
      canvas.drawCircle(x, top, radius + 2.5, moundClodEdge);
      canvas.drawCircle(x, top, radius, index % 2 ? moundLight : moundFill);
    });
  };

  const drawHazard = (canvas: SkCanvas, { position, radius, warningProgress }: HazardSnapshot) => {
    const isWarning = warningProgress !== null;
    canvas.save();
    canvas.translate(position.x, position.y);
    if (isWarning) canvas.drawCircle(0, 0, radius * warningProgress, frostFill);
    frostLine.setAlphaf(isWarning ? 1 : IDLE_HAZARD_ALPHA);
    canvas.drawCircle(0, 0, radius, frostLine);
    canvas.drawPath(frostSymbol, frostLine);
    canvas.restore();
  };

  const drawEnemy = (canvas: SkCanvas, enemy: EnemySnapshot, hasReducedEffects: boolean) => {
    const { id, definitionId, position, healthFraction, isSlowed, isHeld } = enemy;
    const { still, walk } = sprites.enemies.get(definitionId) ?? {};
    const top = still?.top ?? PLAIN_UNIT.top;
    const width = getEnemyWidth(definitionId);
    canvas.save();
    canvas.translate(position.x, position.y);
    const { isFacingLeft, travelled, offset } = headings.update(id, position.x, position.y);
    if (enemy.isUnderground) {
      drawMound(canvas, hasReducedEffects ? 0 : travelled);
      canvas.restore();
      return;
    }
    if (isSlowed) {
      drawFeetRing(canvas, width, slowFill);
      drawFeetRing(canvas, width, slowRing);
    }
    if (isHeld) drawFeetRing(canvas, width * 1.2, holdRing);
    const isWalking = !isHeld && !hasReducedEffects;
    const step = isWalking ? walk?.[getWalkFrame(definitionId, offset + travelled)] : undefined;
    drawUnit(canvas, step ?? still, isFacingLeft, plainEnemy);
    drawHealthBar(canvas, -top - 4, healthFraction, enemyBar);
    if (isHeld) {
      canvas.translate(0, -top - 28);
      canvas.drawPath(holdSymbol, holdLine);
    }
    canvas.restore();
  };

  const drawHero = (
    canvas: SkCanvas,
    hero: HeroSnapshot,
    elapsedSeconds: number,
    { hasReducedEffects, isHeroSelected }: PaintOptions,
  ) => {
    if (hero.health <= 0) return;
    const { still, walk, attack } = sprites.heroes.get(hero.definitionId) ?? {};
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
    const heading = headings.update('hero', x, y);
    let frame: Sprite | undefined;
    if (hero.destination) {
      // Walking comes first, or the hero would slide while striking.
      frame = walk?.[getWalkFrame(hero.definitionId, heading.travelled)];
    } else {
      const blow = actions.getHeroBlow(elapsedSeconds);
      if (blow) {
        heading.isFacingLeft = blow.isFacingLeft;
        frame = attack?.[blow.frame];
      }
    }
    if (hasReducedEffects) frame = undefined;
    drawUnit(canvas, frame ?? still, heading.isFacingLeft, plainHero);
    const top = still?.top ?? PLAIN_UNIT.top;
    drawHealthBar(canvas, -top - 8, hero.health / hero.maxHealth, heroBar);
    canvas.restore();
  };

  /** Lays the turned or shooting crew over the still picture of its tower. */
  const drawCrew = (
    canvas: SkCanvas,
    { id, definitionId, level, position }: GameSnapshot['towers'][number],
    elapsedSeconds: number,
    isStill: boolean,
  ) => {
    const { restDirection, columns } = TOWER_ATTACKS[definitionId] ?? {};
    // A base without its turning part needs a frame at all times.
    const rest = restDirection === undefined || !columns ? null : restDirection * columns;
    const frame = actions.getTowerFrame(id, elapsedSeconds, isStill) ?? rest;
    const sprite =
      frame === null ? undefined : sprites.crews.get(definitionId)?.[level - 1]?.[frame];
    if (sprite) drawSpriteAt(canvas, sprite, position.x, position.y);
  };

  /** The shape of a shot whose picture could not be loaded. */
  const drawPlainShot = (
    canvas: SkCanvas,
    towerId: string,
    { x, y }: { x: number; y: number },
    angle: number,
  ) => {
    if (towerId === 'archer') {
      const dx = (Math.cos(angle) * ARROW_LENGTH) / 2;
      const dy = (Math.sin(angle) * ARROW_LENGTH) / 2;
      canvas.drawLine(x - dx, y - dy, x + dx, y + dy, arrowEdge);
      canvas.drawLine(x - dx, y - dy, x + dx, y + dy, arrowLine);
      return;
    }
    const { fill } = getColorPaints(getTowerColor(towerId));
    if (GLOWING_SHOTS.has(towerId)) {
      fill.setAlphaf(GLOW.alpha);
      canvas.drawCircle(x, y, GLOW.radius, fill);
      fill.setAlphaf(1);
    }
    canvas.drawCircle(x, y, PROJECTILE_RADIUS + 3, projectileEdge);
    canvas.drawCircle(x, y, PROJECTILE_RADIUS, fill);
  };

  const drawProjectile = (
    canvas: SkCanvas,
    { id, towerDefinitionId, position: { x, y: groundY } }: GameSnapshot['projectiles'][number],
  ) => {
    const { angle: groundAngle, travelled } = headings.update(id, x, groundY);
    // Its direction is unknown until it has moved.
    if (travelled === 0) return;
    const y = groundY - getShotHeight(towerDefinitionId, travelled);
    const angle = getShotAngle(towerDefinitionId, groundAngle, travelled);
    const sprite = sprites.projectiles.get(towerDefinitionId);
    if (!sprite) return drawPlainShot(canvas, towerDefinitionId, { x, y }, angle);
    canvas.save();
    canvas.translate(x, y);
    canvas.rotate((angle * 180) / Math.PI, 0, 0);
    drawSprite(canvas, sprite);
    canvas.restore();
  };

  /** Returns whether the effect has pictures to draw. */
  const drawAnimation = (canvas: SkCanvas, effect: Effect, progress: number) => {
    const { animation, position, radius } = effect;
    const frames = animation && sprites.effects.get(animation.key);
    const sprite = frames?.[Math.min(Math.floor(progress * frames.length), frames.length - 1)];
    if (!animation || !sprite) return false;
    const { unitId, isArea } = animation;
    canvas.save();
    canvas.translate(position.x, position.y);
    if (unitId && headings.wasFacingLeft(unitId)) canvas.scale(-1, 1);
    if (isArea) canvas.scale(radius, radius);
    const fadeStart = unitId ? FADE_START.unit : FADE_START.other;
    fadePaint.setAlphaf(Math.min((1 - progress) / (1 - fadeStart), 1));
    drawSprite(canvas, sprite, fadePaint);
    canvas.restore();
    return true;
  };

  const drawEffect = (canvas: SkCanvas, effect: Effect) => {
    const progress = Math.min(effect.ageSeconds / effect.durationSeconds, 1);
    if (drawAnimation(canvas, effect, progress) && !effect.animation?.hasRing) return;
    const { fill, line } = getColorPaints(effect.color);
    const { x, y } = effect.position;
    // Next to a picture, the ring shows the real edge from the start.
    const growth = effect.animation?.hasRing ? 1 : 0.3 + 0.7 * progress;
    const radius = effect.radius * growth;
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

  return (battle, effects, options) => {
    const { enemies, projectiles, hero, towers, boostedTowers, stunnedTowers } = battle;
    return createPicture(
      (canvas) => {
        headings.startFrame();
        for (const tower of towers) {
          drawCrew(canvas, tower, battle.elapsedSeconds, options.hasReducedEffects);
        }
        for (const { x, y } of boostedTowers) canvas.drawCircle(x, y, TOWER_RADIUS + 10, boostRing);
        for (const hazard of battle.hazards) drawHazard(canvas, hazard);
        for (const { position, warning } of enemies) {
          if (!warning) continue;
          canvas.drawCircle(position.x, position.y, warning.radius * warning.progress, dangerFill);
          canvas.drawCircle(position.x, position.y, warning.radius, dangerLine);
        }
        // Fallen enemies and broken ground lie under the feet of the others.
        const isOnGround = ({ animation }: Effect) => animation?.isOnGround === true;
        for (const effect of effects) if (isOnGround(effect)) drawEffect(canvas, effect);
        // Lower on the map is nearer to the viewer.
        const byDepth = [...enemies].sort((a, b) => a.position.y - b.position.y);
        for (const enemy of byDepth) drawEnemy(canvas, enemy, options.hasReducedEffects);
        drawHero(canvas, hero, battle.elapsedSeconds, options);
        for (const { x, y } of stunnedTowers) {
          canvas.save();
          canvas.translate(x, y - TOWER_BODY_OFFSET);
          canvas.drawPath(stunnedSymbol, dangerLine);
          canvas.restore();
        }
        for (const projectile of projectiles) drawProjectile(canvas, projectile);
        for (const effect of effects) if (!isOnGround(effect)) drawEffect(canvas, effect);
        headings.endFrame();
      },
      { width: MAP_WIDTH, height: MAP_HEIGHT },
    );
  };
}
