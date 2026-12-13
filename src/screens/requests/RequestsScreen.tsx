import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon } from '../../components/common/AppIcon';
import { EmptyState } from '../../components/common/EmptyState';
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

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void (async () => {
        if (!userId) {
          setLoading(false);
          return;
        }
        const next = await requestService.getRequests(userId);
        if (active) {
          setRequests(next);
          setLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [userId]),
  );

  const confirmDelete = (request: BloodRequest) => {
    Alert.alert(
      'Delete this request?',
      `This permanently removes your ${request.bloodGroup} request and any donor contact linked to it. Completed donations cannot be deleted.`,
      [
        { text: 'Keep request', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              if (!userId) {
                return;
              }
              const result = await requestService.deleteRequest(request.id, userId);
              if (result.ok) {
                setRequests(current => current.filter(item => item.id !== request.id));
              } else {
                Alert.alert('Could not delete request', result.message);
              }
            })();
          },
        },
      ],
    );
  };

  const activeRequests = requests.filter(item => ['pending', 'accepted'].includes(item.status));

  return (
    <Screen>
      <AppHeader
        title="Requests"
        subtitle="Requests you issued in either mode"
        eyebrow="STAY CONNECTED"
      />

      {!loading && activeRequests.length === 0 ? (
        <EmptyState
          title="No active requests"
          message="When you create a blood request or a donor responds, it will appear here."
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
              <Text style={[styles.title, { color: colors.text }]}>Blood group {request.bloodGroup}</Text>
              <Text style={[styles.meta, { color: colors.textMuted }]}>{request.destinationArea}</Text>
              <Text style={[styles.meta, { color: colors.textMuted }]}>{formatTimestamp(request.createdAt)}</Text>
            </View>
            <RequestStatusBadge status={request.status as RequestStatus} />
          </View>
          <View style={[styles.footer, { backgroundColor: colors.backgroundAlt }]}>
            <AppIcon name="arrow" color={colors.primaryStrong} size={16} />
            <Text style={[styles.footerText, { color: colors.primaryStrong }]}>View details</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Delete request for ${request.bloodGroup}`}
              hitSlop={8}
              onPress={event => {
                event.stopPropagation();
                confirmDelete(request);
              }}
              style={({ pressed }) => [
                styles.deleteButton,
                { backgroundColor: colors.errorSoft },
                pressed && styles.pressed,
              ]}>
              <AppIcon name="trash" color={colors.error} size={15} />
              <Text style={[styles.deleteText, { color: colors.error }]}>Delete</Text>
            </Pressable>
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
  card: { marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  iconWrap: { width: 40, height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 },
  title: { ...typography.bodyStrong },
  meta: { ...typography.caption, marginTop: spacing.xxs },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginTop: spacing.md,
  },
  footerText: { ...typography.small, flex: 1 },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  deleteText: { ...typography.small },
  pressed: { opacity: 0.7 },
});
