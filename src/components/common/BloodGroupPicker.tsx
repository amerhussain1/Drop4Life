import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '../../theme';
import { BLOOD_GROUPS, type BloodGroup } from '../../types/app';

interface Props {
  value: BloodGroup | null;
  onChange: (value: BloodGroup) => void;
  label?: string;
}

export function BloodGroupPicker({ value, onChange, label = 'Blood group' }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View style={styles.grid}>
        {BLOOD_GROUPS.map(group => {
          const selected = value === group;
          return (
            <Pressable
              accessibilityLabel={`Blood group ${group}`}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              key={group}
              onPress={() => onChange(group)}
              style={({ pressed }) => [
                styles.pill,
                {
                  backgroundColor: selected ? colors.primary : colors.surfaceGlass,
                  borderColor: selected ? colors.primary : colors.border,
                },
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.pillText, { color: selected ? colors.onPrimary : colors.text }]}>
                {group}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: spacing.md },
  label: { ...typography.bodyStrong, marginBottom: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: {
    borderWidth: 1,
    borderRadius: radius.md,
    flexGrow: 1,
    flexBasis: '21%',
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  pillText: { ...typography.bodyStrong },
  pressed: { opacity: 0.8 },
});
