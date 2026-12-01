import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon } from '../../components/common/AppIcon';
import { AppInput } from '../../components/common/AppInput';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorView } from '../../components/common/ErrorView';
import { LoadingView } from '../../components/common/LoadingView';
import { Screen } from '../../components/common/Screen';
import { searchPlaces } from '../../services/geocoding/geocodingService';
import type { PlaceSelection } from '../../types/donor';
import type { AppNavigation, RootStackParamList } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

export function ManualLocationScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const route = useRoute<RouteProp<RootStackParamList, 'ManualLocation'>>();
  const returnToPrevious = route.params?.returnToPrevious ?? false;
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PlaceSelection[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const onSearch = async () => {
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      setResults(await searchPlaces(query));
    } catch (caught) {
      setResults([]);
      setError(caught instanceof Error ? caught.message : 'Location search failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <AppHeader
        title="Choose location manually"
        subtitle="Search a city, area, landmark or address"
        eyebrow="LOCATION SETUP"
        showBack
      />
      <AppCard style={styles.card}>
        <AppInput
          label="Place"
          value={query}
          onChangeText={setQuery}
          placeholder="e.g. Multan, Pakistan"
          autoCapitalize="sentences"
          icon="search"
        />
        <AppButton title="Search places" onPress={() => void onSearch()} loading={loading} icon="search" />
      </AppCard>
      {error ? <ErrorView message={error} /> : null}
      {loading ? <LoadingView message="Searching places…" /> : null}
      {!loading && searched && !error && results.length === 0 ? (
        <EmptyState
          title="No places found"
          message="Try a shorter search term, a nearby landmark, or check your connection."
          icon="location"
        />
      ) : null}
      {results.map(place => (
        <AppCard
          key={place.placeId}
          onPress={() => navigation.navigate('LocationConfirm', { place, returnToPrevious })}
          accessibilityLabel={`Select ${place.label}`}>
          <Text style={[styles.label, { color: colors.text }]}>{place.label}</Text>
          <Text style={[styles.meta, { color: colors.textMuted }]}>
            {[place.city, place.country].filter(Boolean).join(', ') || 'Location details unavailable'}
          </Text>
          <AppIcon name="arrow" color={colors.primaryStrong} size={16} />
        </AppCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  label: { ...typography.bodyStrong },
  meta: { ...typography.caption, marginTop: spacing.xs, marginBottom: spacing.sm },
});
