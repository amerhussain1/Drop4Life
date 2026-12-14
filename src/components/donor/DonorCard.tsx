import { StyleSheet, Text, View } from 'react-native';
import { AppCard } from '../common/AppCard';
import { AppIcon, type IconName } from '../common/AppIcon';
import { spacing, typography, useTheme } from '../../theme';
import { formatLocationFreshness } from '../../utils/dateTime';
import type { DonorSearchResult } from '../../types/donor';
import { AvailabilityBadge } from './AvailabilityBadge';

interface Props {
  donor: DonorSearchResult;
  onView: () => void;
}

export function DonorCard({ donor, onView }: Props) {
  const { colors } = useTheme();

  const details: Array<{ icon: IconName; text: string }> = [
    { icon: 'heart', text: `Blood group: ${donor.bloodGroup}` },
    { icon: 'location', text: `Approx. ${donor.approximateDistanceKm.toFixed(1)} km away` },
    { icon: 'shield', text: `Area: ${donor.broadArea ?? donor.city ?? 'Broad area not provided'}` },
    { icon: 'sparkle', text: formatLocationFreshness(donor.lastLocationAt) },
  ];
  if (donor.ratingCount > 0 && donor.ratingAverage !== null) {
    details.push({
      icon: 'check',
      text: `Recipient feedback: ${donor.ratingAverage.toFixed(1)} / 5 (${donor.ratingCount})`,
    });
  }

  return (
    <AppCard style={styles.card} onPress={onView} accessibilityLabel={`View donor ${donor.displayName}`}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
          <AppIcon name="profile" color={colors.primaryStrong} size={20} />
        </View>
        <View style={styles.heading}>
          <Text style={[styles.name, { color: colors.text }]}>{donor.displayName}</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>Safe donor preview</Text>
        </View>
        <AvailabilityBadge available={donor.isAvailable} />
      </View>
      <View style={styles.details}>
        {details.map(item => (
          <View key={item.text} style={styles.detail}>
            <AppIcon name={item.icon} color={colors.textMuted} size={15} />
            <Text style={[styles.detailText, { color: colors.textMuted }]}>{item.text}</Text>
          </View>
        ))}
      </View>
      <View style={[styles.action, { backgroundColor: colors.primarySoft }]}>
        <Text style={[styles.actionText, { color: colors.primaryStrong }]}>View profile</Text>
        <AppIcon name="arrow" color={colors.primaryStrong} size={16} />
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  heading: { flex: 1 },
  name: { ...typography.h3 },
  subtitle: { ...typography.small },
  details: { gap: spacing.xs, marginBottom: spacing.md },
  detail: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  detailText: { ...typography.caption, flex: 1 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  actionText: { ...typography.bodyStrong },
});
