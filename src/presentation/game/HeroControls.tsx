import { Image, StyleSheet, View } from 'react-native';

import type { HeroDefinition } from '@/content/schemas/hero';
import { GameText } from '@/presentation/components/GameText';
import { AbilityButton } from '@/presentation/components/buttons/AbilityButton';
import { PressableScale } from '@/presentation/components/buttons/PressableScale';
import { FantasyPanel } from '@/presentation/components/panels/FantasyPanel';
import { ProgressBar } from '@/presentation/components/progress/ProgressBar';
import { borderWidth, colors, getHeroPortrait, radius, spacing } from '@/presentation/theme';

import type { ControlSize } from './battleLayout';
import type { HudState } from './hud';

interface HeroControlsProps {
  definition: HeroDefinition;
  hero: HudState['hero'];
  canMove: boolean;
  isSelected: boolean;
  controlSize: ControlSize;
  onToggleSelected: () => void;
  onUseAbility: (abilityId: string) => void;
}

const SIZES: Record<ControlSize, number> = { compact: 50, regular: 56, large: 74 };

export function HeroControls({
  definition,
  hero,
  canMove,
  isSelected,
  controlSize,
  onToggleSelected,
  onUseAbility,
}: HeroControlsProps) {
  const isDefeated = hero.health === 0;
  const size = SIZES[controlSize];
  const status = isDefeated
    ? `Back in ${hero.respawnSeconds} seconds`
    : `Health ${hero.health} of ${hero.maxHealth}`;

  return (
    <FantasyPanel isCompact contentStyle={styles.row}>
      <PressableScale
        accessibilityLabel={`${definition.name}. ${status}.`}
        accessibilityHint={canMove ? 'Selects the hero, then tap the map to move' : undefined}
        accessibilityState={{ selected: isSelected }}
        disabled={isDefeated || !canMove}
        onPress={onToggleSelected}
        style={{
          ...styles.portrait,
          width: size,
          height: size,
          ...(isSelected && styles.selected),
        }}
      >
        <Image
          accessible={false}
          source={getHeroPortrait(definition.id)}
          style={[styles.picture, isDefeated && styles.defeated]}
        />
        {isDefeated ? (
          <View style={styles.timer}>
            <GameText isHud isOnArt variant="counter" tone="primary">
              {hero.respawnSeconds}
            </GameText>
          </View>
        ) : (
          <View style={styles.health}>
            <ProgressBar tone="health" value={hero.health / hero.maxHealth} height={9} />
          </View>
        )}
      </PressableScale>
      {definition.abilities.map((ability) => (
        <AbilityButton
          key={ability.id}
          abilityId={ability.id}
          name={ability.name}
          description={ability.description}
          cooldownSeconds={hero.abilities.find(({ id }) => id === ability.id)?.cooldownSeconds ?? 0}
          totalCooldownSeconds={ability.cooldownSeconds}
          isBlocked={isDefeated}
          size={size}
          onPress={() => onUseAbility(ability.id)}
        />
      ))}
    </FantasyPanel>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs, padding: 2 },
  portrait: {
    borderRadius: radius.sm,
    borderWidth: borderWidth.regular,
    borderColor: colors.border.ink,
    overflow: 'hidden',
  },
  selected: { borderWidth: borderWidth.thick, borderColor: colors.accent.goldLight },
  picture: { width: '100%', height: '100%', resizeMode: 'cover' },
  defeated: { opacity: 0.35 },
  health: { position: 'absolute', left: 3, right: 3, bottom: 3 },
  timer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
