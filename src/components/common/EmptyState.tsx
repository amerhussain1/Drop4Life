import { StyleSheet, Text, View } from 'react-native';
import { spacing, typography, useTheme } from '../../theme';
import { AppIcon, type IconName } from './AppIcon';
import { AppButton } from './AppButton';

interface Props {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: IconName;
}

export function EmptyState({ title, message, actionLabel, onAction, icon = 'sparkle' }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
        <AppIcon name={icon} color={colors.primaryStrong} size={26} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text>
      {actionLabel && onAction ? (
        <AppButton title={actionLabel} onPress={onAction} variant="outline" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: spacing.xxxl, paddingHorizontal: spacing.md },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: { ...typography.h3, textAlign: 'center' },
  message: { ...typography.caption, textAlign: 'center', marginTop: spacing.sm, marginBottom: spacing.lg },
});
