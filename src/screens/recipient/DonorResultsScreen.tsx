import { StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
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
import type { AppNavigation, RootStackParamList } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

export function DonorResultsScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const route = useRoute<RouteProp<RootStackParamList, 'DonorResults'>>();
  const { profile } = useAuth();
  const { location } = useLocation();
  const bloodGroup = route.params?.bloodGroup ?? profile?.bloodGroup ?? null;
  const missingBloodGroup = !bloodGroup;
  const missingLocation = !location;
  const needsSetup = missingBloodGroup || missingLocation;
  const {
    radiusKm,
    results,
    loading,
    error,
    explanation,
    city,
    runSearch,
    expandSearch,
  } = useDonorSearch(bloodGroup);

  return (
    <Screen>
      <AppHeader
        title="Find donors"
        subtitle={`Radius ${radiusKm} km · ${city ? city.name : 'city not configured'}`}
        eyebrow="SEARCH RESULTS"
      />
      {isDemoMode ? (
        <EmptyState
          title="Configuration required"
          message="Add your Supabase public URL and anon key to .env, then configure a verified city boundary in the database to enable real donor search. No donors are simulated."
        />
      ) : null}

      {needsSetup ? (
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
            <AppButton
              title="Add my location"
              onPress={() => navigation.navigate('Availability')}
              variant="outline"
              icon="location"
            />
          ) : null}
        </AppCard>
      ) : null}

      <AppButton
        title="Search nearby donors"
        onPress={() => void runSearch(route.params?.radiusKm ?? radiusKm, true)}
        loading={loading}
        disabled={needsSetup}
        icon="search"
      />
      <AppButton
        title="Search filters"
        onPress={() => navigation.navigate('SearchFilters', { bloodGroup: bloodGroup ?? undefined, radiusKm })}
        variant="outline"
        icon="settings"
      />
      {error && !needsSetup ? <ErrorView message={error} /> : null}
      {loading ? <LoadingView message={`Searching within ${radiusKm} km…`} /> : null}
      {explanation ? (
        <AppCard style={{ backgroundColor: colors.surfaceElevated }}>
          <AppHeader title="Search summary" subtitle={explanation} />
        </AppCard>
      ) : null}
      {!loading && !error && !needsSetup && results.length === 0 ? (
        <EmptyState
          title="No donors found"
          message="You can expand the search, change your filters, or try again later. Only available donors inside the city boundary are shown."
          icon="search"
        />
      ) : null}
      {results.map(donor => (
        <DonorCard
          donor={donor}
          key={donor.userId}
          onView={() => navigation.navigate('DonorDetails', { donor })}
        />
      ))}
      {results.length > 0 ? (
        <AppButton title="Expand search radius" onPress={expandSearch} variant="secondary" icon="plus" />
      ) : null}
      <SafetyNotice compact />
    </Screen>
  );
}

const styles = StyleSheet.create({
  setupCard: { marginBottom: spacing.lg },
  setupHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  setupIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  setupCopy: { flex: 1 },
  setupTitle: { ...typography.bodyStrong },
  setupText: { ...typography.caption, marginTop: spacing.xxs },
});
