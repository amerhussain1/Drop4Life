import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '../../theme';

export function LoadingView({ message = 'Loading…' }: { message?: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.container} accessibilityRole="progressbar">
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surfaceGlass, borderColor: colors.border },
        ]}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={[styles.text, { color: colors.textMuted }]}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: spacing.xl, flex: 1, justifyContent: 'center' },
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xxl,
    alignItems: 'center',
    minWidth: 180,
  },
  text: { ...typography.caption, marginTop: spacing.md, textAlign: 'center' },
});
