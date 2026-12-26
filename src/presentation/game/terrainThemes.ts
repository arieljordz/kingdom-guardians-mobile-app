import type { Terrain } from '@/content/schemas/level';

export type DecorationKind =
  | 'tree'
  | 'pine'
  | 'bush'
  | 'rock'
  | 'cliff'
  | 'mushrooms'
  | 'flowers'
  | 'tuft'
  | 'house'
  | 'banner'
  | 'fence'
  | 'cart'
  | 'cactus'
  | 'palm'
  | 'sandstone'
  | 'desert-rock'
  | 'dry-bush'
  | 'dry-grass'
  | 'bones'
  | 'tent'
  | 'snow-pine'
  | 'snow-rock'
  | 'snow-cliff'
  | 'ice-spikes'
  | 'burnt-tree'
  | 'lava-rock'
  | 'lava-cliff'
  | 'ember-vent';

/** Chosen when a random number from 0 to 1 is below `chance` and no earlier choice took it. */
export interface DecorationChoice {
  readonly chance: number;
  readonly kind: DecorationKind;
  /** In map units. */
  readonly width: number;
}

export interface TerrainTheme {
  /** Names of the pictures in scenery/ground/. */
  readonly ground: string;
  readonly road: string;
  /** What fills the land around the map, where it may be dense. */
  readonly outside: readonly DecorationChoice[];
  /** What stands between the roads. Rolls above the last chance leave the place empty. */
  readonly inside: readonly DecorationChoice[];
  /** Small things along the edges of the road: the first is more common. */
  readonly roadside: readonly [DecorationKind, DecorationKind];
  /** Every kind used above. */
  readonly scenery: ReadonlySet<string>;
}

type Row = readonly [chance: number, kind: DecorationKind, width: number];

function createTheme(theme: {
  ground: string;
  road: string;
  outside: readonly Row[];
  inside: readonly Row[];
  roadside: readonly [DecorationKind, DecorationKind];
}): TerrainTheme {
  const toChoices = (rows: readonly Row[]) =>
    rows.map(([chance, kind, width]) => ({ chance, kind, width }));
  const kinds = [...theme.outside, ...theme.inside].map(([, kind]) => kind);
  return {
    ...theme,
    outside: toChoices(theme.outside),
    inside: toChoices(theme.inside),
    scenery: new Set([...kinds, ...theme.roadside]),
  };
}

export const TERRAIN_THEMES: Readonly<Record<Terrain, TerrainTheme>> = {
  forest: createTheme({
    ground: 'grass',
    road: 'dirt',
    outside: [
      [0.46, 'pine', 136],
      [0.72, 'tree', 172],
      [0.86, 'cliff', 190],
      [0.875, 'house', 190],
      [0.96, 'bush', 96],
    ],
    inside: [
      [0.06, 'tree', 150],
      [0.14, 'pine', 118],
      [0.17, 'cliff', 130],
      [0.24, 'bush', 80],
      [0.29, 'rock', 72],
      [0.32, 'banner', 84],
      [0.34, 'cart', 110],
      [0.36, 'fence', 104],
      [0.4, 'mushrooms', 52],
      [0.56, 'flowers', 66],
      [0.8, 'tuft', 48],
    ],
    roadside: ['rock', 'tuft'],
  }),
  desert: createTheme({
    ground: 'sand',
    road: 'clay',
    outside: [
      [0.2, 'palm', 168],
      [0.36, 'cactus', 122],
      [0.66, 'sandstone', 200],
      [0.7, 'tent', 170],
      [0.82, 'desert-rock', 100],
      [0.92, 'dry-bush', 80],
    ],
    inside: [
      [0.05, 'palm', 148],
      [0.12, 'cactus', 104],
      [0.16, 'sandstone', 138],
      [0.22, 'desert-rock', 72],
      [0.25, 'bones', 92],
      [0.27, 'tent', 138],
      [0.29, 'cart', 110],
      [0.31, 'banner', 84],
      [0.4, 'dry-bush', 62],
      [0.62, 'dry-grass', 50],
    ],
    roadside: ['desert-rock', 'dry-grass'],
  }),
  snow: createTheme({
    ground: 'snow',
    road: 'frozen-earth',
    outside: [
      [0.62, 'snow-pine', 140],
      [0.82, 'snow-cliff', 194],
      [0.9, 'ice-spikes', 112],
      [0.96, 'snow-rock', 90],
    ],
    inside: [
      [0.17, 'snow-pine', 122],
      [0.21, 'snow-cliff', 134],
      [0.3, 'snow-rock', 74],
      [0.37, 'ice-spikes', 84],
      [0.4, 'banner', 84],
      [0.42, 'cart', 110],
      [0.44, 'fence', 104],
    ],
    roadside: ['snow-rock', 'snow-rock'],
  }),
  volcano: createTheme({
    ground: 'ash',
    road: 'cinder',
    outside: [
      [0.34, 'burnt-tree', 158],
      [0.74, 'lava-cliff', 200],
      [0.84, 'ember-vent', 120],
      [0.94, 'lava-rock', 100],
    ],
    inside: [
      [0.1, 'burnt-tree', 134],
      [0.15, 'lava-cliff', 138],
      [0.25, 'lava-rock', 74],
      [0.31, 'ember-vent', 88],
      [0.34, 'bones', 92],
      [0.37, 'banner', 84],
    ],
    roadside: ['lava-rock', 'lava-rock'],
  }),
};

/** Scenery that belongs to a terrain, unlike the caves, gates and pads of every level. */
export const THEMED_SCENERY: ReadonlySet<string> = new Set(
  Object.values(TERRAIN_THEMES).flatMap(({ scenery }) => Array.from(scenery)),
);
