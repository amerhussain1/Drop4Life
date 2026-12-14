import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '../../theme';
import type { RequestStatus } from '../../types/app';

const LABELS: Record<RequestStatus, string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  declined: 'Declined',
  cancelled: 'Cancelled',
  completed: 'Completed',
};

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  const { colors } = useTheme();
  const tone: Record<'background' | 'text', string> = {
    pending: { background: colors.warningSoft, text: colors.warning },
    accepted: { background: colors.successSoft, text: colors.success },
    declined: { background: colors.errorSoft, text: colors.error },
    cancelled: { background: colors.backgroundAlt, text: colors.textMuted },
    completed: { background: colors.successSoft, text: colors.success },
  }[status] ?? { background: colors.backgroundAlt, text: colors.textMuted };

  return (
    <View style={[styles.badge, { backgroundColor: tone.background, borderColor: tone.text }]}>
      <Text style={[styles.text, { color: tone.text }]}>{LABELS[status] ?? status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  text: { ...typography.small, fontWeight: '700' as const },
});
