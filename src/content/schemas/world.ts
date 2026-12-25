import { z } from 'zod';

import { contentBase, idSchema } from './common';

export const worldSchema = z.strictObject({
  ...contentBase,
  description: z.string().min(1),
  /** Levels in play order. */
  levelIds: z.array(idSchema).min(1),
});

export type WorldDefinition = z.infer<typeof worldSchema>;
