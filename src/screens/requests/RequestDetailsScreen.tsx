import { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon, type IconName } from '../../components/common/AppIcon';
import { ErrorView } from '../../components/common/ErrorView';
import { LoadingView } from '../../components/common/LoadingView';
import { RequestStatusBadge } from '../../components/request/RequestStatusBadge';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { requestService } from '../../services/requests/requestService';
import { formatTimestamp } from '../../utils/dateTime';
import { openDialer } from '../../utils/phone';
import { canRevealPhone } from '../../utils/requestFlow';
import type { BloodRequest, ContactRequest } from '../../types/request';
import type { RequestStatus } from '../../types/app';
import type { AppNavigation, RootStackParamList } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

export function RequestDetailsScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const route = useRoute<RouteProp<RootStackParamList, 'RequestDetails'>>();
  const { user, profile } = useAuth();
  const userId = user?.id;
  const requestId = route.params?.requestId;
  const [request, setRequest] = useState<BloodRequest | null>(null);
  const [contact, setContact] = useState<ContactRequest | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId || !requestId) {
      setLoading(false);
      return;
    }
    try {
      setLoadError(null);
    const requests = await requestService.getRequests(userId);
    const found = requests.find(item => item.id === requestId) ?? null;
    setRequest(found);
    const contacts = await requestService.getContactRequests(userId);
    const linked = contacts.find(item => item.requestId === requestId) ?? null;
    setContact(linked);
    if (linked && found && found.recipientId === userId && canRevealPhone(linked)) {
      setPhone(await requestService.getDonorPhone(linked.id, userId));
    } else {
      setPhone(null);
    }
    } catch {
      setLoadError('This request could not be loaded. Check your connection.');
    } finally {
      setLoading(false);
    }
  }, [userId, requestId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const respond = async (
    response: 'accepted' | 'declined',
    sharePhone = false,
  ) => {
    if (!contact || !user) {
      return;
    }
    if (busy) return;
    setBusy(true);
    const ok = await requestService.respondToRequest(
      contact.id,
      user.id,
      response,
      sharePhone,
    ).finally(() => setBusy(false));
    Alert.alert(
      ok ? 'Response sent' : 'Could not respond',
      ok ? 'The request status has been updated.' : 'Please try again.',
    );
    await load();
  };

  const markCompleted = () => {
    Alert.alert('Mark as completed?', 'This means you reported that the donation was completed. The app does not verify donations.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Mark completed',
        onPress: () => {
          void (async () => {
            if (!request || !user) {
              return;
            }
            const ok = await requestService.markCompleted(request.id, user.id);
            if (ok && contact?.donorId) {
              navigation.navigate('DonationReview', {
                requestId: request.id,
                donorId: contact.donorId,
              });
            } else if (ok) {
              await load();
            } else {
              Alert.alert(
                'Could not mark completed',
                'The request must be accepted first. If the donor just accepted, reopen this screen and try again.',
              );
              await load();
            }
          })();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <Screen>
        <AppHeader title="Request details" showBack />
        <LoadingView message="Loading request…" />
      </Screen>
    );
  }
  if (!request) {
    return (
      <Screen>
        <AppHeader title="Request details" showBack />
        <ErrorView
          message={loadError ?? 'This request could not be found.'}
          onRetry={() => {
            setLoading(true);
            void load();
          }}
        />
      </Screen>
    );
  }

  const isDonorForRequest = profile?.id === contact?.donorId;
  const isRecipient = profile?.id === request.recipientId;

  const requestDetails: Array<{ icon: IconName; label: string; value: string }> = [
    { icon: 'location', label: 'Destination', value: request.destinationArea },
    { icon: 'sparkle', label: 'Created', value: formatTimestamp(request.createdAt) },
  ];
  if (request.note) {
    requestDetails.push({ icon: 'edit', label: 'Note', value: request.note });
  }

  return (
    <Screen>
      <AppHeader
        title="Request details"
        subtitle="Contact is only revealed after acceptance"
        eyebrow="REQUEST"
        showBack
      />
      <AppCard style={styles.card}>
        <View style={styles.header}>
          <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
            <AppIcon name="heart" color={colors.primaryStrong} size={20} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Blood group {request.bloodGroup}</Text>
          <RequestStatusBadge status={request.status as RequestStatus} />
        </View>
        {requestDetails.map(item => (
          <View key={item.label} style={styles.row}>
            <AppIcon name={item.icon} color={colors.textMuted} size={15} />
            <Text style={[styles.label, { color: colors.textMuted }]}>{item.label}</Text>
            <Text style={[styles.value, { color: colors.text }]}>{item.value}</Text>
          </View>
        ))}
      </AppCard>

      <AppCard style={styles.card}>
        <View style={styles.header}>
          <View style={[styles.iconWrap, { backgroundColor: colors.accentSoft }]}>
            <AppIcon name="profile" color={colors.warning} size={20} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Donor contact</Text>
        </View>
        {contact ? (
          <>
            <View style={styles.row}>
              <Text style={[styles.label, { color: colors.textMuted }]}>Status</Text>
              <Text style={[styles.value, { color: colors.text }]}>{contact.status}</Text>
            </View>
            <View style={styles.row}>
              <Text style={[styles.label, { color: colors.textMuted }]}>Phone sharing consent</Text>
              <Text style={[styles.value, { color: colors.text }]}>{contact.phoneShared ? 'yes' : 'no'}</Text>
            </View>
            {phone ? (
              <AppButton
                title={`Call ${phone}`}
                onPress={() => {
                  void (async () => {
                    const opened = await openDialer(phone);
                    if (!opened) {
                      Alert.alert('Could not open dialer', `Please dial ${phone} manually.`);
                    }
                  })();
                }}
                icon="bell"
              />
            ) : (
              <View style={[styles.hint, { backgroundColor: colors.backgroundAlt }]}>
                <AppIcon name="shield" color={colors.textMuted} size={16} />
                <Text style={[styles.hintText, { color: colors.textMuted }]}>
                  Phone number is hidden until the donor accepts and consents.
                </Text>
              </View>
            )}
            {isDonorForRequest && contact.status === 'pending' ? (
              <View style={styles.actions}>
                <AppButton
                  title="Accept and share my phone"
                  loading={busy}
                  disabled={busy}
                  onPress={() => void respond('accepted', true)}
                  icon="check"
                />
                <AppButton
                  title="Accept without sharing phone"
                  disabled={busy}
                  onPress={() => void respond('accepted', false)}
                  variant="secondary"
                  icon="shield"
                />
                <AppButton title="Decline request" onPress={() => void respond('declined')} variant="outline" icon="shield" disabled={busy} />
              </View>
            ) : null}
            {isDonorForRequest && contact.status === 'accepted' && contact.phoneShared ? (
              <AppButton
                title="Stop sharing my phone"
                disabled={busy}
                onPress={() => {
                  void (async () => {
                    if (!user) return;
                    setBusy(true);
                    const ok = await requestService
                      .revokePhoneSharing(contact.id, user.id)
                      .finally(() => setBusy(false));
                    Alert.alert(
                      ok ? 'Phone sharing stopped' : 'Could not stop sharing',
                      ok
                        ? 'The recipient can no longer see your phone number for this request.'
                        : 'Please try again.',
                    );
                    await load();
                  })();
                }}
                variant="outline"
                icon="shield"
              />
            ) : null}
            {isRecipient && contact.status === 'pending' ? (
              <AppButton
                title="Cancel request"
                disabled={busy}
                onPress={() => {
                  Alert.alert('Cancel this request?', 'The donor will no longer be able to accept it.', [
                    { text: 'Keep request', style: 'cancel' },
                    {
                      text: 'Cancel request',
                      style: 'destructive',
                      onPress: () => {
                        void (async () => {
                          if (contact && user) {
                            setBusy(true);
                            const ok = await requestService
                              .cancelContactRequest(contact.id, user.id)
                              .finally(() => setBusy(false));
                            if (!ok) {
                              Alert.alert('Could not cancel', 'It may already have been answered. Reopen this screen to refresh.');
                            }
                            await load();
                          }
                        })();
                      },
                    },
                  ]);
                }}
                variant="danger"
              />
            ) : null}
          </>
        ) : (
          <Text style={[styles.empty, { color: colors.textMuted }]}>
            No donor has been selected for this request yet.
          </Text>
        )}
      </AppCard>

      {isRecipient && (request.status === 'accepted' || contact?.status === 'accepted') && request.status !== 'completed' ? (
        <AppButton title="Report donation completed" onPress={markCompleted} variant="secondary" icon="check" />
      ) : null}
      {isRecipient && request.status === 'completed' && contact ? (
        <AppButton
          title="Give feedback"
          onPress={() => navigation.navigate('DonationReview', { requestId: request.id, donorId: contact.donorId })}
          variant="outline"
          icon="sparkle"
        />
      ) : null}
      <SafetyNotice compact />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  iconWrap: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  title: { ...typography.h3, flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  label: { ...typography.caption, minWidth: 130 },
  value: { ...typography.caption, flex: 1, textAlign: 'right' },
  hint: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, borderRadius: 10, padding: spacing.md, marginVertical: spacing.sm },
  hintText: { ...typography.caption, flex: 1 },
  empty: { ...typography.caption },
  actions: { marginTop: spacing.md },
});
