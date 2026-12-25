import { ResourceCounter } from './ResourceCounter';

export function GoldCounter({ gold }: { gold: number }) {
  return <ResourceCounter icon="gold" label="Gold" value={gold} tone="gold" />;
}
