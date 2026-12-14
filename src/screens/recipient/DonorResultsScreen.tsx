import { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon } from '../../components/common/AppIcon';
import { DonorCard } from '../../components/donor/DonorCard';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorView } from '../../components/common/ErrorView';
import { LoadingView } from '../../components/common/LoadingView';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import { useDonorSearch } from '../../hooks/useDonorSearch';
import { isDemoMode } from '../../utils/config';
import { compatibleDonorGroups } from '../../utils/bloodCompatibility';
import type { AppNavigation, RootStackParamList } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

export function DonorResultsScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const route = useRoute<RouteProp<RootStackParamList, 'DonorResults'>>();
  const { profile } = useAuth();
  const { location } = useLocation();
  const bloodGroup = route.params?.bloodGroup ?? profile?.bloodGroup ?? null;
  const exactOnly = route.params?.exactOnly ?? false;
  const missingBloodGroup = !bloodGroup;
  const missingLocation = !location;
  const needsSetup = missingBloodGroup || missingLocation;
  const {
    radiusKm,
    results,
    loading,
    hasSearched,
    error,
    explanation,
    city,
    citiesLoaded,
    canExpand,
    runSearch,
    expandSearch,
    refreshExclusions,
  } = useDonorSearch(bloodGroup, {
    initialRadiusKm: route.params?.radiusKm,
    exactOnly,
    cityId: route.params?.cityId,
  });

  // Applying filters (appliedAt changes) or first opening this screen with a
  // complete setup runs the search automatically — no second tap needed.
  const appliedAt = route.params?.appliedAt;
  const autoKey = `${bloodGroup ?? ''}|${route.params?.radiusKm ?? ''}|${exactOnly}|${route.params?.cityId ?? ''}|${appliedAt ?? 'initial'}`;
  const lastAutoKey = useRef<string | null>(null);
  useEffect(() => {
    if (needsSetup || isDemoMode || !citiesLoaded) return;
    if (lastAutoKey.current === autoKey) return;
    lastAutoKey.current = autoKey;
    void runSearch(route.params?.radiusKm ?? radiusKm);
    // radiusKm is the hook's synced value; autoKey guards re-runs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoKey, needsSetup, citiesLoaded, runSearch]);

  // A donor removed for today must disappear when returning to results.
  useFocusEffect(
    useCallback(() => {
      void refreshExclusions();
      // refreshExclusions is recreated each render; run on focus only
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  const filterSummary = bloodGroup
    ? `${exactOnly ? `Exact ${bloodGroup}` : `Compatible with ${bloodGroup} (${compatibleDonorGroups(bloodGroup).join(', ')})`} · ${radiusKm} km · ${city ? city.name : 'any city'} · available only`
    : 'Choose a blood group in filters';

  return (
    <Screen>
      <AppHeader
        title="Find donors"
        subtitle={filterSummary}
        eyebrow="SEARCH RESULTS"
        showBack={route.name === 'DonorResults'}
      />
      {isDemoMode ? (
        <EmptyState
          title="Configuration required"
          message="Add your Supabase public URL and anon key to .env to enable real donor search. No donors are simulated."
        />
      ) : null}

      {needsSetup && !isDemoMode ? (
        <AppCard style={styles.setupCard}>
          <View style={styles.setupHeading}>
            <View style={[styles.setupIcon, { backgroundColor: colors.warningSoft }]}>
              <AppIcon name="settings" color={colors.warning} size={20} />
            </View>
            <View style={styles.setupCopy}>
              <Text style={[styles.setupTitle, { color: colors.text }]}>Complete your setup</Text>
              <Text style={[styles.setupText, { color: colors.textMuted }]}>
                Search needs your blood group and a shared location.
              </Text>
            </View>
          </View>
          {missingBloodGroup ? (
            <AppButton
              title="Set my blood group"
              onPress={() => navigation.navigate('EditProfile')}
              icon="heart"
            />
          ) : null}
          {missingLocation ? (
            <>
              <AppButton
                title="Share device GPS"
                onPress={() => navigation.navigate('GPSSetup')}
                icon="location"
              />
              <AppButton
                title="Choose location manually"
                onPress={() => navigation.navigate('ManualLocation')}
                variant="outline"
                icon="search"
              />
            </>
          ) : null}
        </AppCard>
      ) : null}

      <AppButton
        title={hasSearched ? 'Search again' : 'Search nearby donors'}
        onPress={() => void runSearch(radiusKm)}
        loading={loading || !citiesLoaded}
        disabled={needsSetup || isDemoMode}
        icon="search"
      />
      <AppButton
        title="Search filters"
        onPress={() =>
          navigation.navigate('SearchFilters', {
            bloodGroup: bloodGroup ?? undefined,
            radiusKm,
            exactOnly,
            cityId: city?.id ?? null,
          })
        }
        variant="outline"
        icon="settings"
      />
      {error && !needsSetup ? <ErrorView message={error} /> : null}
      {loading ? <LoadingView message={`Searching within ${radiusKm} km…`} /> : null}
      {explanation && hasSearched ? (
        <AppCard style={styles.summaryCard}>
          <View style={styles.summaryHeading}>
            <View style={[styles.summaryIcon, { backgroundColor: colors.primarySoft }]}>
              <AppIcon name="search" color={colors.primaryStrong} size={18} />
            </View>
            <Text style={[styles.summaryTitle, { color: colors.text }]}>Search summary</Text>
          </View>
          <Text style={[styles.summaryText, { color: colors.textMuted }]}>{explanation}</Text>
        </AppCard>
      ) : null}
      {!loading && !hasSearched && !needsSetup && !isDemoMode ? (
        <EmptyState
          title="Ready to search"
          message="Tap Search nearby donors, or open Search filters to change blood group, city, or radius."
          icon="search"
        />
      ) : null}
      {!loading && hasSearched && !error && !needsSetup && results.length === 0 ? (
        <EmptyState
          title="No donors found"
          message={`No available ${exactOnly ? 'exact-group' : 'compatible'} donors within ${radiusKm} km${city ? ` in ${city.name}` : ''}. Expand the radius, change filters, or try again later.`}
          icon="search"
        />
      ) : null}
      {results.map(donor => (
        <DonorCard
          donor={donor}
          key={donor.userId}
          onView={() =>
            navigation.navigate('DonorDetails', {
              donor,
              neededBloodGroup: bloodGroup ?? undefined,
            })
          }
        />
      ))}
      {hasSearched && canExpand && !loading ? (
        <AppButton
          title="Expand search radius"
          onPress={expandSearch}
          variant="secondary"
          icon="plus"
        />
      ) : null}
      {hasSearched && !canExpand ? (
        <Text style={[styles.maxRadius, { color: colors.textMuted }]}>
          Maximum search radius reached.
        </Text>
      ) : null}
      <SafetyNotice compact />
    </Screen>
  );
}

const styles = StyleSheet.create({
  setupCard: { gap: spacing.md },
  setupHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  setupIcon: { width: 50, height: 50, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  setupCopy: { flex: 1 },
  setupTitle: { ...typography.h3 },
  setupText: { ...typography.caption, marginTop: spacing.xxs },
  summaryCard: { gap: spacing.md },
  summaryHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  summaryIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  summaryTitle: { ...typography.h3, flex: 1 },
  summaryText: { ...typography.caption, lineHeight: 20 },
  maxRadius: { ...typography.caption, textAlign: 'center', paddingVertical: spacing.xs },
});
