import { loadData, Skia, type SkImage } from '@shopify/react-native-skia';
import { useCallback, useEffect, useMemo, useState } from 'react';

import type { BattleDefinition } from '@/content/schemas/endless';
import { getBattleGroups } from '@/domain/waves';

import { battleManifest, type BattleAsset } from './battleManifest';
import { TERRAIN_THEMES, THEMED_SCENERY } from './terrainThemes';

/**
 * The battlefield's pictures by manifest key, ready for Skia. A picture that could not be read is
 * missing, so everything that draws one needs a simpler way to show the same thing.
 */
export type BattleArt = ReadonlyMap<string, SkImage>;

async function loadImage({ source }: BattleAsset): Promise<SkImage> {
  const image = await loadData(source, Skia.Image.MakeImageFromEncoded.bind(Skia.Image));
  if (!image) throw new Error('The file is not a picture');
  return image;
}

/** Loads what is not in `known` yet. One broken picture does not stop the others. */
export async function loadBattleArt(
  known: BattleArt,
  manifest: ReadonlyMap<string, BattleAsset> = battleManifest,
  load: (asset: BattleAsset) => Promise<SkImage> = loadImage,
): Promise<BattleArt> {
  const art = new Map(known);
  await Promise.all(
    Array.from(manifest, async ([key, asset]) => {
      if (art.has(key)) return;
      try {
        art.set(key, await load(asset));
      } catch (error) {
        console.warn(`Could not load the picture ${key}`, error);
      }
    }),
  );
  if (art.size === 0) throw new Error('None of the battle pictures could be loaded');
  return art;
}

/**
 * The pictures one level needs. Those of the enemies and the scenery it does not have would only
 * take memory, which small phones are short of.
 */
export function createLevelManifest(level: BattleDefinition): ReadonlyMap<string, BattleAsset> {
  const { ground, road, scenery } = TERRAIN_THEMES[level.terrain];
  const textures = new Set([ground, road]);
  const enemies = new Set(getBattleGroups(level).map(({ enemyId }) => enemyId));
  const isNeeded = (key: string) => {
    const [folder, ...rest] = key.split('/');
    const name = rest.join('/');
    if (folder === 'enemies') return enemies.has(name.replace(/-(walk|defeat)$/, ''));
    if (folder !== 'scenery') return true;
    if (name.startsWith('ground/')) return textures.has(name.slice('ground/'.length));
    return !THEMED_SCENERY.has(name) || scenery.has(name);
  };
  return new Map(Array.from(battleManifest).filter(([key]) => isNeeded(key)));
}

/** What the last battle used. */
let cachedArt: BattleArt = new Map();
const isLoaded = (manifest: ReadonlyMap<string, BattleAsset>) =>
  Array.from(manifest.keys()).every((key) => cachedArt.has(key));

/** Loads what the level needs. The next battle reuses it and tries missing pictures again. */
export function useBattleArt(level: BattleDefinition) {
  const manifest = useMemo(() => createLevelManifest(level), [level]);
  const [art, setArt] = useState(() => (isLoaded(manifest) ? cachedArt : null));
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (isLoaded(manifest)) return;
    let isCurrent = true;
    const known = new Map(Array.from(cachedArt).filter(([key]) => manifest.has(key)));
    loadBattleArt(known, manifest).then(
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
  }, [attempt, manifest]);

  const retry = useCallback(() => {
    setHasFailed(false);
    setAttempt((current) => current + 1);
  }, []);

  return { art, hasFailed, retry };
}
