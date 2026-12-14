import { StyleSheet, Text, View } from 'react-native';
import { spacing, typography, useTheme } from '../../theme';
import type { UsernameStatus } from '../../hooks/useUsernameAvailability';

const MESSAGES: Partial<Record<UsernameStatus, string>> = {
  checking: 'Checking availability…',
  available: 'Available',
  taken: 'Already taken — choose another or pick a suggestion.',
  invalid: 'Use 3–20 lowercase letters, numbers or underscores.',
  unverified: 'Availability could not be checked; we will confirm when you continue.',
};

export function UsernameStatusText({ status }: { status: UsernameStatus }) {
  const { colors } = useTheme();
  const message = MESSAGES[status];
  if (!message) {
    return null;
  }
  const color =
    status === 'available'
      ? colors.success
      : status === 'taken' || status === 'invalid'
        ? colors.error
        : colors.textMuted;

  return (
    <View style={styles.row}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.text, { color }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm, paddingHorizontal: spacing.xs },
  dot: { width: 7, height: 7, borderRadius: 4 },
  text: { ...typography.caption, flex: 1 },
});
