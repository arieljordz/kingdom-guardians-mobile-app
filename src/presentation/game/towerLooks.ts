import { colors } from '@/presentation/theme/colors';

const towerColors: Record<string, string> = colors.towers;

/** The color of a tower's shots and hits. */
export function getTowerColor(definitionId: string): string {
  return towerColors[definitionId] ?? colors.status.danger;
}
