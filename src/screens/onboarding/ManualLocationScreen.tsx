import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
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
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

export function ManualLocationScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PlaceSelection[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const searchSeq = useRef(0);

  const onSearch = async () => {
    if (query.trim().length < 2) {
      setError('Enter at least 2 characters to search.');
      return;
    }
    const seq = ++searchSeq.current;
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const found = await searchPlaces(query.trim());
      if (seq === searchSeq.current) setResults(found);
    } catch (caught) {
      if (seq !== searchSeq.current) return;
      setResults([]);
      setError(caught instanceof Error ? caught.message : 'Location search failed.');
    } finally {
      if (seq === searchSeq.current) setLoading(false);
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
          onChangeText={value => {
            setQuery(value);
            setResults([]);
            setSearched(false);
          }}
          returnKeyType="search"
          onSubmitEditing={() => void onSearch()}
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
          style={styles.resultCard}
          onPress={() => navigation.navigate('LocationConfirm', { place })}
          accessibilityLabel={`Select ${place.label}`}>
          <View style={styles.resultRow}>
            <View style={[styles.resultIcon, { backgroundColor: colors.primarySoft }]}>
              <AppIcon name="location" color={colors.primaryStrong} size={19} />
            </View>
            <View style={styles.resultCopy}>
              <Text style={[styles.label, { color: colors.text }]}>{place.label}</Text>
              <Text style={[styles.meta, { color: colors.textMuted }]}>
                {[place.city, place.country].filter(Boolean).join(', ') || 'Location details unavailable'}
              </Text>
            </View>
            <AppIcon name="arrow" color={colors.primaryStrong} size={17} />
          </View>
        </AppCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  resultCard: { gap: spacing.md },
  card: { gap: spacing.md },
  resultRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  resultIcon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  resultCopy: { flex: 1 },
  label: { ...typography.bodyStrong },
  meta: { ...typography.caption, marginTop: spacing.xxs },
});
