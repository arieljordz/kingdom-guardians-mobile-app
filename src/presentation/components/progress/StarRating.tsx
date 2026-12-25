import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { MAX_STARS } from '@/domain/scoring';
import { Icon } from '@/presentation/components/icons/Icon';
import { duration } from '@/presentation/theme';

interface StarRatingProps {
  stars: number;
  size?: number;
  /** Reveals the stars one after another. */
  isRevealed?: boolean;
}

/** Filled and empty stars differ in shape shading as well as color. */
export function StarRating({ stars, size = 18, isRevealed = false }: StarRatingProps) {
  return (
    <View accessible accessibilityLabel={describeStars(stars)} style={styles.row}>
      {Array.from({ length: MAX_STARS }, (_, index) => {
        if (index >= stars) return <Icon key={index} name="star-empty" size={size} />;
        if (!isRevealed) return <Icon key={index} name="star" size={size} />;
        const entering = ZoomIn.duration(duration.normal).delay((index + 1) * duration.starStep);
        return (
          <View key={index}>
            <Icon name="star-empty" size={size} />
            <Animated.View entering={entering} style={StyleSheet.absoluteFill}>
              <Icon name="star" size={size} />
            </Animated.View>
          </View>
        );
      })}
    </View>
  );
}

export function describeStars(stars: number): string {
  return `${stars} of ${MAX_STARS} stars`;
}

const styles = StyleSheet.create({ row: { flexDirection: 'row' } });
