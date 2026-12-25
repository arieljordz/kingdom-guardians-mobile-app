import { loadData, Skia, type SkImage } from '@shopify/react-native-skia';
import { useCallback, useEffect, useState } from 'react';

import { battleManifest, type BattleAsset } from './battleManifest';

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

let cachedArt: BattleArt = new Map();
const isComplete = () => cachedArt.size === battleManifest.size;

/** Loads the art once and keeps it for later battles, which also try missing pictures again. */
export function useBattleArt() {
  const [art, setArt] = useState(() => (isComplete() ? cachedArt : null));
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (isComplete()) return;
    let isCurrent = true;
    loadBattleArt(cachedArt).then(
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
