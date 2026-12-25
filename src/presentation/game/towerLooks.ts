/** Each tower has its own symbol as well as color. Symbols are SVG paths centered on 0,0. */
export interface TowerLook {
  readonly color: string;
  readonly symbol: string;
}

const TOWER_LOOKS: Record<string, TowerLook> = {
  archer: { color: '#3C7A3A', symbol: 'M 0 18 L 0 -16 M -12 -4 L 0 -18 L 12 -4' },
  mage: { color: '#6A3FA0', symbol: 'M 0 -18 L 14 0 L 0 18 L -14 0 Z' },
  cannon: { color: '#4A4A4A', symbol: 'M -14 -14 H 14 V 14 H -14 Z M -4 0 H 4' },
  frost: { color: '#2B7FA8', symbol: 'M 0 -18 V 18 M -16 -9 L 16 9 M -16 9 L 16 -9' },
};
const FALLBACK_LOOK: TowerLook = { color: '#B3261E', symbol: 'M -12 0 H 12' };

export function getTowerLook(definitionId: string): TowerLook {
  return TOWER_LOOKS[definitionId] ?? FALLBACK_LOOK;
}
