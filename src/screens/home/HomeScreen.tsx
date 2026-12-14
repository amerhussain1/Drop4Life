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
      <View style={[styles.hero, { backgroundColor: colors.primaryDeep }]}>
        <View style={[styles.heroGlow, { backgroundColor: colors.primary }]} />
        <View style={[styles.heroRing, { borderColor: colors.onPrimary }]} />
        <View style={[styles.heroRingSmall, { borderColor: colors.onPrimary }]} />
        <View style={styles.heroHeart}>
          <AppIcon name="heart" color={colors.onPrimary} size={92} stroke={1.4} />
        </View>
        <View style={styles.heroContent}>
          <View style={styles.brandRow}>
            <AppIcon name="heart" color={colors.onPrimary} size={17} />
            <Text style={[styles.brand, { color: colors.onPrimary }]}>{APP_NAME}</Text>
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
    minHeight: 208,
    justifyContent: 'flex-end',
  },
  heroGlow: { position: 'absolute', top: -110, right: -70, width: 270, height: 270, borderRadius: 135, opacity: 0.75 },
  heroRing: {
    position: 'absolute', top: -70, right: -30, width: 190, height: 190, borderRadius: 95,
    borderWidth: 1, opacity: 0.22,
  },
  heroRingSmall: {
    position: 'absolute', bottom: -80, left: -50, width: 170, height: 170, borderRadius: 85,
    borderWidth: 1, opacity: 0.14,
  },
  heroHeart: { position: 'absolute', right: spacing.lg, bottom: spacing.lg, opacity: 0.16 },
  heroContent: { padding: spacing.xl },
  brandRow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    marginBottom: spacing.lg,
  },
  brand: { ...typography.eyebrow },
  headline: { ...typography.h1 },
  heroCopy: { ...typography.body, marginTop: spacing.md, maxWidth: '84%', opacity: 0.92 },
  modeCard: { gap: spacing.md },
  modeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { ...typography.eyebrow },
  modeValue: { ...typography.h2, marginTop: spacing.xs },
  modeIcon: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  modeHint: { ...typography.caption },
  quickRow: { flexDirection: 'row', gap: spacing.md },
  quickCard: { flex: 1, alignItems: 'center', paddingVertical: spacing.lg, paddingHorizontal: spacing.sm, minHeight: 118 },
  quickIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  quickTitle: { ...typography.bodyStrong },
  quickHint: { ...typography.small, marginTop: spacing.xxs, textAlign: 'center' },
});
