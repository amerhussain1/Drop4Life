import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon } from '../../components/common/AppIcon';
import { BloodGroupPicker } from '../../components/common/BloodGroupPicker';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { env } from '../../utils/config';
import { RADIUS_SEQUENCE_KM } from '../../utils/radius';
import type { BloodGroup } from '../../types/app';
import type { AppNavigation, RootStackParamList } from '../../app/navigation/navigationTypes';
import { radius, spacing, typography, useTheme } from '../../theme';

export function SearchFiltersScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const route = useRoute<RouteProp<RootStackParamList, 'SearchFilters'>>();
  const { profile } = useAuth();
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | null>(
    route.params?.bloodGroup ?? profile?.bloodGroup ?? null,
  );
  const [radiusKm, setRadiusKm] = useState(route.params?.radiusKm ?? env.defaultRadiusKm);

  const apply = () => {
    if (!bloodGroup) {
      return;
    }
    navigation.navigate('DonorResults', { bloodGroup, radiusKm });
  };

  return (
    <Screen>
      <AppHeader
        title="Search filters"
        subtitle="Results stay within the configured city boundary"
        eyebrow="REFINE SEARCH"
        showBack
      />
      <BloodGroupPicker value={bloodGroup} onChange={setBloodGroup} label="Required blood group" />

      <AppCard style={styles.card}>
        <Text style={[styles.label, { color: colors.text }]}>Starting radius</Text>
        <Text style={[styles.hint, { color: colors.textMuted }]}>
          Search expands automatically if no donors are found.
        </Text>
        {RADIUS_SEQUENCE_KM.map(value => {
          const selected = radiusKm === value;
          return (
            <Pressable
              accessibilityLabel={`Search radius ${value} kilometres`}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              key={value}
              onPress={() => setRadiusKm(value)}
              style={({ pressed }) => [
                styles.option,
                {
                  backgroundColor: selected ? colors.primarySoft : colors.surface,
                  borderColor: selected ? colors.primary : colors.border,
                },
                pressed && styles.pressed,
              ]}>
              <View style={[styles.radio, { borderColor: selected ? colors.primary : colors.borderStrong }]}>
                {selected ? <View style={[styles.radioDot, { backgroundColor: colors.primary }]} /> : null}
              </View>
              <Text style={[styles.optionText, { color: selected ? colors.primaryStrong : colors.text }]}>
                {value} km
              </Text>
              {selected ? <AppIcon name="check" color={colors.primaryStrong} size={16} /> : null}
            </Pressable>
          );
        })}
      </AppCard>

      <SafetyNotice compact />
      <AppButton title="Apply filters" onPress={apply} disabled={!bloodGroup} icon="check" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  label: { ...typography.bodyStrong },
  hint: { ...typography.caption, marginTop: spacing.xxs, marginBottom: spacing.md },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  optionText: { ...typography.bodyStrong, flex: 1 },
  pressed: { opacity: 0.85 },
});
