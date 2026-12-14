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
            { backgroundColor: colors.surfaceGlass, borderColor: colors.border },
            pressed && styles.pressed,
          ]}>
          <Text style={[styles.backText, { color: colors.text }]}>←</Text>
        </Pressable>
      ) : null}
      {eyebrow ? (
        <View style={[styles.eyebrowPill, { backgroundColor: colors.primarySoft, borderColor: colors.border }]}>
          <View style={[styles.eyebrowDot, { backgroundColor: colors.primary }]} />
          <Text style={[styles.eyebrow, { color: colors.primaryStrong }]}>{eyebrow}</Text>
        </View>
      ) : null}
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {subtitle ? <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: spacing.xs },
  back: {
    alignSelf: 'flex-start',
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  backText: { ...typography.h3 },
  eyebrowPill: {
    alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7,
    borderWidth: 1, borderRadius: radius.pill,
    paddingHorizontal: spacing.md, paddingVertical: 6, marginBottom: spacing.md,
  },
  eyebrowDot: { width: 7, height: 7, borderRadius: 4 },
  eyebrow: { ...typography.eyebrow },
  title: { ...typography.h2 },
  subtitle: { ...typography.caption, marginTop: spacing.sm, maxWidth: '94%' },
  pressed: { opacity: 0.75 },
});
