import { Alert } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppIcon } from '../../components/common/AppIcon';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import { useAppMode } from '../../hooks/useAppMode';
import { APP_NAME } from '../../types/app';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { radius, spacing, typography, useTheme } from '../../theme';
import { DonorHomeScreen } from './DonorHomeScreen';
import { RecipientHomeScreen } from './RecipientHomeScreen';

export function HomeScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { mode, isDonor, switchMode, switching } = useAppMode();

  const askSwitch = () => {
    const next = isDonor ? 'recipient' : 'donor';
    Alert.alert(
      `Switch to ${next} mode?`,
      next === 'recipient'
        ? 'You can search for donors. Your donor availability stays as you set it.'
        : 'You will be able to set your availability to be discovered by recipients.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Switch',
          onPress: () => {
            void (async () => {
              const ok = await switchMode(next);
              if (!ok) {
                Alert.alert('Could not switch mode', 'Check your connection and try again.');
              }
            })();
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <View style={[styles.hero, { backgroundColor: colors.primary }]}>
        <View style={[styles.heroGlow, { backgroundColor: colors.primaryStrong }]} />
        <View style={styles.heroContent}>
          <View style={[styles.brandRow, { backgroundColor: colors.onPrimary }]}>
            <AppIcon name="heart" color={colors.primary} size={18} />
            <Text style={[styles.brand, { color: colors.primary }]}>{APP_NAME}</Text>
          </View>
          <Text style={[styles.headline, { color: colors.onPrimary }]}>
            Every drop{'\n'}makes a difference.
          </Text>
          <Text style={[styles.heroCopy, { color: colors.onPrimary }]}>
            Connect with people who can help, when it matters most.
          </Text>
        </View>
      </View>

      <AppCard style={styles.modeCard}>
        <View style={styles.modeHeader}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primaryStrong }]}>CURRENT MODE</Text>
            <Text style={[styles.modeValue, { color: colors.text }]}>{isDonor ? 'Donor' : 'Recipient'}</Text>
          </View>
          <View style={[styles.modeIcon, { backgroundColor: isDonor ? colors.primarySoft : colors.accentSoft }]}>
            <AppIcon name={isDonor ? 'heart' : 'search'} color={isDonor ? colors.primaryStrong : colors.warning} size={22} />
          </View>
        </View>
        <Text style={[styles.modeHint, { color: colors.textMuted }]}>
          {isDonor
            ? 'You are visible to recipients when availability is on.'
            : 'Search for available donors near you.'}
        </Text>
        <AppButton
          title={switching ? 'Switching…' : `Switch to ${isDonor ? 'recipient' : 'donor'} mode`}
          onPress={askSwitch}
          variant="outline"
          icon="arrow"
          disabled={switching}
        />
      </AppCard>

      <View style={styles.quickRow}>
        <AppCard
          style={styles.quickCard}
          onPress={() => navigation.navigate('MainTabs', { screen: 'Search' })}
          accessibilityLabel="Open search">
          <View style={[styles.quickIcon, { backgroundColor: colors.primarySoft }]}>
            <AppIcon name="search" color={colors.primaryStrong} size={20} />
          </View>
          <Text style={[styles.quickTitle, { color: colors.text }]}>{isDonor ? 'Availability' : 'Search'}</Text>
          <Text style={[styles.quickHint, { color: colors.textMuted }]}>{isDonor ? 'Your visibility' : 'Find donors'}</Text>
        </AppCard>
        <AppCard
          style={styles.quickCard}
          onPress={() => navigation.navigate('MainTabs', { screen: 'Requests' })}
          accessibilityLabel="Open requests">
          <View style={[styles.quickIcon, { backgroundColor: colors.accentSoft }]}>
            <AppIcon name="requests" color={colors.warning} size={20} />
          </View>
          <Text style={[styles.quickTitle, { color: colors.text }]}>Requests</Text>
          <Text style={[styles.quickHint, { color: colors.textMuted }]}>Track status</Text>
        </AppCard>
        <AppCard
          style={styles.quickCard}
          onPress={() => navigation.navigate('MainTabs', { screen: 'Profile' })}
          accessibilityLabel="Open profile">
          <View style={[styles.quickIcon, { backgroundColor: colors.successSoft }]}>
            <AppIcon name="profile" color={colors.success} size={20} />
          </View>
          <Text style={[styles.quickTitle, { color: colors.text }]}>Profile</Text>
          <Text style={[styles.quickHint, { color: colors.textMuted }]}>Your details</Text>
        </AppCard>
      </View>

      {mode === 'donor' ? <DonorHomeScreen /> : <RecipientHomeScreen />}

      <SafetyNotice compact />
      <AppButton
        title="Help and safety"
        onPress={() => navigation.navigate('Safety')}
        variant="ghost"
        icon="shield"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    minHeight: 184,
    marginBottom: spacing.xl,
    justifyContent: 'flex-end',
  },
  heroGlow: { position: 'absolute', top: -80, right: -60, width: 240, height: 240, borderRadius: 120, opacity: 0.55 },
  heroContent: { padding: spacing.xl },
  brandRow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    marginBottom: spacing.md,
  },
  brand: { ...typography.eyebrow },
  headline: { ...typography.h1 },
  heroCopy: { ...typography.caption, marginTop: spacing.sm, maxWidth: '82%', opacity: 0.9 },
  modeCard: { marginBottom: spacing.lg },
  modeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { ...typography.eyebrow },
  modeValue: { ...typography.h2, marginTop: spacing.xs },
  modeIcon: { width: 46, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  modeHint: { ...typography.caption, marginVertical: spacing.md },
  quickRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  quickCard: { flex: 1, alignItems: 'center', paddingVertical: spacing.md, paddingHorizontal: spacing.xs },
  quickIcon: { width: 38, height: 38, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  quickTitle: { ...typography.bodyStrong },
  quickHint: { ...typography.small, marginTop: spacing.xxs, textAlign: 'center' },
});
