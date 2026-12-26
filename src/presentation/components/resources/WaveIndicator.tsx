import { ResourceCounter } from './ResourceCounter';

interface WaveIndicatorProps {
  wave: number;
  /** Null when the waves never end. */
  totalWaves: number | null;
}

export function WaveIndicator({ wave, totalWaves }: WaveIndicatorProps) {
  return (
    <ResourceCounter
      icon="wave"
      label="Battle progress,"
      value={totalWaves === null ? `Wave ${wave}` : `Wave ${wave}/${totalWaves}`}
    />
  );
}
