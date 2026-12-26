import type { LevelDefinition } from '../schemas/level';
import { ashenGate } from './ashen-gate';
import { buriedTemple } from './buried-temple';
import { caravanCrossing } from './caravan-crossing';
import { cinderRoad } from './cinder-road';
import { dragonsThrone } from './dragons-throne';
import { duneGate } from './dune-gate';
import { emberMines } from './ember-mines';
import { forestRoad } from './forest-road';
import { frostfallPass } from './frostfall-pass';
import { frozenLake } from './frozen-lake';
import { glacierKeep } from './glacier-keep';
import { guardianGrove } from './guardian-grove';
import { icefallBridge } from './icefall-bridge';
import { lavaFork } from './lava-fork';
import { millCrossing } from './mill-crossing';
import { mistyGlade } from './misty-glade';
import { oasisBend } from './oasis-bend';
import { sunkenPalace } from './sunken-palace';
import { twinRoads } from './twin-roads';
import { wyvernRidge } from './wyvern-ridge';

export const levels: LevelDefinition[] = [
  forestRoad,
  millCrossing,
  mistyGlade,
  twinRoads,
  guardianGrove,
  duneGate,
  oasisBend,
  caravanCrossing,
  buriedTemple,
  sunkenPalace,
  frostfallPass,
  icefallBridge,
  wyvernRidge,
  frozenLake,
  glacierKeep,
  cinderRoad,
  emberMines,
  lavaFork,
  ashenGate,
  dragonsThrone,
];
