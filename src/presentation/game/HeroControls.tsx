import { Pressable, StyleSheet, Text } from 'react-native';

import type { HeroDefinition } from '@/content/schemas/hero';
import { colors, MAX_HUD_FONT_SCALE, MIN_TOUCH_SIZE, spacing } from '@/presentation/theme/theme';

import type { HudState } from './hud';

interface HeroControlsProps {
  definition: HeroDefinition;
  hero: HudState['hero'];
  canMove: boolean;
  isSelected: boolean;
  onToggleSelected: () => void;
  onUseAbility: (abilityId: string) => void;
}

export function HeroControls({
  definition,
  hero,
  canMove,
  isSelected,
  onToggleSelected,
  onUseAbility,
}: HeroControlsProps) {
  const isDefeated = hero.health === 0;
  const status = isDefeated
    ? `Back in ${hero.respawnSeconds}s`
    : `Health ${hero.health}/${hero.maxHealth}`;

  return (
    <>
      <ControlButton
        title={definition.name}
        status={isSelected ? 'Tap the map' : status}
        accessibilityLabel={`${definition.name}. ${status}. Select to move.`}
        disabled={isDefeated || !canMove}
        isSelected={isSelected}
        onPress={onToggleSelected}
      />
      {definition.abilities.map((ability) => {
        const cooldown = hero.abilities.find(({ id }) => id === ability.id)?.cooldownSeconds ?? 0;
        const abilityStatus = cooldown > 0 ? `Wait ${cooldown}s` : 'Ready';
        return (
          <ControlButton
            key={ability.id}
            title={ability.name}
            status={abilityStatus}
            accessibilityLabel={`${ability.name}. ${abilityStatus}. ${ability.description}`}
            disabled={isDefeated || cooldown > 0}
            onPress={() => onUseAbility(ability.id)}
          />
        );
      })}
    </>
  );
}

interface ControlButtonProps {
  title: string;
  status: string;
  accessibilityLabel: string;
  disabled: boolean;
  isSelected?: boolean;
  onPress: () => void;
}

function ControlButton({
  title,
  status,
  accessibilityLabel,
  disabled,
  isSelected = false,
  onPress,
}: ControlButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, selected: isSelected }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        disabled && styles.disabled,
        isSelected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      <Text maxFontSizeMultiplier={MAX_HUD_FONT_SCALE} style={styles.title}>
        {title}
      </Text>
      <Text maxFontSizeMultiplier={MAX_HUD_FONT_SCALE} style={styles.status}>
        {status}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH_SIZE,
    paddingHorizontal: spacing.sm / 2,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  disabled: { borderStyle: 'dashed', opacity: 0.65 },
  selected: { borderColor: colors.accent, borderWidth: 4 },
  pressed: { opacity: 0.7 },
  title: { color: colors.text, fontSize: 14, fontWeight: '700', textAlign: 'center' },
  status: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
});
