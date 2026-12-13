import { StyleSheet, Text, View } from 'react-native';
import { spacing, typography, useTheme } from '../../theme';

interface Props {
  average: number | null;
  count: number;
}

/** Compact 1–5 star summary. Ratings come only from completed donations. */
export function RatingSummary({ average, count }: Props) {
  const { colors } = useTheme();
  const filled = average === null ? 0 : Math.round(average);
  const summary =
    average === null
      ? 'No ratings yet'
      : `${average.toFixed(1)} out of 5 · ${count} rating${count === 1 ? '' : 's'}`;

  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityLabel={average === null ? 'No donor ratings yet' : summary}>
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map(star => (
          <Text
            key={star}
            style={[
              styles.star,
              { color: star <= filled ? colors.warning : colors.border },
            ]}>
            ★
          </Text>
        ))}
      </View>
      <Text style={[styles.summary, { color: colors.text }]}>{summary}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  stars: { flexDirection: 'row', gap: spacing.xxs },
  star: { fontSize: 26, lineHeight: 30 },
  summary: { ...typography.bodyStrong },
});
