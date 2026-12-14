import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '../../theme';
import type { AppMode } from '../../types/app';
import { AppIcon } from './AppIcon';

interface Props {
  value: AppMode;
  onChange: (value: AppMode) => void;
}

const OPTIONS: Array<{ value: AppMode; title: string; description: string; icon: 'heart' | 'search' }> = [
  { value: 'donor', title: 'Donor', description: 'Be available to nearby recipients', icon: 'heart' },
  { value: 'recipient', title: 'Recipient', description: 'Search for available donors', icon: 'search' },
];

export function ModePicker({ value, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>Start in which mode?</Text>
      {OPTIONS.map(option => {
        const selected = value === option.value;
        return (
          <Pressable
            accessibilityLabel={`${option.title} mode`}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            key={option.value}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.option,
              {
                backgroundColor: selected ? colors.primarySoft : colors.surfaceGlass,
                borderColor: selected ? colors.primary : colors.border,
              },
              pressed && styles.pressed,
            ]}>
            <View style={[styles.iconWrap, { backgroundColor: selected ? colors.primary : colors.backgroundAlt }]}>
              <AppIcon name={option.icon} color={selected ? colors.onPrimary : colors.textMuted} size={20} />
            </View>
            <View style={styles.copy}>
              <Text style={[styles.title, { color: selected ? colors.primaryStrong : colors.text }]}>
                {option.title}
              </Text>
              <Text style={[styles.description, { color: colors.textMuted }]}>{option.description}</Text>
            </View>
            <View
              style={[
                styles.radio,
                { borderColor: selected ? colors.primary : colors.borderStrong },
              ]}>
              {selected ? <View style={[styles.radioDot, { backgroundColor: colors.primary }]} /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: spacing.md },
  label: { ...typography.bodyStrong, marginBottom: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    minHeight: 76,
  },
  iconWrap: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 },
  title: { ...typography.bodyStrong },
  description: { ...typography.caption, marginTop: spacing.xxs },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  pressed: { opacity: 0.85 },
});
