import '../support/skia';

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { Skia, type SkImage } from '@shopify/react-native-skia';

import { GameSession } from '@/application/GameSession';
import { getCatalog } from '@/content';
import type { GameEvent } from '@/engine/events';
import type { GameSnapshot } from '@/engine/snapshot';
import { BattleActions, getDirection } from '@/presentation/game/battleActions';
import { createLevelManifest, loadBattleArt, type BattleArt } from '@/presentation/game/battleArt';
import { getShotAngle, getShotHeight } from '@/presentation/game/battlefieldLayout';
import {
  battleManifest,
  EFFECT_SIZES,
  HERO_ATTACK_SHEET,
  HIT_ANIMATIONS,
  PROJECTILE_SPRITES,
  TOWER_ATTACKS,
  TOWER_PICTURE_WIDTH,
} from '@/presentation/game/battleManifest';
import { createBattlePainter } from '@/presentation/game/battlePicture';
import { createEffect, EffectLayer, type Effect } from '@/presentation/game/effects';
import { getTowerImage } from '@/presentation/game/spriteSet';
import { scatterDecorations } from '@/presentation/game/terrain';

const ASSETS = join(__dirname, '../../assets');
const { towers: allTowers, enemies: allEnemies, heroes, levels } = getCatalog();
const level = levels[0]!;
const ARCHER_SHEET = TOWER_ATTACKS.archer!;

function findFile(key: string): string | undefined {
  return ['png', 'webp', 'jpg']
    .map((extension) => join(ASSETS, `${key}.${extension}`))
    .find((file) => existsSync(file));
}

function readImage(key: string): SkImage {
  const data = Skia.Data.fromBytes(new Uint8Array(readFileSync(findFile(key)!)));
  const image = Skia.Image.MakeImageFromEncoded(data);
  if (!image) throw new Error(`${key} is not a picture`);
  return image;
}

function readArt(): BattleArt {
  return new Map(Array.from(battleManifest.keys(), (key) => [key, readImage(key)]));
}

describe('battle manifest', () => {
  it('names every picture after its file', () => {
    for (const [key, { source }] of battleManifest) {
      expect(key).toMatch(/^[a-z]+(\/[a-z0-9]+(-[a-z0-9]+)*)+$/);
      expect(findFile(key)).toBeDefined();
      // Tests get the path of a picture instead of its number.
      const { testUri } = source as unknown as { testUri: string };
      expect(testUri.replace(/\.\w+$/, '')).toMatch(new RegExp(`assets/${key}$`));
    }
  });

  it('describes sheets that divide into whole frames', () => {
    for (const [key, { sheet }] of battleManifest) {
      if (!sheet) continue;
      const image = readImage(key);
      expect(image.width() % sheet.columns).toBe(0);
      expect(image.height() % Math.ceil(sheet.frames / sheet.columns)).toBe(0);
    }
  });

  it('only refers to pictures that exist', () => {
    const keys = [
      ...Object.values(HIT_ANIMATIONS),
      ...Object.values(PROJECTILE_SPRITES).map(({ key }) => key),
    ];
    for (const key of keys) expect(battleManifest.has(key)).toBe(true);
    const effects = Array.from(battleManifest.keys()).filter((key) => key.startsWith('effects/'));
    expect(Object.keys(EFFECT_SIZES).sort()).toEqual(effects.sort());
  });

  it('covers every tower, enemy and ability', () => {
    for (const { id } of allTowers) {
      expect(TOWER_ATTACKS[id]).toBeDefined();
      expect(PROJECTILE_SPRITES[id]).toBeDefined();
      expect(HIT_ANIMATIONS[id]).toBeDefined();
    }
    for (const { id } of allEnemies) expect(battleManifest.has(`enemies/${id}-defeat`)).toBe(true);
    for (const { id } of heroes.flatMap(({ abilities }) => abilities)) {
      expect(battleManifest.has(`effects/${id}`)).toBe(true);
    }
  });

  it('keeps the moving part of a tower inside its picture', () => {
    for (const [id, { corners }] of Object.entries(TOWER_ATTACKS)) {
      const { columns, directions, frames } = TOWER_ATTACKS[id]!;
      expect(frames).toBe(columns * directions);
      corners.forEach(({ x, y }, index) => {
        const still = readImage(`towers/${id}/level-${index + 1}`);
        const sheet = readImage(`towers/${id}/level-${index + 1}-attack`);
        expect(still.width()).toBe(TOWER_PICTURE_WIDTH);
        expect(x + sheet.width() / columns).toBeLessThanOrEqual(still.width());
        expect(y + sheet.height() / directions).toBeLessThanOrEqual(still.height());
      });
    }
  });
});

