import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '../../theme';

export function AvailabilityBadge({ available }: { available: boolean }) {
  const { colors } = useTheme();
  const background = available ? colors.successSoft : colors.backgroundAlt;
  const foreground = available ? colors.success : colors.textMuted;

  return (
    <View style={[styles.badge, { backgroundColor: background, borderColor: foreground }]}>
      <View style={[styles.dot, { backgroundColor: foreground }]} />
      <Text style={[styles.text, { color: foreground }]}>
        {available ? 'Available' : 'Unavailable'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  text: { ...typography.small, fontWeight: '700' as const },
});
