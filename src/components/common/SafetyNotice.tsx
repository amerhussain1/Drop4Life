import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '../../theme';
import { AppIcon } from './AppIcon';

export const SAFETY_TEXT =
  'Drop4Life only helps people find and contact each other. A hospital, blood bank, and qualified medical staff must confirm donor eligibility, blood group compatibility, and transfusion suitability.';

export function SafetyNotice({ compact = false }: { compact?: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.warningSoft, borderLeftColor: colors.warning },
      ]}>
      <View style={styles.heading}>
        <AppIcon name="shield" color={colors.warning} size={18} />
        <Text style={[styles.title, { color: colors.warning }]}>Safety notice</Text>
      </View>
      <Text style={[styles.text, { color: colors.text }]}>{SAFETY_TEXT}</Text>
      {!compact ? (
        <Text style={[styles.footnote, { color: colors.textMuted }]}>
          The app is not a medical or diagnostic service.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderLeftWidth: 3,
    borderRadius: radius.md,
    padding: spacing.md,
    marginVertical: spacing.lg,
  },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { ...typography.bodyStrong },
  text: { ...typography.caption, marginTop: spacing.sm },
  footnote: { ...typography.small, marginTop: spacing.sm },
});
