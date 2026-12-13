import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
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

export function RequestHistoryScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { user } = useAuth();
  const userId = user?.id;
  const [requests, setRequests] = useState<BloodRequest[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void (async () => {
        if (!userId) {
          return;
        }
        const all = await requestService.getRequests(userId);
        if (active) {
          setRequests(all.filter(item => !['pending', 'accepted'].includes(item.status)));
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
      `This permanently removes your ${request.bloodGroup} request from your history. Completed donations cannot be deleted.`,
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

  return (
    <Screen>
      <AppHeader
        title="Request history"
        subtitle="Completed, declined and cancelled requests"
        eyebrow="PAST ACTIVITY"
        showBack
      />
      {requests.length === 0 ? (
        <EmptyState title="No history yet" message="Finished requests will be listed here." icon="requests" />
      ) : null}
      {requests.map(request => (
        <AppCard
          key={request.id}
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
          <View style={[styles.footer, { backgroundColor: colors.backgroundAlt }]}>
            <AppIcon name="arrow" color={colors.primaryStrong} size={15} />
            <Text style={[styles.footerText, { color: colors.primaryStrong }]}>View details</Text>
            {request.status !== 'completed' ? (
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
                <AppIcon name="trash" color={colors.error} size={14} />
                <Text style={[styles.deleteText, { color: colors.error }]}>Delete</Text>
              </Pressable>
            ) : null}
          </View>
        </AppCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  iconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 },
  title: { ...typography.bodyStrong },
  meta: { ...typography.caption, marginTop: spacing.xxs },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: 10,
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
