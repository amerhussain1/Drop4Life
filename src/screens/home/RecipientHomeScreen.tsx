import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppIcon } from '../../components/common/AppIcon';
import { useAuth } from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import { formatLocationFreshness } from '../../utils/dateTime';
import { env } from '../../utils/config';
import { RADIUS_SEQUENCE_KM } from '../../utils/radius';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { radius, spacing, typography, useTheme } from '../../theme';

export function RecipientHomeScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { profile } = useAuth();
  const { location } = useLocation();

  const details = [
    { icon: 'heart' as const, label: 'Blood group', value: profile?.bloodGroup ?? 'Not set' },
    {
      icon: 'location' as const,
      label: 'Your location',
      value: location
        ? `${location.source === 'gps' ? 'Device GPS' : 'Manual'} · ${formatLocationFreshness(location.capturedAt)}`
        : 'Not shared yet',
    },
    { icon: 'shield' as const, label: 'Default city', value: `${env.defaultCity}, ${env.defaultCountry}` },
  ];

  return (
    <AppCard style={styles.card}>
      <View style={styles.heading}>
        <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
          <AppIcon name="search" color={colors.primaryStrong} size={20} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Find nearby donors</Text>
      </View>
      <Text style={[styles.body, { color: colors.textMuted }]}>
        Search starts at {RADIUS_SEQUENCE_KM[0]} km and can expand up to{' '}
        {RADIUS_SEQUENCE_KM[RADIUS_SEQUENCE_KM.length - 1]} km, within the configured city boundary.
      </Text>
      <View style={styles.details}>
        {details.map(item => (
          <View key={item.label} style={styles.detailRow}>
            <AppIcon name={item.icon} color={colors.textMuted} size={16} />
            <Text style={[styles.detailLabel, { color: colors.textMuted }]}>{item.label}</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>{item.value}</Text>
          </View>
        ))}
      </View>
      <AppButton
        title="Find donors"
        onPress={() => navigation.navigate('MainTabs', { screen: 'Search' })}
        icon="search"
      />
      <AppButton
        title="Create a blood request"
        onPress={() => navigation.navigate('CreateRequest')}
        variant="outline"
        icon="plus"
      />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  iconWrap: { width: 40, height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  title: { ...typography.bodyStrong },
  body: { ...typography.caption, marginBottom: spacing.md },
  details: { gap: spacing.sm, marginBottom: spacing.lg },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  detailLabel: { ...typography.caption, minWidth: 100 },
  detailValue: { ...typography.caption, flex: 1, textAlign: 'right' },
});
