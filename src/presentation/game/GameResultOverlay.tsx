import { Image, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { findLevel, getCampaignOrder, getCatalog } from '@/content';
import type { BattleDefinition } from '@/content/schemas/endless';
import { isNewRecord, type EndlessRecord, type EndlessResult } from '@/domain/endless';
import { getNextLevelId, summarizeLevels, type LevelResult } from '@/domain/progression';
import { GameText } from '@/presentation/components/GameText';
import { PrimaryButton } from '@/presentation/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/presentation/components/buttons/SecondaryButton';
import { Icon } from '@/presentation/components/icons/Icon';
import { ModalPanel } from '@/presentation/components/panels/ModalPanel';
import { ProgressBar } from '@/presentation/components/progress/ProgressBar';
import { WaveBadges } from '@/presentation/components/progress/WaveBadges';
import { StarRating } from '@/presentation/components/progress/StarRating';
import { enter, getEnemyArt, spacing, type IconName } from '@/presentation/theme';
import { useProgressStore } from '@/store/progressStore';
import { useSettingsStore } from '@/store/settingsStore';

import type { EnemyLeak } from '@/application/GameSession';

import { describeDefeat } from './defeat';
import type { FinishedLevel, SaveStatus } from './useSaveResult';

interface GameResultOverlayProps {
  level: BattleDefinition;
  finished: FinishedLevel;
  /** The best endless run before this one. */
  previousRecord: EndlessRecord | undefined;
  onRetrySave: () => void;
  /** Null after the last level. */
  onNextLevel: (() => void) | null;
  onRestart: () => void;
  onLeave: () => void;
}

export function GameResultOverlay({
  level,
  finished,
  previousRecord,
  onRetrySave,
  onNextLevel,
  onRestart,
  onLeave,
}: GameResultOverlayProps) {
  const { result, saveStatus } = finished;
  const isVictory = result.outcome === 'victory';
  const canContinue = isVictory && onNextLevel !== null;
  let title = isVictory ? 'Victory' : 'The kingdom has fallen';
  if (result.outcome === 'endless') title = 'The run is over';

  return (
    <ModalPanel
      title={title}
      width={520}
      footer={
        <>
          {canContinue && (
            <PrimaryButton
              label="Next level"
              icon="play"
              disabled={saveStatus !== 'saved'}
              onPress={onNextLevel}
            />
          )}
          {canContinue ? (
            <SecondaryButton label="Play again" icon="restart" onPress={onRestart} />
          ) : (
            <PrimaryButton
              label={result.outcome === 'defeat' ? 'Try again' : 'Play again'}
              icon="restart"
              onPress={onRestart}
            />
          )}
          <SecondaryButton label="Campaign" icon="wave" onPress={onLeave} />
        </>
      }
    >
      {result.outcome === 'endless' && (
        <RunDetails level={level} result={result} previousRecord={previousRecord} />
      )}
      {result.outcome === 'victory' && (
        <VictoryDetails level={level} result={result} saveStatus={saveStatus} />
      )}
      {result.outcome === 'defeat' && (
        <View style={styles.facts}>
          <Fact icon="crown" label="Score" value={result.score} />
        </View>
      )}
      {!isVictory && <DefeatCause leaks={finished.leaks} />}
      {saveStatus === 'saving' && <GameText align="center">Saving…</GameText>}
      {saveStatus === 'failed' && (
        <View accessibilityRole="alert" style={styles.problem}>
          <GameText tone="danger">Your result could not be saved.</GameText>
          <SecondaryButton label="Save again" onPress={onRetrySave} />
        </View>
      )}
    </ModalPanel>
  );
}

interface RunDetailsProps {
  level: BattleDefinition;
  result: EndlessResult;
  previousRecord: EndlessRecord | undefined;
}

function RunDetails({ level, result, previousRecord }: RunDetailsProps) {
  const isRecord = isNewRecord(result, previousRecord);
  const best = Math.max(previousRecord?.bestWaves ?? 0, result.wavesCompleted);
  return (
    <>
      <View style={styles.facts}>
        <Fact icon="wave" label="Waves completed" value={result.wavesCompleted} />
        <Fact icon="crown" label="Score" value={result.score} />
        <Fact icon="star" label="Best run, waves" value={best} />
      </View>
      {level.endless && <WaveBadges waves={level.endless.badgeWaves} best={best} />}
      {isRecord && (
        <GameText variant="cardTitle" tone="gold" align="center">
          New record!
        </GameText>
      )}
    </>
  );
}

interface VictoryDetailsProps {
  level: BattleDefinition;
  result: LevelResult;
  saveStatus: SaveStatus;
}

function VictoryDetails({ level, result, saveStatus }: VictoryDetailsProps) {
  const hasReducedEffects = useSettingsStore((state) => state.settings.hasReducedEffects);
  const levels = useProgressStore((state) => state.levels);
  const best = levels.get(level.id)?.bestScore ?? 0;
  const world = getCatalog().worlds.find(({ levelIds }) => levelIds.includes(level.id));
  const nextLevel = findLevel(getNextLevelId(getCampaignOrder(), level.id) ?? '');
  const summary = world && summarizeLevels(world.levelIds, levels);

  return (
    <>
      <View style={styles.stars}>
        <StarRating stars={result.stars} size={60} isRevealed={!hasReducedEffects} />
      </View>
      <View style={styles.facts}>
        <Fact icon="crown" label="Score" value={result.score} />
        <Fact icon="star" label="Best score" value={Math.max(best, result.score)} />
        <Fact icon="lives" label="Lives left" value={result.livesRemaining} />
      </View>
      {saveStatus === 'saved' && world && summary && (
        <Animated.View entering={enter.slowFade} style={styles.progress}>
          <GameText variant="label" align="center">
            {world.name}: {summary.completedLevels} of {summary.totalLevels} levels complete
          </GameText>
          <ProgressBar value={summary.completedLevels / summary.totalLevels} height={12} />
          <GameText variant="cardTitle" tone="gold" align="center">
            {nextLevel ? `${nextLevel.name} is open` : 'You saved the kingdom. Well fought!'}
          </GameText>
        </Animated.View>
      )}
    </>
  );
}

function DefeatCause({ leaks }: { leaks: readonly EnemyLeak[] }) {
  const cause = describeDefeat(leaks);
  if (!cause) return null;
  return (
    <View style={styles.cause}>
      <Image accessible={false} source={getEnemyArt(cause.enemyId)} style={styles.enemy} />
      <View style={styles.causeText}>
        <GameText variant="cardTitle" tone="primary">
          {cause.summary}
        </GameText>
        <GameText variant="label">{cause.advice}</GameText>
      </View>
    </View>
  );
}

function Fact({ icon, label, value }: { icon: IconName; label: string; value: number }) {
  return (
    <View accessible accessibilityLabel={`${label} ${value}`} style={styles.fact}>
      <Icon name={icon} size={26} />
      <View>
        <GameText variant="small">{label}</GameText>
        <GameText variant="counter" tone="primary">
          {value}
        </GameText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stars: { alignItems: 'center' },
  facts: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.xl },
  fact: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  progress: { gap: spacing.xs },
  problem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  cause: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  causeText: { flex: 1 },
  enemy: { width: 76, height: 76 },
});
