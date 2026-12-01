import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { elevation, radius, spacing, typography, useTheme } from '../../theme';
import { AppIcon, type IconName } from './AppIcon';

type Variant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  icon?: IconName;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  accessibilityLabel,
  icon,
  fullWidth = true,
  style,
  textStyle,
}: Props) {
  const { colors } = useTheme();
  const isDisabled = disabled || loading;

  const palette: Record<Variant, { background: string; text: string; border: string; shadow: string }> = {
    primary: {
      background: colors.primary,
      text: colors.onPrimary,
      border: colors.primary,
      shadow: colors.primary,
    },
    secondary: {
      background: colors.secondary,
      text: colors.onSecondary,
      border: colors.secondary,
      shadow: colors.shadow,
    },
    outline: {
      background: colors.surface,
      text: colors.primaryStrong,
      border: colors.borderStrong,
      shadow: colors.shadow,
    },
    danger: {
      background: colors.error,
      text: colors.onPrimary,
      border: colors.error,
      shadow: colors.error,
    },
    ghost: {
      background: 'transparent',
      text: colors.primaryStrong,
      border: 'transparent',
      shadow: 'transparent',
    },
  };
  const tone = palette[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        fullWidth && styles.fullWidth,
        style,
        {
          backgroundColor: tone.background,
          borderColor: tone.border,
          ...elevation(tone.shadow, variant === 'primary' ? 2 : 1),
        },
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
      ]}>
      {loading ? (
        <ActivityIndicator color={tone.text} />
      ) : (
        <View style={styles.content}>
          {icon ? <AppIcon name={icon} color={tone.text} size={18} stroke={2} /> : null}
          <Text style={[styles.text, { color: tone.text }, icon && styles.textWithIcon, textStyle]}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  fullWidth: { width: '100%' },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  textWithIcon: { marginLeft: spacing.sm },
  text: { ...typography.button },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
});
