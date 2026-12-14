import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon } from '../../components/common/AppIcon';
import { BloodGroupPicker } from '../../components/common/BloodGroupPicker';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { donorService, type SupportedCity } from '../../services/donors/donorService';
import { env, isDemoMode } from '../../utils/config';
import { compatibleDonorGroups } from '../../utils/bloodCompatibility';
import { RADIUS_SEQUENCE_KM, clampRadius } from '../../utils/radius';
import type { BloodGroup } from '../../types/app';
import type { AppNavigation, RootStackParamList } from '../../app/navigation/navigationTypes';
import { radius, spacing, typography, useTheme } from '../../theme';

function snapRadius(value: number): number {
  const clamped = clampRadius(value, env.maxRadiusKm);
  return (
    RADIUS_SEQUENCE_KM.find(item => item >= clamped) ??
    RADIUS_SEQUENCE_KM[RADIUS_SEQUENCE_KM.length - 1]
  );
}

export function SearchFiltersScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const route = useRoute<RouteProp<RootStackParamList, 'SearchFilters'>>();
  const { profile } = useAuth();
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | null>(
    route.params?.bloodGroup ?? profile?.bloodGroup ?? null,
  );
  const [radiusKm, setRadiusKm] = useState(() =>
    snapRadius(route.params?.radiusKm ?? env.defaultRadiusKm),
  );
  const [exactOnly, setExactOnly] = useState(route.params?.exactOnly ?? false);
  const [cities, setCities] = useState<SupportedCity[]>([]);
  const [cityId, setCityId] = useState<string | null | undefined>(
    route.params?.cityId,
  );
  const [cityError, setCityError] = useState<string | null>(null);

  // Reopening filters must show the filters that are currently applied,
  // not the values from the first time this screen was mounted.
  useEffect(() => {
    if (route.params?.bloodGroup) setBloodGroup(route.params.bloodGroup);
    if (route.params?.radiusKm != null) {
      setRadiusKm(snapRadius(route.params.radiusKm));
    }
    if (route.params?.exactOnly != null) setExactOnly(route.params.exactOnly);
    if (route.params && 'cityId' in route.params) {
      setCityId(route.params.cityId);
    }
  }, [route.params]);

  useEffect(() => {
    let active = true;
    donorService
      .getSupportedCities()
      .then(list => {
        if (!active) return;
        setCities(list);
        setCityId(current => {
          if (current !== undefined) return current;
          const preferred =
            list.find(item => item.id === profile?.preferredCityId) ??
            list.find(
              item => item.name.toLowerCase() === env.defaultCity.toLowerCase(),
            ) ??
            list[0];
          return preferred?.id ?? null;
        });
      })
      .catch(caught => {
        if (!active) return;
        setCityError(
          caught instanceof Error
            ? caught.message
            : 'City list could not be loaded. Search will use radius only.',
        );
        setCityId(current => current ?? null);
      });
    return () => {
      active = false;
    };
    // profile is read once for the initial city choice
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const apply = () => {
    if (!bloodGroup) return;
    navigation.navigate('DonorResults', {
      bloodGroup,
      radiusKm,
      exactOnly,
      cityId: cityId ?? null,
      appliedAt: Date.now(),
    });
  };

  const reset = () => {
    setBloodGroup(profile?.bloodGroup ?? null);
    setRadiusKm(snapRadius(env.defaultRadiusKm));
    setExactOnly(false);
    const preferred =
      cities.find(item => item.id === profile?.preferredCityId) ??
      cities.find(item => item.name.toLowerCase() === env.defaultCity.toLowerCase()) ??
      cities[0];
    setCityId(preferred?.id ?? null);
  };

  const optionRow = (
    key: string,
    label: string,
    selected: boolean,
    onPress: () => void,
  ) => (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      key={key}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        {
          backgroundColor: selected ? colors.primarySoft : colors.surfaceGlass,
          borderColor: selected ? colors.primary : colors.border,
        },
        pressed && styles.pressed,
      ]}>
      <View
        style={[
          styles.radio,
          { borderColor: selected ? colors.primary : colors.borderStrong },
        ]}>
        {selected ? (
          <View style={[styles.radioDot, { backgroundColor: colors.primary }]} />
        ) : null}
      </View>
      <Text
        style={[
          styles.optionText,
          { color: selected ? colors.primaryStrong : colors.text },
        ]}>
        {label}
      </Text>
      {selected ? (
        <AppIcon name="check" color={colors.primaryStrong} size={16} />
      ) : null}
    </Pressable>
  );

  return (
    <Screen>
      <AppHeader
        title="Search filters"
        subtitle="Only available donors inside the selected radius are shown"
        eyebrow="REFINE SEARCH"
        showBack
      />
      {isDemoMode ? (
        <AppCard style={styles.card}>
          <Text style={[styles.label, { color: colors.text }]}>
            Configuration required
          </Text>
          <Text style={[styles.hint, { color: colors.textMuted }]}>
            Add your Supabase public URL and anon key to .env to enable real
            donor search. No donors are simulated in demo mode.
          </Text>
        </AppCard>
      ) : null}

      <AppCard style={styles.card}>
        <BloodGroupPicker
          value={bloodGroup}
          onChange={setBloodGroup}
          label="Required blood group"
        />
      </AppCard>

      <AppCard style={styles.card}>
        <View style={styles.switchRow}>
          <View style={styles.switchCopy}>
            <Text style={[styles.label, { color: colors.text }]}>
              Exact group only
            </Text>
            <Text style={[styles.hint, { color: colors.textMuted }]}>
              {bloodGroup
                ? exactOnly
                  ? `Only ${bloodGroup} donors will be shown.`
                  : `Compatible groups for ${bloodGroup}: ${compatibleDonorGroups(bloodGroup).join(', ')}. Hospital staff must confirm compatibility.`
                : 'Choose a blood group first.'}
            </Text>
          </View>
          <Switch
            accessibilityLabel="Exact blood group only"
            value={exactOnly}
            onValueChange={setExactOnly}
            trackColor={{ false: colors.borderStrong, true: colors.primary }}
          />
        </View>
      </AppCard>

      <AppCard style={styles.card}>
        <Text style={[styles.label, { color: colors.text }]}>City</Text>
        <Text style={[styles.hint, { color: colors.textMuted }]}>
          {cityError ??
            'If a verified city boundary is configured it is enforced; otherwise the radius alone restricts results.'}
        </Text>
        {cities.map(city =>
          optionRow(
            city.id,
            `${city.name}, ${city.country}`,
            cityId === city.id,
            () => setCityId(city.id),
          ),
        )}
        {optionRow('any-city', 'Any city (radius only)', cityId === null, () =>
          setCityId(null),
        )}
      </AppCard>

      <AppCard style={styles.card}>
        <Text style={[styles.label, { color: colors.text }]}>Search radius</Text>
        <Text style={[styles.hint, { color: colors.textMuted }]}>
          Results stay within this exact radius. You can expand it from the
          results screen if nobody is found.
        </Text>
        {RADIUS_SEQUENCE_KM.filter(value => value <= env.maxRadiusKm).map(value =>
          optionRow(`radius-${value}`, `${value} km`, radiusKm === value, () =>
            setRadiusKm(value),
          ),
        )}
      </AppCard>

      <SafetyNotice compact />
      <AppButton
        title="Apply filters and search"
        onPress={apply}
        disabled={!bloodGroup || isDemoMode}
        icon="check"
      />
      <AppButton title="Reset filters" onPress={reset} variant="outline" icon="settings" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  label: { ...typography.h3 },
  hint: { ...typography.caption, lineHeight: 20 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 56,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
  optionText: { ...typography.bodyStrong, flex: 1 },
  pressed: { opacity: 0.85 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  switchCopy: { flex: 1 },
});
