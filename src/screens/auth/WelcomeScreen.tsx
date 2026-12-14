import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AuthDivider, GoogleSignInButton } from '../../components/auth/GoogleSignInButton';
import { AppButton } from '../../components/common/AppButton';
import { AppIcon } from '../../components/common/AppIcon';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { APP_NAME } from '../../types/app';
import { radius, spacing, typography, useTheme } from '../../theme';

export function WelcomeScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();

  return (
    <Screen>
      <View style={[styles.hero, { backgroundColor: colors.primaryDeep }]}>
        <View style={[styles.heroGlow, { backgroundColor: colors.primary }]} />
        <View style={[styles.heroRing, { borderColor: colors.onPrimary }]} />
        <View style={[styles.mark, { backgroundColor: colors.primary }]}>
          <AppIcon name="heart" color={colors.onPrimary} size={30} stroke={2.2} />
        </View>
        <Text style={[styles.name, { color: colors.onPrimary }]}>{APP_NAME}</Text>
        <Text style={[styles.headline, { color: colors.onPrimary }]}>
          Connect with people who can help.
        </Text>
        <Text style={[styles.body, { color: colors.onPrimary }]}>
          Switch between donor and recipient mode with one account. Share your location only when
          you choose to.
        </Text>
        <View style={styles.points}>
          <View style={styles.point}>
            <AppIcon name="shield" color={colors.onPrimary} size={17} />
            <Text style={[styles.pointText, { color: colors.onPrimary }]}>Privacy-first matching</Text>
          </View>
          <View style={styles.point}>
            <AppIcon name="location" color={colors.onPrimary} size={17} />
            <Text style={[styles.pointText, { color: colors.onPrimary }]}>Broad-area results only</Text>
          </View>
        </View>
      </View>

      <GoogleSignInButton />
      <AuthDivider label="or" />
      <AppButton title="Create account" onPress={() => navigation.navigate('SignUp')} icon="plus" />
      <AppButton title="Sign in" onPress={() => navigation.navigate('Login')} variant="outline" icon="arrow" />
      <SafetyNotice compact />
      <Text style={[styles.footer, { color: colors.textMuted }]}>English only · Not a medical service</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, overflow: 'hidden', padding: spacing.xl, gap: spacing.sm },
  heroGlow: { position: 'absolute', top: -110, right: -70, width: 260, height: 260, borderRadius: 130, opacity: 0.75 },
  heroRing: {
    position: 'absolute', bottom: -90, left: -50, width: 190, height: 190, borderRadius: 95,
    borderWidth: 1, opacity: 0.16,
  },
  mark: {
    width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.md, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  name: { ...typography.eyebrow },
  headline: { ...typography.h1, marginTop: spacing.xs },
  body: { ...typography.body, marginTop: spacing.sm, opacity: 0.92 },
  points: { gap: spacing.md, marginTop: spacing.lg },
  point: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.28)',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: radius.md, paddingHorizontal: spacing.lg, minHeight: 48,
  },
  pointText: { ...typography.caption, fontWeight: '700' as const, flex: 1 },
  footer: { ...typography.small, textAlign: 'center', paddingVertical: spacing.sm },
});
