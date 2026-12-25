import type { LevelDefinition } from '../schemas/level';
import { forestRoad } from './forest-road';
import { guardianGrove } from './guardian-grove';
import { millCrossing } from './mill-crossing';
import { mistyGlade } from './misty-glade';
import { twinRoads } from './twin-roads';

export const levels: LevelDefinition[] = [
  forestRoad,
  millCrossing,
  mistyGlade,
  twinRoads,
  guardianGrove,
];