describe('loading the art', () => {
  const picture = {} as SkImage;
  const manifest = new Map([
    ['good', { source: 1 }],
    ['broken', { source: 2 }],
  ]);
  let warn: jest.SpyInstance;
  beforeEach(() => (warn = jest.spyOn(console, 'warn').mockImplementation(() => {})));
  afterEach(() => warn.mockRestore());

  it('leaves out a broken picture and tries it again later', async () => {
    const load = jest.fn(async ({ source }: { source: number }) => {
      if (source === 2) throw new Error('broken');
      return picture;
    });
    const art = await loadBattleArt(new Map(), manifest, load);
    expect(Array.from(art.keys())).toEqual(['good']);
    expect(warn).toHaveBeenCalledTimes(1);

    const repaired = jest.fn(async () => picture);
    expect((await loadBattleArt(art, manifest, repaired)).size).toBe(2);
    expect(repaired).toHaveBeenCalledTimes(1);
  });

  it('fails when nothing can be loaded', async () => {
    const load = () => Promise.reject(new Error('broken'));
    await expect(loadBattleArt(new Map(), manifest, load)).rejects.toThrow();
  });
});

describe('the pictures of a level', () => {
  it('cover its terrain and enemies and leave out the other worlds', () => {
    for (const { waves, ...rest } of levels) {
      const manifest = createLevelManifest({ ...rest, waves });
      for (const { enemyId } of waves.flatMap(({ groups }) => groups)) {
        for (const suffix of ['', '-walk', '-defeat']) {
          expect(manifest.has(`enemies/${enemyId}${suffix}`)).toBe(true);
        }
      }
      for (const { kind } of scatterDecorations({ ...rest, waves })) {
        expect(manifest.has(`scenery/${kind}`)).toBe(true);
      }
      expect(Array.from(manifest.keys()).filter((key) => key.includes('/ground/'))).toHaveLength(2);
      for (const key of ['scenery/pad', 'scenery/gate', 'towers/mage/level-1', 'effects/rally']) {
        expect(manifest.has(key)).toBe(true);
      }
    }
    expect(createLevelManifest(level).has('enemies/dragon')).toBe(false);
    expect(createLevelManifest(level).has('scenery/cactus')).toBe(false);
  });
});

