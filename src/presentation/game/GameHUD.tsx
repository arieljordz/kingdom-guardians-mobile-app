import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getCatalog } from '@/content';
import type { LevelDefinition } from '@/content/schemas/level';
import type { GameCommand } from '@/engine/commands';
import { spacing } from '@/presentation/theme';
import { useBattlefieldStore } from '@/store/battlefieldStore';

import { HUD, type BattleLayout } from './battleLayout';
import { HeroControls } from './HeroControls';
import type { HudState } from './hud';
import { StartWaveControl } from './StartWaveControl';
import { TipBanner } from './TipBanner';
import { getBossTip, getTutorialTip } from './tips';
import { TopStatusBar } from './TopStatusBar';
import { TowerBuildBar } from './TowerBuildBar';
import { TowerInfoPanel } from './TowerInfoPanel';
import { WaveNotification } from './WaveNotification';

interface GameHUDProps {
  level: LevelDefinition;
  hud: HudState;
  layout: BattleLayout;
  hasMovedHero: boolean;
  dispatch: (command: GameCommand) => void;
  onChooseTower: (towerDefinitionId: string) => void;
  hasTips: boolean;
}

/** Arranges the controls around the battlefield. Taps between them reach the map. */
export function GameHUD({
  level,
  hud,
  layout,
  hasMovedHero,
  dispatch,
  onChooseTower,
  hasTips,
}: GameHUDProps) {
  const safeArea = useSafeAreaInsets();
  const selection = useBattlefieldStore((state) => state.selection);
  const select = useBattlefieldStore((state) => state.select);
  const { towers, heroes } = getCatalog();
  const hero = heroes.find(({ id }) => id === level.hero.heroId);
  const isHeroSelected = selection?.type === 'hero' && hud.hero.health > 0;
  const selectedPad =
    selection?.type === 'pad'
      ? level.buildPads.find(({ id }) => id === selection.padId)
      : undefined;
  const tower = hud.towers.find(({ padId }) => padId === selectedPad?.id);
  const definition = towers.find(({ id }) => id === tower?.definitionId);
  const bossTip = getBossTip(hud);
  const tutorialTip = hasTips ? getTutorialTip({ hud, selection, hasMovedHero }) : null;
  const tip = bossTip ?? tutorialTip;
  const { controlSize, hudScale } = layout;

  return (
    <View
      pointerEvents="box-none"
      style={[
        StyleSheet.absoluteFill,
        {
          paddingTop: safeArea.top,
          paddingRight: safeArea.right,
          paddingBottom: safeArea.bottom,
          paddingLeft: safeArea.left,
        },
      ]}
    >
      <View pointerEvents="box-none" style={styles.area}>
        <TopStatusBar
          level={level}
          hud={hud}
          layout={layout}
          tip={tip && <TipBanner tip={tip} isUrgent={bossTip !== null} />}
          dispatch={dispatch}
        />
        <View pointerEvents="box-none" style={styles.bar}>
          {hero && (
            <HeroControls
              definition={hero}
              hero={hud.hero}
              canMove={level.hero.canMove}
              isSelected={isHeroSelected}
              controlSize={controlSize}
              onToggleSelected={() => select(isHeroSelected ? null : { type: 'hero' })}
              onUseAbility={(abilityId) => dispatch({ type: 'ACTIVATE_HERO_ABILITY', abilityId })}
            />
          )}
          <TowerBuildBar
            towers={towers}
            gold={hud.gold}
            allowedTowerIds={tower ? undefined : selectedPad?.allowedTowerIds}
            selectedTowerId={selection?.type === 'tower' ? selection.towerDefinitionId : null}
            controlSize={controlSize}
            onChoose={onChooseTower}
          />
          <StartWaveControl
            level={level}
            hud={hud}
            isCompact={controlSize === 'compact'}
            onStart={() => dispatch({ type: 'START_WAVE' })}
          />
        </View>
        {tower && definition && selectedPad && (
          <TowerInfoPanel
            key={tower.id}
            definition={definition}
            tower={tower}
            gold={hud.gold}
            layout={layout}
            // On the other half of the screen, so the tower and its range stay visible.
            side={selectedPad.position.x > 0.5 ? 'left' : 'right'}
            onUpgrade={() => dispatch({ type: 'UPGRADE_TOWER', towerId: tower.id })}
            onSell={() => dispatch({ type: 'SELL_TOWER', towerId: tower.id })}
            onSetTargeting={(targeting) =>
              dispatch({ type: 'SET_TOWER_TARGETING', towerId: tower.id, targeting })
            }
            onClose={() => select(null)}
          />
        )}
        {/* Last, so an open tower panel cannot hide it. */}
        <WaveNotification offset={layout.mode === 'band' ? HUD.band * hudScale : 0} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1, justifyContent: 'space-between' },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.xs,
  },
});
