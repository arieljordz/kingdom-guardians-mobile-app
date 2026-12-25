import { ResourceCounter } from './ResourceCounter';

export function WaveIndicator({ wave, totalWaves }: { wave: number; totalWaves: number }) {
  return (
    <ResourceCounter icon="wave" label="Battle progress," value={`Wave ${wave}/${totalWaves}`} />
  );
}
