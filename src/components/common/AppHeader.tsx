import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { radius, spacing, typography, useTheme } from '../../theme';
import type { AppNavigation } from '../../app/navigation/navigationTypes';

interface Props {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  eyebrow?: string;
}

export function AppHeader({ title, subtitle, showBack = false, eyebrow }: Props) {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();

  return (
    <View style={styles.header}>
      {showBack ? (
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.back,
            { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            pressed && styles.pressed,
          ]}>
          <Text style={[styles.backText, { color: colors.text }]}>←</Text>
        </Pressable>
      ) : null}
      {eyebrow ? <Text style={[styles.eyebrow, { color: colors.primaryStrong }]}>{eyebrow}</Text> : null}
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {subtitle ? <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text> : null}
      <View style={[styles.accent, { backgroundColor: colors.primary }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: spacing.xl },
  back: {
    alignSelf: 'flex-start',
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  backText: { ...typography.h3 },
  eyebrow: { ...typography.eyebrow, marginBottom: spacing.xs },
  title: { ...typography.h2 },
  subtitle: { ...typography.caption, marginTop: spacing.xs, maxWidth: '92%' },
  accent: { width: 44, height: 3, borderRadius: 3, marginTop: spacing.md },
  pressed: { opacity: 0.75 },
});
