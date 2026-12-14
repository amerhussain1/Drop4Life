import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '../../theme';
import { AppIcon, type IconName } from './AppIcon';

interface Props {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  error?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'numeric';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  multiline?: boolean;
  icon?: IconName;
  maxLength?: number;
  returnKeyType?: 'done' | 'next' | 'search' | 'go';
  onSubmitEditing?: () => void;
  autoComplete?: 'email' | 'password' | 'name' | 'tel' | 'off';
}

export function AppInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  multiline = false,
  icon,
  maxLength,
  returnKeyType,
  onSubmitEditing,
  autoComplete,
}: Props) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.error : focused ? colors.primary : colors.border;

  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: colors.surfaceGlass,
            borderColor,
          },
          focused && styles.inputFocused,
        ]}>
        {icon ? (
          <View style={[styles.icon, { backgroundColor: focused ? colors.primarySoft : colors.backgroundAlt }]}>
            <AppIcon name={icon} color={focused ? colors.primary : colors.textMuted} size={18} />
          </View>
        ) : null}
        <TextInput
          accessibilityLabel={label}
          autoCapitalize={autoCapitalize}
          keyboardType={keyboardType}
          multiline={multiline}
          onChangeText={onChangeText}
          onBlur={() => setFocused(false)}
          onFocus={() => setFocused(true)}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secureTextEntry}
          style={[
            styles.input,
            { color: colors.text },
            icon && styles.inputWithIcon,
            multiline && styles.multiline,
          ]}
          value={value}
          maxLength={maxLength}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          autoComplete={autoComplete}
        />
      </View>
      {error ? (
        <Text accessibilityLiveRegion="polite" style={[styles.error, { color: colors.error }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: spacing.md },
  label: { ...typography.bodyStrong, marginBottom: spacing.sm, marginLeft: spacing.xs },
  inputWrap: {
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    borderWidth: 1,
    paddingHorizontal: spacing.xs,
  },
  inputFocused: { borderWidth: 1.6 },
  icon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginLeft: spacing.xs },
  input: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...typography.body,
  },
  inputWithIcon: { paddingLeft: spacing.sm },
  multiline: { minHeight: 92, textAlignVertical: 'top' },
  error: { ...typography.caption, marginTop: spacing.xs },
});
