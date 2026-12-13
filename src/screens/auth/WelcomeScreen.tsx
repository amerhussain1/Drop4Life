import { Image, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  AuthDivider,
  GoogleSignInButton,
  isGoogleSignInConfigured,
} from '../../components/auth/GoogleSignInButton';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppIcon } from '../../components/common/AppIcon';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { APP_NAME } from '../../types/app';
import { radius, spacing, typography, useTheme } from '../../theme';

const APP_LOGO = require('../../../assets/branding/app-logo.png');

export function WelcomeScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();

  return (
    <Screen>
      <AppCard style={styles.hero}>
        <View style={styles.mark}>
          <Image
            source={APP_LOGO}
            style={styles.logo}
            resizeMode="cover"
            accessibilityLabel={`${APP_NAME} logo`}
          />
        </View>
        <Text style={[styles.name, { color: colors.primaryStrong }]}>{APP_NAME}</Text>
        <Text style={[styles.headline, { color: colors.text }]}>
          Connect with people who can help.
        </Text>
        <Text style={[styles.body, { color: colors.textMuted }]}>
          Switch between donor and recipient mode with one account. Share your location only when
          you choose to.
        </Text>
        <View style={styles.points}>
          <View style={styles.point}>
            <AppIcon name="shield" color={colors.success} size={17} />
            <Text style={[styles.pointText, { color: colors.textMuted }]}>Privacy-first matching</Text>
          </View>
          <View style={styles.point}>
            <AppIcon name="location" color={colors.warning} size={17} />
            <Text style={[styles.pointText, { color: colors.textMuted }]}>Broad-area results only</Text>
          </View>
        </View>
      </AppCard>

      {isGoogleSignInConfigured ? (
        <>
          <GoogleSignInButton />
          <AuthDivider label="or" />
        </>
      ) : null}
      <AppButton title="Create account" onPress={() => navigation.navigate('SignUp')} icon="plus" />
      <AppButton title="Sign in" onPress={() => navigation.navigate('Login')} variant="outline" icon="arrow" />
      <SafetyNotice compact />
      <Text style={[styles.footer, { color: colors.textMuted }]}>English only · Not a medical service</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { marginBottom: spacing.lg },
  mark: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  logo: { width: '100%', height: '100%' },
  name: { ...typography.eyebrow },
  headline: { ...typography.h1, marginTop: spacing.sm },
  body: { ...typography.body, marginTop: spacing.md },
  points: { gap: spacing.sm, marginTop: spacing.lg },
  point: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pointText: { ...typography.caption },
  footer: { ...typography.small, textAlign: 'center', marginTop: spacing.lg },
});
