import { Image, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getCatalog } from '@/content';
import type { BattleDefinition } from '@/content/schemas/endless';
import type { GameCommand } from '@/engine/commands';
import { borderWidth, colors, spacing, stoneTexture } from '@/presentation/theme';
import { useBattlefieldStore } from '@/store/battlefieldStore';

import { HUD, type BattleLayout } from './battleLayout';
import { HeroAbilities } from './HeroAbilities';
import { HeroBadge } from './HeroBadge';
import type { HudState } from './hud';
import { StartWaveControl } from './StartWaveControl';
import { TipBanner } from './TipBanner';
import { getTutorialTip, getWarningTip } from './tips';
import { TopStatusBar } from './TopStatusBar';
import { TowerBuildBar } from './TowerBuildBar';
import { TowerInfoPanel } from './TowerInfoPanel';
import { WaveNotification } from './WaveNotification';

interface GameHUDProps {
  level: BattleDefinition;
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
  const warningTip = getWarningTip(hud);
  const tutorialTip = hasTips ? getTutorialTip({ hud, selection, hasMovedHero }) : null;
  const tip = warningTip ?? tutorialTip;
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
      <View
        pointerEvents="none"
        style={[styles.ledge, { height: HUD.bar * hudScale * LEDGE_SHARE + safeArea.bottom }]}
      >
        <Image
          accessible={false}
          source={stoneTexture}
          resizeMode="repeat"
          style={styles.texture}
        />
      </View>
      <View pointerEvents="box-none" style={styles.area}>
        <TopStatusBar
          level={level}
          hud={hud}
          layout={layout}
          hero={
            hero && (
              <HeroBadge
                definition={hero}
                hero={hud.hero}
                canMove={level.hero.canMove}
                isSelected={isHeroSelected}
                controlSize={controlSize}
                onToggleSelected={() => select(isHeroSelected ? null : { type: 'hero' })}
              />
            )
          }
          tip={
            tip && (
              <TipBanner
                tip={tip}
                isUrgent={warningTip !== null}
                maxLines={layout.statusPlace === 'side' ? 7 : 2}
              />
            )
          }
          dispatch={dispatch}
        />
        <View pointerEvents="box-none" style={styles.bar}>
          {hero && (
            <HeroAbilities
              definition={hero}
              hero={hud.hero}
              controlSize={controlSize}
              onUse={(abilityId) => dispatch({ type: 'ACTIVATE_HERO_ABILITY', abilityId })}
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
        <WaveNotification offset={layout.topHeight} />
      </View>
    </View>
  );
}

/** The controls rise above the stone ledge they stand on. */
const LEDGE_SHARE = 0.62;

const styles = StyleSheet.create({
  ledge: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: borderWidth.thick,
    borderTopColor: colors.border.subtle,
    backgroundColor: colors.background.frame,
    overflow: 'hidden',
  },
  texture: { width: '100%', height: '100%' },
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
