import { z } from 'zod';

import { idSchema } from '../schemas/common';

/** A world that is announced but has no levels yet. It is never playable. */
const upcomingWorldSchema = z.strictObject({
  id: idSchema,
  name: z.string().min(1),
  description: z.string().min(1),
});

export type UpcomingWorld = z.infer<typeof upcomingWorldSchema>;

/** Remove a world from here when it joins `worlds`. */
export const upcomingWorlds: UpcomingWorld[] = z.array(upcomingWorldSchema).parse([
  {
    id: 'desert-kingdom',
    name: 'Desert Kingdom',
    description: 'Armored raiders ride out of the dunes.',
  },
  {
    id: 'frozen-mountains',
    name: 'Frozen Mountains',
    description: 'Something old is waking under the ice.',
  },
  {
    id: 'volcanic-fortress',
    name: 'Volcanic Fortress',
    description: 'The dragon waits behind walls of fire.',
  },
]);
