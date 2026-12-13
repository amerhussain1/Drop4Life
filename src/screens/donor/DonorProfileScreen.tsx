import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon, type IconName } from '../../components/common/AppIcon';
import { RatingSummary } from '../../components/donor/RatingSummary';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { reviewService, type ReviewSummary } from '../../services/reviews/reviewService';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

export function DonorProfileScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { profile } = useAuth();
  const [summary, setSummary] = useState<ReviewSummary | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void (async () => {
        if (!profile?.id) {
          setSummary({ count: 0, average: null });
          return;
        }
        const result = await reviewService.getSummary(profile.id);
        if (active) {
          setSummary(result);
        }
      })();
      return () => {
        active = false;
      };
    }, [profile?.id]),
  );

  const details: Array<{ label: string; value: string; icon: IconName }> = [
    { label: 'Display name', value: profile?.displayName ?? 'Not set', icon: 'profile' },
    { label: 'Username', value: `@${profile?.username ?? 'unknown'}`, icon: 'sparkle' },
    { label: 'Blood group', value: profile?.bloodGroup ?? 'Not set', icon: 'heart' },
    { label: 'Phone number (private)', value: profile?.phoneNumber ?? 'Not set', icon: 'bell' },
  ];

  return (
    <Screen>
      <AppHeader
        title="My donor profile"
        subtitle="Only safe summary information is shown to recipients"
        eyebrow="PRIVATE VIEW"
        showBack
      />
      <AppCard>
        {details.map(item => (
          <View key={item.label} style={styles.row}>
            <AppIcon name={item.icon} color={colors.textMuted} size={17} />
            <Text style={[styles.label, { color: colors.textMuted }]}>{item.label}</Text>
            <Text style={[styles.value, { color: colors.text }]}>{item.value}</Text>
          </View>
        ))}
      </AppCard>
      <AppCard style={styles.ratingCard}>
        <View style={styles.sectionHeading}>
          <View style={[styles.sectionIcon, { backgroundColor: colors.warningSoft }]}>
            <AppIcon name="sparkle" color={colors.warning} size={18} />
          </View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Recipient feedback</Text>
        </View>
        {summary ? (
          <RatingSummary average={summary.average} count={summary.count} />
        ) : (
          <Text style={[styles.hint, { color: colors.textMuted }]}>Loading your rating…</Text>
        )}
        <Text style={[styles.hint, { color: colors.textMuted }]}>
          {summary && summary.count > 0
            ? 'Only recipients of completed donations can rate you. Declining a request is never counted.'
            : 'No ratings yet. Recipients can rate you after a completed donation.'}
        </Text>
      </AppCard>
      <SafetyNotice compact />
      <AppButton
        title="Edit profile"
        onPress={() => navigation.navigate('EditProfile')}
        variant="outline"
        icon="edit"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  label: { ...typography.caption, minWidth: 130 },
  value: { ...typography.bodyStrong, flex: 1, textAlign: 'right' },
  ratingCard: { marginTop: spacing.lg },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  sectionIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { ...typography.bodyStrong },
  hint: { ...typography.caption, marginTop: spacing.md },
});
