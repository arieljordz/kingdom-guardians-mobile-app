import { useLocalSearchParams } from 'expo-router';

import { UnlockedLevel } from '@/presentation/components/UnlockedLevel';
import { BriefingScreen } from '@/presentation/screens/briefing/BriefingScreen';

export default function BriefingRoute() {
  const { levelId } = useLocalSearchParams<{ levelId: string }>();
  return (
    <UnlockedLevel levelId={levelId}>{(level) => <BriefingScreen level={level} />}</UnlockedLevel>
  );
}
