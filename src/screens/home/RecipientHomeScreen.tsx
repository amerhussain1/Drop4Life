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
      <View style={[styles.details, { backgroundColor: colors.backgroundAlt, borderColor: colors.border }]}>
        {details.map((item, index) => (
          <View
            key={item.label}
            style={[
              styles.detailRow,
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
  divider: { borderBottomWidth: 1 },
  card: { gap: spacing.md },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  title: { ...typography.h3, flex: 1 },
  body: { ...typography.caption },
  details: { borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  detailIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  detailLabel: { ...typography.caption, flexShrink: 1 },
  detailValue: { ...typography.caption, fontWeight: '700' as const, flex: 1, textAlign: 'right' },
});
