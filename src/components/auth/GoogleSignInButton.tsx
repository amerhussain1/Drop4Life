import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { elevation, radius, spacing, typography, useTheme } from '../../theme';
import { useAuth } from '../../hooks/useAuth';

interface Props {
  label?: string;
}

/** Live Google Sign-In button: native Google account picker -> Supabase session. */
export function GoogleSignInButton({ label = 'Continue with Google' }: Props) {
  const { colors } = useTheme();
  const { signInWithGoogle } = useAuth();
  const [busy, setBusy] = useState(false);

  const onPress = async () => {
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      const result = await signInWithGoogle();
      if (!result.user) {
        Alert.alert('Google Sign-In', result.message);
      }
    } catch (error) {
      Alert.alert(
        'Google Sign-In',
        error instanceof Error ? error.message : 'Could not sign in with Google.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={busy}
      onPress={() => void onPress()}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.surface,
          borderColor: colors.borderStrong,
          ...elevation(colors.shadow, 1),
        },
        busy && styles.disabled,
        pressed && !busy && styles.pressed,
      ]}>
      {busy ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        <View style={[styles.icon, { backgroundColor: colors.surface }]}>
          <Text style={styles.iconText}>G</Text>
        </View>
      )}
      <Text style={[styles.label, { color: colors.text }]}>
        {busy ? 'Connecting to Google…' : label}
      </Text>
    </Pressable>
  );
}

export function AuthDivider({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.dividerRow}>
      <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
      <Text style={[styles.dividerLabel, { color: colors.textMuted }]}>{label}</Text>
      <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  icon: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  iconText: { color: '#4285F4', fontSize: 18, fontWeight: '700', textAlign: 'center' },
  label: { ...typography.button },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.85 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing.md },
  dividerLine: { flex: 1, height: 1 },
  dividerLabel: { ...typography.caption, marginHorizontal: spacing.sm },
});
