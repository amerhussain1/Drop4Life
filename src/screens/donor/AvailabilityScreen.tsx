import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon } from '../../components/common/AppIcon';
import { AvailabilityBadge } from '../../components/donor/AvailabilityBadge';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import { formatLocationFreshness, formatTimestamp } from '../../utils/dateTime';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { radius, spacing, typography, useTheme } from '../../theme';

export function AvailabilityScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const route = useRoute();
  const { profile, updateProfile } = useAuth();
  const { location, loading, error, shareGps, stopSharing, clearError } = useLocation();
  const available = Boolean(profile?.isDonorAvailable);
  const canBeAvailable = Boolean(location && profile?.bloodGroup);
  const toggleAvailability = async () => {
    if (!available && !canBeAvailable) {
      Alert.alert(
        'Add location and blood group first',
        'Recipients can only find you when a location is shared and your blood group is set. Add those, then turn availability on.',
      );
      return;
    }
    const updated = await updateProfile({ isDonorAvailable: !available });
    if (!updated) {
      Alert.alert('Could not update availability', 'Please check your connection and try again.');
    }
  };

  const confirmStop = () => {
    Alert.alert('Stop sharing location?', 'Your saved location will be deleted and you will no longer appear in searches.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Stop sharing', style: 'destructive', onPress: () => void stopSharing() },
    ]);
  };

  return (
    <Screen>
      <AppHeader
        title="Availability"
        subtitle="Control how recipients can find you"
        eyebrow="DONOR MODE"
        showBack={route.name === 'Availability'}
      />

      <AppCard style={styles.card}>
        <View style={styles.row}>
          <View style={[styles.iconWrap, { backgroundColor: available ? colors.successSoft : colors.backgroundAlt }]}>
            <AppIcon name="heart" color={available ? colors.success : colors.textMuted} size={20} />
          </View>
          <View style={styles.heading}>
            <Text style={[styles.title, { color: colors.text }]}>Donor availability</Text>
            <Text style={[styles.hint, { color: colors.textMuted }]}>Set your visibility to nearby recipients</Text>
          </View>
          <AvailabilityBadge available={available && canBeAvailable} />
        </View>
        {available && !canBeAvailable ? (
          <Text style={[styles.error, { color: colors.error }]}>
            Availability is on, but you will not appear in searches until a
            location is shared and your blood group is set.
          </Text>
        ) : null}
        <AppButton
          title={available ? 'Set myself unavailable' : 'Set myself available'}
          onPress={() => void toggleAvailability()}
          variant={available ? 'outline' : 'primary'}
          icon="heart"
        />
      </AppCard>

      <Text style={[styles.section, { color: colors.primaryStrong }]}>LOCATION SHARING</Text>
      <AppCard style={styles.card}>
        {location ? (
          <View style={styles.details}>
            <View style={styles.detailRow}>
              <AppIcon name="location" color={colors.primary} size={16} />
              <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Source</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {location.source === 'manual' ? 'Manually selected' : 'Device GPS'}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <AppIcon name="sparkle" color={colors.primary} size={16} />
              <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Area</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>{location.label ?? 'Area not named'}</Text>
            </View>
            <View style={styles.detailRow}>
              <AppIcon name="check" color={colors.primary} size={16} />
              <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Freshness</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>{formatLocationFreshness(location.capturedAt)}</Text>
            </View>
            <View style={styles.detailRow}>
              <AppIcon name="settings" color={colors.primary} size={16} />
              <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Captured</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>{formatTimestamp(location.capturedAt)}</Text>
            </View>
          </View>
        ) : (
          <View style={[styles.hintBox, { backgroundColor: colors.backgroundAlt }]}>
            <AppIcon name="location" color={colors.textMuted} size={18} />
            <Text style={[styles.hint, { color: colors.textMuted }]}>No location is currently shared.</Text>
          </View>
        )}
        {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
        <AppButton
          title="Share device GPS"
          onPress={() => { clearError(); void shareGps(); }}
          loading={loading}
          icon="location"
        />
        <AppButton
          title="Choose location manually"
          onPress={() => navigation.navigate('ManualLocation')}
          variant="outline"
          icon="search"
        />
        {location ? (
          <AppButton title="Stop sharing and delete location" onPress={confirmStop} variant="danger" />
        ) : null}
      </AppCard>

      <AppButton
        title="View my donor profile"
        onPress={() => navigation.navigate('DonorProfile')}
        variant="secondary"
        icon="profile"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  heading: { flex: 1 },
  title: { ...typography.h3 },
  hint: { ...typography.caption },
  section: { ...typography.eyebrow, marginTop: spacing.md, paddingHorizontal: spacing.xs },
  details: { gap: spacing.sm },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm, minHeight: 44 },
  detailLabel: { ...typography.caption, flexShrink: 1 },
  detailValue: { ...typography.caption, fontWeight: '700' as const, flex: 1, textAlign: 'right' },
  hintBox: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: radius.md, padding: spacing.lg },
  error: { ...typography.caption },
});
