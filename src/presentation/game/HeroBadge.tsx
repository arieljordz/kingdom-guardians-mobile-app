import { Image, StyleSheet, View } from 'react-native';

import type { HeroDefinition } from '@/content/schemas/hero';
import { GameText } from '@/presentation/components/GameText';
import { PressableScale } from '@/presentation/components/buttons/PressableScale';
import { ProgressBar } from '@/presentation/components/progress/ProgressBar';
import { borderWidth, colors, getHeroPortrait, radius, shadows } from '@/presentation/theme';

import type { ControlSize } from './battleLayout';
import type { HudState } from './hud';

interface HeroBadgeProps {
  definition: HeroDefinition;
  hero: HudState['hero'];
  canMove: boolean;
  isSelected: boolean;
  controlSize: ControlSize;
  onToggleSelected: () => void;
}

const SIZES: Record<ControlSize, { portrait: number; plate: number }> = {
  compact: { portrait: 48, plate: 70 },
  regular: { portrait: 54, plate: 104 },
  large: { portrait: 72, plate: 150 },
};
/** How far the plate slides behind the portrait. */
const OVERLAP = 12;
const BAR_HEIGHT = 15;

/** The hero's portrait and health. Tap it, then the map, to move the hero. */
export function HeroBadge({
  definition,
  hero,
  canMove,
  isSelected,
  controlSize,
  onToggleSelected,
}: HeroBadgeProps) {
  const isDefeated = hero.health === 0;
  const { portrait, plate } = SIZES[controlSize];
  const status = isDefeated
    ? `Back in ${hero.respawnSeconds} seconds`
    : `Health ${hero.health} of ${hero.maxHealth}`;
  let title = definition.name;
  if (isSelected) title = 'Tap the map';

  return (
    <PressableScale
      accessibilityLabel={`${definition.name}. ${status}.`}
      accessibilityHint={canMove ? 'Selects the hero, then tap the map to move' : undefined}
      accessibilityState={{ selected: isSelected }}
      disabled={isDefeated || !canMove}
      onPress={onToggleSelected}
      style={styles.root}
    >
      <View
        style={[
          styles.plate,
          { width: plate + OVERLAP, marginLeft: portrait - OVERLAP },
          isSelected && styles.selected,
        ]}
      >
        <GameText isHud variant="small" tone={isSelected ? 'gold' : 'primary'} numberOfLines={1}>
          {title}
        </GameText>
        <View style={styles.bar}>
          <ProgressBar tone="hero" value={hero.health / hero.maxHealth} height={BAR_HEIGHT} />
          <GameText
            isHud
            isOnArt
            variant="small"
            tone="primary"
            align="center"
            style={styles.count}
          >
            {isDefeated ? `Back in ${hero.respawnSeconds}s` : `${hero.health}/${hero.maxHealth}`}
          </GameText>
        </View>
      </View>
      <View
        style={[
          styles.portrait,
          { width: portrait, height: portrait },
          isSelected && styles.selected,
        ]}
      >
        <Image
          accessible={false}
          source={getHeroPortrait(definition.id)}
          style={[styles.picture, isDefeated && styles.defeated]}
        />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'center' },
  portrait: {
    position: 'absolute',
    left: 0,
    borderRadius: radius.round,
    borderWidth: borderWidth.thick,
    borderColor: colors.border.gold,
    backgroundColor: colors.background.deep,
    boxShadow: shadows.panel,
    overflow: 'hidden',
  },
  plate: {
    gap: 1,
    marginVertical: 6,
    paddingVertical: 3,
    paddingLeft: OVERLAP + 4,
    paddingRight: 5,
    borderRadius: radius.md,
    borderWidth: borderWidth.regular,
    borderColor: colors.border.gold,
    backgroundColor: colors.background.banner,
  },
  selected: { borderColor: colors.accent.goldLight, boxShadow: shadows.glow },
  picture: { width: '100%', height: '100%', resizeMode: 'cover' },
  defeated: { opacity: 0.35 },
  bar: { justifyContent: 'center' },
  count: { position: 'absolute', left: 0, right: 0, fontSize: 11, lineHeight: 13 },
});
