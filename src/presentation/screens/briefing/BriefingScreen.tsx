import { useRouter } from 'expo-router';
import { Image, ScrollView, StyleSheet, View } from 'react-native';

import { getCatalog } from '@/content';
import type { BattleDefinition } from '@/content/schemas/endless';
import { countBattleWaves } from '@/domain/waves';
import { GameText } from '@/presentation/components/GameText';
import { PrimaryButton } from '@/presentation/components/buttons/PrimaryButton';
import { Icon } from '@/presentation/components/icons/Icon';
import { Screen } from '@/presentation/components/layout/Screen';
import { FantasyPanel } from '@/presentation/components/panels/FantasyPanel';
import { getLevelEnemies } from '@/presentation/game/tips';
import {
  colors,
  getEnemyArt,
  getHeroPortrait,
  radius,
  spacing,
  type IconName,
} from '@/presentation/theme';

export function BriefingScreen({ level }: { level: BattleDefinition }) {
  const router = useRouter();
  const waves = countBattleWaves(level);
  const hero = getCatalog().heroes.find(({ id }) => id === level.hero.heroId);

  return (
    <Screen
      title={level.name}
      isScrollable={false}
      aside={
        <PrimaryButton
          label="Start battle"
          icon="damage"
          onPress={() =>
            router.replace({ pathname: '/game/[levelId]', params: { levelId: level.id } })
          }
        />
      }
    >
      <View style={styles.columns}>
        <FantasyPanel tone="parchment" style={styles.column} contentStyle={styles.fill}>
          <ScrollView contentContainerStyle={styles.section}>
            <GameText tone="onParchment">{level.briefing}</GameText>
            <View style={styles.facts}>
              <Fact icon="wave" text={waves === null ? 'Endless waves' : `${waves} waves`} />
              <Fact icon="gold" text={`${level.startingGold} gold`} />
              <Fact icon="lives" text={`${level.startingLives} lives`} />
            </View>
            {level.strategy && (
              <View>
                <GameText accessibilityRole="header" variant="panelTitle" tone="onParchment">
                  Strategy
                </GameText>
                <GameText tone="onParchment">{level.strategy}</GameText>
              </View>
            )}
            {hero && (
              <View style={styles.entry}>
                <Image
                  accessible={false}
                  source={getHeroPortrait(hero.id)}
                  style={styles.portrait}
                />
                <View style={styles.entryText}>
                  <GameText variant="cardTitle" tone="onParchment">
                    {hero.name} fights with you
                  </GameText>
                  <GameText variant="label" tone="onParchmentMuted">
                    {hero.abilities.map(({ name }) => name).join(' and ')}
                  </GameText>
                </View>
              </View>
            )}
          </ScrollView>
        </FantasyPanel>
        <FantasyPanel style={styles.column} contentStyle={styles.fill}>
          <ScrollView contentContainerStyle={styles.section}>
            <GameText accessibilityRole="header" variant="panelTitle" tone="gold">
              Enemies
            </GameText>
            {getLevelEnemies(level).map((enemy) => (
              <View key={enemy.id} style={styles.entry}>
                <Image accessible={false} source={getEnemyArt(enemy.id)} style={styles.enemy} />
                <View style={styles.entryText}>
                  <GameText variant="cardTitle" tone={enemy.isBoss ? 'danger' : 'primary'}>
                    {enemy.isBoss ? `${enemy.name}, boss` : enemy.name}
                  </GameText>
                  <GameText variant="label">{enemy.description}</GameText>
                </View>
              </View>
            ))}
          </ScrollView>
        </FantasyPanel>
      </View>
    </Screen>
  );
}

function Fact({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={styles.fact}>
      <Icon name={icon} />
      <GameText variant="cardTitle" tone="onParchment">
        {text}
      </GameText>
    </View>
  );
}

const styles = StyleSheet.create({
  columns: {
    flex: 1,
    width: '100%',
    maxWidth: 1000,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  column: { flex: 1, maxHeight: '100%' },
  fill: { padding: spacing.md },
  section: { gap: spacing.md },
  facts: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.xs },
  fact: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  entry: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  entryText: { flex: 1 },
  enemy: { width: 52, height: 52 },
  portrait: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border.ink,
  },
});
