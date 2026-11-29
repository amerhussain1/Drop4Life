import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '../../theme';
import { AppIcon } from './AppIcon';
import { AppButton } from './AppButton';

interface Props {
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
}

export function ErrorView({ message, retryLabel = 'Try again', onRetry }: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.errorSoft, borderColor: colors.error },
      ]}>
      <View style={styles.heading}>
        <AppIcon name="shield" color={colors.error} size={20} />
        <Text style={[styles.title, { color: colors.error }]}>Something went wrong</Text>
      </View>
      <Text style={[styles.message, { color: colors.text }]}>{message}</Text>
      {onRetry ? <AppButton title={retryLabel} onPress={onRetry} variant="outline" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginVertical: spacing.md,
  },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { ...typography.h3 },
  message: { ...typography.caption, marginTop: spacing.sm, marginBottom: spacing.md },
});
