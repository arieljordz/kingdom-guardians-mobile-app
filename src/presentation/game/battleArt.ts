import { loadData, Skia, type SkImage } from '@shopify/react-native-skia';
import { useCallback, useEffect, useState } from 'react';

import {
  enemyArt,
  enemyWalkArt,
  ground,
  heroArt,
  scenery,
  towerArt,
  type GroundId,
  type SceneryId,
} from '@/presentation/theme';

/** Every picture the battlefield draws, decoded and ready for Skia. */
export interface BattleArt {
  readonly enemies: ReadonlyMap<string, SkImage>;
  /** Grids of walking frames. */
  readonly enemyWalks: ReadonlyMap<string, SkImage>;
  readonly heroes: ReadonlyMap<string, SkImage>;
  readonly towers: ReadonlyMap<string, readonly SkImage[]>;
  readonly scenery: Readonly<Record<SceneryId, SkImage>>;
  readonly ground: Readonly<Record<GroundId, SkImage>>;
}

async function loadImage(source: number): Promise<SkImage> {
  const image = await loadData(source, Skia.Image.MakeImageFromEncoded.bind(Skia.Image));
  if (!image) throw new Error(`Could not read picture ${source}`);
  return image;
}

async function loadAll<T>(
  sources: Record<string, T>,
  load: (source: T) => Promise<SkImage>,
): Promise<[string, SkImage][]> {
  return Promise.all(
    Object.entries(sources).map(async ([id, source]) => [id, await load(source)] as const),
  ).then((entries) => entries.map(([id, image]) => [id, image]));
}

async function loadBattleArt(): Promise<BattleArt> {
  const [enemies, enemyWalks, heroes, sceneryImages, groundImages, towers] = await Promise.all([
    loadAll(enemyArt, loadImage),
    loadAll(enemyWalkArt, loadImage),
    loadAll(heroArt, ({ unit }) => loadImage(unit)),
    loadAll(scenery, loadImage),
    loadAll(ground, loadImage),
    Promise.all(
      Object.entries(towerArt).map(
        async ([id, levels]) => [id, await Promise.all(levels.map(loadImage))] as const,
      ),
    ),
  ]);
  return {
    enemies: new Map(enemies),
    enemyWalks: new Map(enemyWalks),
    heroes: new Map(heroes),
    towers: new Map(towers),
    scenery: Object.fromEntries(sceneryImages) as Record<SceneryId, SkImage>,
    ground: Object.fromEntries(groundImages) as Record<GroundId, SkImage>,
  };
}

let cachedArt: BattleArt | null = null;

/** Loads the art once and keeps it for later battles. */
export function useBattleArt() {
  const [art, setArt] = useState(cachedArt);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (cachedArt) return;
    let isCurrent = true;
    loadBattleArt().then(
      (loaded) => {
        cachedArt = loaded;
        if (isCurrent) setArt(loaded);
      },
      (error: unknown) => {
        console.error('Could not load the battle art', error);
        if (isCurrent) setHasFailed(true);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setHasFailed(false);
    setAttempt((current) => current + 1);
  }, []);

  return { art, hasFailed, retry };
}
