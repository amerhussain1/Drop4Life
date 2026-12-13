import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon, type IconName } from '../../components/common/AppIcon';
import { AvailabilityBadge } from '../../components/donor/AvailabilityBadge';
import { RatingSummary } from '../../components/donor/RatingSummary';
import { EmptyState } from '../../components/common/EmptyState';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { requestService } from '../../services/requests/requestService';
import { formatLocationFreshness } from '../../utils/dateTime';
import type { AppNavigation, RootStackParamList } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

export function DonorDetailsScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const route = useRoute<RouteProp<RootStackParamList, 'DonorDetails'>>();
  const { user } = useAuth();
  const donor = route.params?.donor;

  if (!donor) {
    return (
      <Screen>
        <AppHeader title="Donor details" showBack />
        <EmptyState title="Donor details" message="Donor information is not available." icon="profile" />
      </Screen>
    );
  }

  const sendRequest = () => {
    Alert.alert(
      'Request contact?',
      'The donor will decide whether to accept. Your phone number is not shared unless the donor accepts and consents.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send request',
          onPress: () => {
            void (async () => {
              if (!user) {
                return;
              }
              const request = await requestService.createRequest(
                {
                  bloodGroup: donor.bloodGroup,
                  urgency: 'routine',
                  destinationArea: donor.city ?? 'Agreed meeting area',
                },
                user.id,
              );
              if (!request) {
                Alert.alert('Could not create request', 'Please try again.');
                return;
              }
              await requestService.sendContactRequest(request.id, user.id, donor.userId, false);
              navigation.navigate('RequestDetails', { requestId: request.id });
            })();
          },
        },
      ],
    );
  };

  const markUnavailable = () => {
    Alert.alert(
      "Remove from today's results?",
      'This donor will not appear in your results for the rest of your local day. Declining a request is not a rating.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove for today',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              if (user) {
                await requestService.markDonorUnavailable(user.id, donor.userId, 'unavailable');
              }
              navigation.goBack();
            })();
          },
        },
      ],
    );
  };

  const details: Array<{ label: string; value: string; icon: IconName }> = [
    { label: 'Blood group', value: donor.bloodGroup, icon: 'heart' },
    { label: 'Approx. distance', value: `${donor.approximateDistanceKm.toFixed(1)} km`, icon: 'location' },
    { label: 'Broad area', value: donor.broadArea ?? donor.city ?? 'Not provided', icon: 'shield' },
    { label: 'Location', value: formatLocationFreshness(donor.lastLocationAt), icon: 'sparkle' },
  ];

  return (
    <Screen>
      <AppHeader title="Donor preview" subtitle="Limited information for your safety" eyebrow="SAFE PREVIEW" showBack />
      <AppCard style={styles.card}>
        <View style={styles.row}>
          <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
            <AppIcon name="profile" color={colors.primaryStrong} size={22} />
          </View>
          <Text style={[styles.name, { color: colors.text }]}>{donor.displayName}</Text>
          <AvailabilityBadge available={donor.isAvailable} />
        </View>
        {details.map(item => (
          <View key={item.label} style={styles.detail}>
            <AppIcon name={item.icon} color={colors.textMuted} size={16} />
            <Text style={[styles.detailLabel, { color: colors.textMuted }]}>{item.label}</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>{item.value}</Text>
          </View>
        ))}
      </AppCard>
      <AppCard style={styles.card}>
        <View style={styles.sectionHeading}>
          <View style={[styles.sectionIcon, { backgroundColor: colors.warningSoft }]}>
            <AppIcon name="sparkle" color={colors.warning} size={18} />
          </View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Recipient feedback</Text>
        </View>
        <RatingSummary average={donor.ratingAverage} count={donor.ratingCount} />
        <Text style={[styles.ratingHint, { color: colors.textMuted }]}>
          {donor.ratingCount === 0
            ? 'No ratings yet. Recipients can rate a donor only after a completed donation.'
            : 'Average of ratings left by recipients after completed donations.'}
        </Text>
      </AppCard>
      <SafetyNotice compact />
      <AppButton title="Request contact" onPress={sendRequest} disabled={!donor.isAvailable} icon="heart" />
      <AppButton title="Not available — remove for today" onPress={markUnavailable} variant="outline" icon="shield" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  name: { ...typography.h3, flex: 1 },
  detail: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  detailLabel: { ...typography.caption, minWidth: 110 },
  detailValue: { ...typography.caption, flex: 1, textAlign: 'right' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  sectionIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { ...typography.bodyStrong },
  ratingHint: { ...typography.caption, marginTop: spacing.md },
});