describe('attack animations', () => {
  const start = new GameSession(level).getSnapshot();
  const enemy = {
    id: 'e',
    definitionId: 'goblin',
    healthFraction: 1,
    isSlowed: false,
    isHeld: false,
    isUnderground: false,
    warning: null,
  };
  const { position: heroPosition } = start.hero;
  const battle: GameSnapshot = {
    ...start,
    elapsedSeconds: 10,
    towers: [{ id: 't', position: { x: 500, y: 500 } } as GameSnapshot['towers'][number]],
    enemies: [{ ...enemy, position: { x: heroPosition.x - 40, y: heroPosition.y } }],
  };
  const fired: GameEvent = {
    type: 'TowerFired',
    towerId: 't',
    towerDefinitionId: 'archer',
    targetId: 'e',
  };

  it('count directions clockwise from the right', () => {
    const center = { x: 0, y: 0 };
    const targets = [
      [9, 0],
      [9, 9],
      [0, 9],
      [-9, 9],
      [-9, 0],
      [-9, -9],
      [0, -9],
      [9, -9],
    ] as const;
    expect(targets.map(([x, y]) => getDirection(center, { x, y }, 8))).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7,
    ]);
    expect(getDirection(center, { x: 9, y: -0.1 }, 8)).toBe(0);
    expect(getDirection(center, { x: -9, y: 3 }, 1)).toBe(0);
  });

  it('play a shot once and end on the drawn bow', () => {
    const actions = new BattleActions();
    expect(actions.getTowerFrame('t', 10, false)).toBeNull();
    actions.update([fired], battle);
    const { columns, frames } = ARCHER_SHEET;
    const steps = [0, 0.05, 0.15, 0.25, 0.35, 0.45, 0.51, 3].map(
      (age) => actions.getTowerFrame('t', 10 + age, false)! % columns,
    );
    expect(steps).toEqual([1, 1, 2, 3, 4, 5, 0, 0]);
    expect(actions.getTowerFrame('t', 10.2, false)).toBeLessThan(frames);
    // Reduced effects keep the direction but not the movement.
    expect(actions.getTowerFrame('t', 10.2, true)! % columns).toBe(0);
  });

  it('forget a tower that was upgraded or sold', () => {
    const actions = new BattleActions();
    actions.update([fired], battle);
    actions.update([{ type: 'TowerUpgraded', towerId: 't', level: 2 }], battle);
    expect(actions.getTowerFrame('t', 10, false)).toBeNull();
  });

  it('turn the hero towards a target, even one the blow defeated', () => {
    const actions = new BattleActions();
    const attacked: GameEvent = { type: 'HeroAttacked', targetId: 'gone' };
    const defeated: GameEvent = {
      type: 'EnemyDefeated',
      enemyId: 'gone',
      definitionId: 'goblin',
      goldReward: 1,
      position: { x: heroPosition.x + 30, y: heroPosition.y },
    };
    actions.update([{ ...attacked, targetId: 'e' }], battle);
    expect(actions.getHeroBlow(10)).toEqual({ frame: 0, isFacingLeft: true });
    actions.update([attacked, defeated], battle);
    expect(actions.getHeroBlow(10.49)).toEqual({
      frame: HERO_ATTACK_SHEET.frames - 1,
      isFacingLeft: false,
    });
    expect(actions.getHeroBlow(10.5)).toBeNull();
  });

  it('are shorter than every attack cooldown', () => {
    const actions = new BattleActions();
    actions.update([{ type: 'HeroAttacked', targetId: 'e' }], battle);
    for (const { id, tiers } of allTowers) {
      actions.update([{ ...fired, towerDefinitionId: id }], battle);
      for (const { cooldownSeconds } of tiers) {
        const frame = actions.getTowerFrame('t', 10 + cooldownSeconds, false)!;
        expect(frame % TOWER_ATTACKS[id]!.columns).toBe(0);
      }
    }
    for (const { attack } of heroes) {
      expect(actions.getHeroBlow(10 + attack.cooldownSeconds)).toBeNull();
    }
  });
});

describe('shots', () => {
  it.each(['archer', 'mage', 'cannon', 'frost'])('of the %s tower sink to their target', (id) => {
    expect(getShotHeight(id, 0)).toBeGreaterThan(getShotHeight(id, 45));
    expect(getShotHeight(id, 45)).toBeGreaterThan(getShotHeight(id, 90));
    expect(getShotHeight(id, 400)).toBe(getShotHeight(id, 90));
    expect(getShotAngle(id, 0, 0)).toBeGreaterThan(0);
    expect(getShotAngle(id, 1, 400)).toBeCloseTo(1);
  });
});

