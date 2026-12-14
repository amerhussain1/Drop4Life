import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon } from '../../components/common/AppIcon';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingView } from '../../components/common/LoadingView';
import { RequestStatusBadge } from '../../components/request/RequestStatusBadge';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { requestService } from '../../services/requests/requestService';
import { formatTimestamp } from '../../utils/dateTime';
import type { BloodRequest } from '../../types/request';
import type { RequestStatus } from '../../types/app';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { radius, spacing, typography, useTheme } from '../../theme';

export function RequestHistoryScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { user } = useAuth();
  const userId = user?.id;
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          if (userId) {
            const all = await requestService.getRequests(userId);
            if (active) {
              setRequests(all.filter(item => !['pending', 'accepted'].includes(item.status)));
            }
          }
        } finally {
          if (active) setLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [userId]),
  );

  return (
    <Screen>
      <AppHeader
        title="Request history"
        subtitle="Completed, declined and cancelled requests"
        eyebrow="PAST ACTIVITY"
        showBack
      />
      {loading ? <LoadingView message="Loading history…" /> : null}
      {!loading && requests.length === 0 ? (
        <EmptyState title="No history yet" message="Finished requests will be listed here." icon="requests" />
      ) : null}
      {requests.map(request => (
        <AppCard
          key={request.id}
          style={styles.card}
          onPress={() => navigation.navigate('RequestDetails', { requestId: request.id })}
          accessibilityLabel={`Open request from ${formatTimestamp(request.createdAt)}`}>
          <View style={styles.row}>
            <View style={[styles.iconWrap, { backgroundColor: colors.backgroundAlt }]}>
              <AppIcon name="heart" color={colors.textMuted} size={19} />
            </View>
            <View style={styles.copy}>
              <Text style={[styles.title, { color: colors.text }]}>Blood group {request.bloodGroup}</Text>
              <Text style={[styles.meta, { color: colors.textMuted }]}>{formatTimestamp(request.createdAt)}</Text>
            </View>
            <RequestStatusBadge status={request.status as RequestStatus} />
          </View>
          <View style={[styles.footer, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.footerText, { color: colors.primaryStrong }]}>View details</Text>
            <AppIcon name="arrow" color={colors.primaryStrong} size={17} />
          </View>
        </AppCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: { width: 50, height: 50, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 },
  title: { ...typography.bodyStrong },
  meta: { ...typography.caption, marginTop: spacing.xxs },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: radius.md, paddingHorizontal: spacing.lg, minHeight: 46 },
  footerText: { ...typography.bodyStrong },
});
