import { StyleSheet, View } from 'react-native';

import type { HeroDefinition } from '@/content/schemas/hero';
import { AbilityButton } from '@/presentation/components/buttons/AbilityButton';

import type { ControlSize } from './battleLayout';
import type { HudState } from './hud';

interface HeroAbilitiesProps {
  definition: HeroDefinition;
  hero: HudState['hero'];
  controlSize: ControlSize;
  onUse: (abilityId: string) => void;
}

const SIZES: Record<ControlSize, number> = { compact: 58, regular: 72, large: 94 };

export function HeroAbilities({ definition, hero, controlSize, onUse }: HeroAbilitiesProps) {
  return (
    <View pointerEvents="box-none" style={styles.row}>
      {definition.abilities.map((ability) => (
        <AbilityButton
          key={ability.id}
          abilityId={ability.id}
          name={ability.name}
          description={ability.description}
          cooldownSeconds={hero.abilities.find(({ id }) => id === ability.id)?.cooldownSeconds ?? 0}
          totalCooldownSeconds={ability.cooldownSeconds}
          isBlocked={hero.health === 0}
          size={SIZES[controlSize]}
          onPress={() => onUse(ability.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 2 } });