describe('battle painter', () => {
  /** Plays the start of a battle and returns the pixels of its last frame. */
  function play(
    art: BattleArt,
    seconds: number,
    hasReducedEffects = false,
    towerDefinitionId = 'archer',
  ): Uint8Array {
    const session = new GameSession(level);
    const actions = new BattleActions();
    const effects = new EffectLayer();
    const paint = createBattlePainter(art, actions);
    const options = { hasReducedEffects, isHeroSelected: true };
    session.dispatch({ type: 'BUILD_TOWER', padId: 'pad-1', towerDefinitionId });
    session.dispatch({ type: 'START_WAVE' });
    let picture = paint(session.getSnapshot(), [], options);
    for (let frame = 0; frame < seconds * 30; frame++) {
      const { snapshot, events } = session.advance(1 / 30);
      actions.update(events, snapshot);
      effects.advance(1 / 30);
      effects.add(events, hasReducedEffects);
      picture = paint(snapshot, effects.active, options);
    }
    const surface = Skia.Surface.Make(400, 225)!;
    surface.getCanvas().scale(0.25, 0.25);
    surface.getCanvas().drawPicture(picture);
    return surface.makeImageSnapshot().readPixels() as Uint8Array;
  }
  const countPainted = (pixels: Uint8Array) =>
    pixels.filter((value, index) => index % 4 === 3 && value > 0).length;

  it('draws a battle with all, some or none of its pictures', () => {
    const art = readArt();
    const stills = new Map(Array.from(art).filter(([key]) => !battleManifest.get(key)?.sheet));
    const [all, some, none] = [art, stills, new Map()].map((pictures) => play(pictures, 5));
    for (const pixels of [all!, some!, none!]) expect(countPainted(pixels)).toBeGreaterThan(300);
    expect(all).not.toEqual(some);
    expect(some).not.toEqual(none);
  });

  it.each(['mage', 'cannon', 'frost'])('animates the %s tower', (id) => {
    const art = readArt();
    const stills = new Map(Array.from(art).filter(([key]) => !battleManifest.get(key)?.sheet));
    // Long enough for the first enemies to come into range.
    expect(play(art, 8, false, id)).not.toEqual(play(stills, 8, false, id));
  });

  it('shows a turning cannon only together with its base', () => {
    const art = new Map(readArt());
    const [key, base] = ['towers/cannon/level-1', 'towers/cannon/level-1-base'];
    expect(getTowerImage(art, 'cannon', 1)).toBe(art.get(base));
    expect(getTowerImage(art, 'mage', 1)).toBe(art.get('towers/mage/level-1'));
    const withCannon = countPainted(play(art, 0.1, false, 'cannon'));
    art.delete(base);
    expect(getTowerImage(art, 'cannon', 1)).toBe(art.get(key));
    // The still picture already has a cannon, so nothing is drawn over it.
    expect(countPainted(play(art, 0.1, false, 'cannon'))).toBeLessThan(withCannon);
    const withoutSheet = new Map(readArt());
    withoutSheet.delete(`${key}-attack`);
    expect(getTowerImage(withoutSheet, 'cannon', 1)).toBe(withoutSheet.get(key));
  });

  it('shows a heap of earth for a burrowed enemy and the edge of freezing weather', () => {
    const start = new GameSession(level).getSnapshot();
    const enemy: GameSnapshot['enemies'][number] = {
      id: 'e',
      definitionId: 'burrower',
      position: { x: 1000, y: 600 },
      healthFraction: 0.5,
      isSlowed: false,
      isHeld: false,
      isUnderground: false,
      warning: null,
    };
    const hazard: GameSnapshot['hazards'][number] = {
      id: 'gale',
      name: 'Icy Gale',
      position: { x: 500, y: 500 },
      radius: 200,
      warningProgress: null,
    };
    const draw = (change: Partial<GameSnapshot>) => {
      const paint = createBattlePainter(new Map(), new BattleActions());
      const options = { hasReducedEffects: true, isHeroSelected: false };
      const surface = Skia.Surface.Make(400, 225)!;
      surface.getCanvas().scale(0.25, 0.25);
      surface.getCanvas().drawPicture(paint({ ...start, ...change }, [], options));
      return surface.makeImageSnapshot().readPixels() as Uint8Array;
    };
    const none = countPainted(draw({}));
    const above = draw({ enemies: [enemy] });
    const below = draw({ enemies: [{ ...enemy, isUnderground: true }] });
    expect(countPainted(below)).toBeGreaterThan(none);
    expect(below).not.toEqual(above);
    const idle = countPainted(draw({ hazards: [hazard] }));
    expect(idle).toBeGreaterThan(none);
    // The warning fills the circle while it grows.
    expect(countPainted(draw({ hazards: [{ ...hazard, warningProgress: 0.8 }] }))).toBeGreaterThan(
      idle * 2,
    );
  });

  it('keeps still pictures with reduced effects', () => {
    const art = readArt();
    expect(play(art, 2, true)).not.toEqual(play(art, 2));
  });
});

