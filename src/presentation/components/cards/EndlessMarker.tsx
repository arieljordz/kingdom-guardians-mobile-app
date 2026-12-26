import type { EndlessMapDefinition } from '@/content/schemas/endless';
import type { EndlessRecord } from '@/domain/endless';
import { Icon } from '@/presentation/components/icons/Icon';
import { describeBadges, WaveBadges } from '@/presentation/components/progress/WaveBadges';

import { MarkerFrame } from './MarkerFrame';

interface EndlessMarkerProps {
  map: EndlessMapDefinition;
  isUnlocked: boolean;
  record: EndlessRecord | undefined;
  /** Name of the level that opens the map. */
  lastLevelName: string;
  onPress: () => void;
}

/** The endless map at the end of a world's trail. */
export function EndlessMarker({
  map,
  isUnlocked,
  record,
  lastLevelName,
  onPress,
}: EndlessMarkerProps) {
  const best = record?.bestWaves ?? 0;
  let status = 'Ready to play';
  if (!isUnlocked) status = `Complete ${lastLevelName} first`;
  else if (record) status = `Best: ${best} ${best === 1 ? 'wave' : 'waves'}`;

  return (
    <MarkerFrame
      accessibilityLabel={`${map.name}. ${isUnlocked ? '' : 'Locked. '}${status}${isUnlocked ? `. ${describeBadges(map.badgeWaves, best)}` : ''}`}
      name={map.name}
      status={status}
      look={isUnlocked ? 'completed' : 'locked'}
      medal={<Icon name="wave" size={34} />}
      onPress={onPress}
    >
      {isUnlocked && <WaveBadges waves={map.badgeWaves} best={best} />}
    </MarkerFrame>
  );
}
