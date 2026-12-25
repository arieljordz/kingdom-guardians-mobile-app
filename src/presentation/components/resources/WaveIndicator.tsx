import { ResourceCounter } from './ResourceCounter';

export function WaveIndicator({ wave, totalWaves }: { wave: number; totalWaves: number }) {
  return <ResourceCounter icon="wave" label="Wave" value={`${wave}/${totalWaves}`} />;
}
