import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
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

export function RequestsScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { user } = useAuth();
  const userId = user?.id;
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Tabs stay mounted, so reload on every focus or incoming/status changes
  // would never appear.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        if (userId) {
          const list = await requestService.getRequests(userId);
          if (active) setRequests(list);
        }
        if (active) setLoading(false);
      })();
      return () => {
        active = false;
      };
    }, [userId]),
  );

  const activeRequests = requests.filter(item => ['pending', 'accepted'].includes(item.status));

  return (
    <Screen>
      <AppHeader
        title="Requests"
        subtitle="Active blood requests and contact status"
        eyebrow="STAY CONNECTED"
      />

      {loading ? <LoadingView message="Loading requests…" /> : null}
      {!loading && activeRequests.length === 0 ? (
        <EmptyState
          title="No active requests"
          message="When you create a blood request, or a recipient requests you as a donor, it will appear here."
          icon="requests"
        />
      ) : null}

      {activeRequests.map(request => (
        <AppCard
          key={request.id}
          style={styles.card}
          onPress={() => navigation.navigate('RequestDetails', { requestId: request.id })}
          accessibilityLabel={`Open request for ${request.bloodGroup}`}>
          <View style={styles.row}>
            <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
              <AppIcon name="heart" color={colors.primaryStrong} size={20} />
            </View>
            <View style={styles.copy}>
              <Text style={[styles.title, { color: colors.text }]}>
                Blood group {request.bloodGroup}
                {request.recipientId === userId ? ' · Your request' : ' · Incoming request'}
              </Text>
              <Text style={[styles.meta, { color: colors.textMuted }]}>{request.destinationArea}</Text>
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

      <AppButton title="Request history" onPress={() => navigation.navigate('RequestHistory')} variant="outline" icon="requests" />
      <AppButton
        title="Create blood request"
        onPress={() => navigation.navigate('CreateRequest')}
        icon="plus"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  iconWrap: { width: 50, height: 50, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 },
  title: { ...typography.bodyStrong, flexShrink: 1 },
  meta: { ...typography.caption, marginTop: spacing.xxs },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: radius.md, paddingHorizontal: spacing.lg, minHeight: 46 },
  footerText: { ...typography.bodyStrong },
});