describe('animated effects', () => {
  const position = { x: 1, y: 2 };
  const defeat = (definitionId: string): Effect | null =>
    createEffect(
      { type: 'EnemyDefeated', enemyId: 'e', definitionId, goldReward: 1, position },
      false,
    );

  const slam = {
    type: 'SpecialAttackStruck',
    enemyId: 'e',
    definitionId: 'forest-guardian',
    position,
    radius: 210,
  } as const;
  const gale = { type: 'HazardStruck', hazardId: 'gale', position, radius: 240 } as const;
  const rally = {
    type: 'HeroAbilityActivated',
    abilityId: 'rally',
    position,
    radius: 200,
  } as const;

  it('are used where there is a picture and keep a plain shape for the rest', () => {
    expect(defeat('goblin')?.animation).toMatchObject({
      key: 'enemies/goblin-defeat',
      unitId: 'e',
      isOnGround: true,
    });
    expect(defeat('ghost')?.animation).toBeUndefined();
    expect(defeat('goblin')?.kind).toBe('burst');
  });

  it('show the attack of the boss that struck', () => {
    const strike = (definitionId: string) =>
      createEffect({ ...slam, definitionId }, false)?.animation?.key;
    expect(strike('forest-guardian')).toBe('effects/root-slam');
    expect(strike('dragon')).toBe('effects/fire-breath');
    expect(strike('ghost')).toBeUndefined();
  });

  it('fill the real area and keep its ring', () => {
    for (const event of [slam, gale, rally]) {
      const effect = createEffect(event, false)!;
      expect(effect.animation).toMatchObject({ isArea: true, hasRing: true });
      expect(effect.radius).toBe(event.radius);
    }
    const hit = (towerDefinitionId: string, areaRadius: number | undefined) =>
      createEffect({ type: 'ProjectileHit', towerDefinitionId, position, areaRadius }, false)!;
    expect(hit('cannon', 80)).toMatchObject({ radius: 80, animation: { isArea: true } });
    expect(hit('mage', undefined).animation?.isArea).toBe(false);
  });

  it('are plain rings with reduced effects', () => {
    for (const event of [slam, gale, rally]) {
      expect(createEffect(event, true)).toMatchObject({ kind: 'ring', radius: event.radius });
      expect(createEffect(event, true)?.animation).toBeUndefined();
    }
  });

  it('show building and upgrading at the tower', () => {
    const built: GameEvent = {
      type: 'TowerBuilt',
      towerId: 't',
      padId: 'p',
      definitionId: 'archer',
    };
    const upgraded: GameEvent = { type: 'TowerUpgraded', towerId: 't', level: 2 };
    const find = () => position;
    expect(createEffect(built, false, find)?.animation?.key).toBe('effects/build-dust');
    expect(createEffect(upgraded, false, find)?.animation?.key).toBe('effects/upgrade');
    expect(createEffect(built, true, find)).toBeNull();
  });
});
