import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon, type IconName } from '../../components/common/AppIcon';
import { AvailabilityBadge } from '../../components/donor/AvailabilityBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { requestService } from '../../services/requests/requestService';
import { formatLocationFreshness } from '../../utils/dateTime';
import type { AppNavigation, RootStackParamList } from '../../app/navigation/navigationTypes';
import { radius, spacing, typography, useTheme } from '../../theme';

export function DonorDetailsScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const route = useRoute<RouteProp<RootStackParamList, 'DonorDetails'>>();
  const { user } = useAuth();
  const donor = route.params?.donor;
  const neededBloodGroup = route.params?.neededBloodGroup;
  const [sending, setSending] = useState(false);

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
              if (sending) return;
              setSending(true);
              try {
              const request = await requestService.createRequest(
                {
                  // The request is for the group the recipient needs, which
                  // may differ from a compatible donor's own group.
                  bloodGroup: neededBloodGroup ?? donor.bloodGroup,
                  urgency: 'routine',
                  destinationArea: donor.city ?? 'Agreed meeting area',
                },
                user.id,
              );
              if (!request) {
                Alert.alert('Could not create request', 'Please try again.');
                return;
              }
              const contact = await requestService.sendContactRequest(
                request.id,
                user.id,
                donor.userId,
                false,
              );
              if (!contact) {
                Alert.alert(
                  'Request created, contact not sent',
                  'Open Requests to see it, or try sending again. The donor has not been notified yet.',
                );
                navigation.replace('RequestDetails', { requestId: request.id });
                return;
              }
              navigation.replace('RequestDetails', { requestId: request.id });
              } finally {
                setSending(false);
              }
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
        <View style={[styles.detailsPanel, { backgroundColor: colors.backgroundAlt, borderColor: colors.border }]}>
          {details.map((item, index) => (
            <View
              key={item.label}
              style={[
                styles.detail,
                index < details.length - 1 && [styles.divider, { borderBottomColor: colors.border }],
              ]}>
              <View style={[styles.detailIcon, { backgroundColor: colors.surfaceGlass }]}>
                <AppIcon name={item.icon} color={colors.primaryStrong} size={16} />
              </View>
              <Text style={[styles.detailLabel, { color: colors.textMuted }]}>{item.label}</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>{item.value}</Text>
            </View>
          ))}
        </View>
      </AppCard>
      <SafetyNotice compact />
      <AppButton title="Request contact" onPress={sendRequest} loading={sending} disabled={!donor.isAvailable} icon="heart" />
      <AppButton title="Not available — remove for today" onPress={markUnavailable} variant="outline" icon="shield" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  divider: { borderBottomWidth: 1 },
  card: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  name: { ...typography.h3, flex: 1 },
  detailsPanel: { borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
  detail: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  detailIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  detailLabel: { ...typography.caption, flexShrink: 1 },
  detailValue: { ...typography.caption, fontWeight: '700' as const, flex: 1, textAlign: 'right' },
});
