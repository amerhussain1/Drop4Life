import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '../../theme';
import { demoModeReason, isDemoMode } from '../../utils/config';
import { AppIcon } from './AppIcon';

/** Visible whenever public client configuration is missing. */
export function DemoBanner() {
  const { colors } = useTheme();
  if (!isDemoMode) {
    return null;
  }
  return (
    <View
      style={[styles.banner, { backgroundColor: colors.secondary }]}
      accessibilityLabel="Demo mode notice">
      <AppIcon name="sparkle" color={colors.onSecondary} size={18} />
      <View style={styles.copy}>
        <Text style={[styles.title, { color: colors.onSecondary }]}>Local demo mode</Text>
        <Text style={[styles.text, { color: colors.onSecondary }]}>{demoModeReason}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  copy: { flex: 1 },
  title: { ...typography.bodyStrong },
  text: { ...typography.caption, marginTop: spacing.xxs, opacity: 0.85 },
});
