import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppIcon } from '../../components/common/AppIcon';
import { AvailabilityBadge } from '../../components/donor/AvailabilityBadge';
import { useAuth } from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import { formatLocationFreshness } from '../../utils/dateTime';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { radius, spacing, typography, useTheme } from '../../theme';

export function DonorHomeScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { profile, updateProfile } = useAuth();
  const { location } = useLocation();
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

  return (
    <AppCard style={styles.card}>
      <View style={styles.row}>
        <View style={[styles.iconWrap, { backgroundColor: available ? colors.successSoft : colors.backgroundAlt }]}>
          <AppIcon name="heart" color={available ? colors.success : colors.textMuted} size={20} />
        </View>
        <View style={styles.heading}>
          <Text style={[styles.title, { color: colors.text }]}>Donor availability</Text>
          <Text style={[styles.hint, { color: colors.textMuted }]}>Control your visibility to recipients</Text>
        </View>
        <AvailabilityBadge available={available} />
      </View>
      <Text style={[styles.body, { color: colors.textMuted }]}>
        {available
          ? 'You may appear in nearby recipient searches. Hospital staff still confirm eligibility.'
          : 'You are not shown in donor searches. Turn availability on when you are ready.'}
      </Text>
      <AppButton
        title={available ? 'Stop being available' : 'I am available to donate'}
        onPress={() => void toggleAvailability()}
        variant={available ? 'outline' : 'primary'}
        icon="heart"
      />
      <View style={[styles.locationRow, { backgroundColor: colors.backgroundAlt }]}>
        <AppIcon name="location" color={colors.textMuted} size={16} />
        <Text style={[styles.location, { color: colors.textMuted }]}>
          {location
            ? `${location.source === 'gps' ? 'Device GPS' : 'Manual location'} · ${formatLocationFreshness(location.capturedAt)}`
            : 'No location shared yet. Add one in Availability.'}
        </Text>
      </View>
      <AppButton
        title="Open availability settings"
        onPress={() => navigation.navigate('MainTabs', { screen: 'Search' })}
        variant="ghost"
        icon="arrow"
      />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  iconWrap: { width: 40, height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  heading: { flex: 1 },
  title: { ...typography.bodyStrong },
  hint: { ...typography.small },
  body: { ...typography.caption, marginBottom: spacing.md },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.sm, padding: spacing.sm, marginBottom: spacing.md },
  location: { ...typography.caption, flex: 1 },
});
