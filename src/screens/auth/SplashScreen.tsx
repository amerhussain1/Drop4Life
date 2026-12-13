import { Image, StyleSheet, Text, View } from 'react-native';
import { LoadingView } from '../../components/common/LoadingView';
import { APP_NAME } from '../../types/app';
import { radius, spacing, typography, useTheme } from '../../theme';

const APP_LOGO = require('../../../assets/branding/app-logo.png');

export function SplashScreen() {
  const { colors, isDark } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        pointerEvents="none"
        style={[styles.glow, { backgroundColor: colors.primarySoft }, isDark ? styles.glowDark : styles.glowLight]}
        importantForAccessibility="no-hide-descendants"
      />
      <View style={styles.content}>
        <View style={styles.mark}>
          <Image
            source={APP_LOGO}
            style={styles.logo}
            resizeMode="cover"
            accessibilityLabel={`${APP_NAME} logo`}
          />
        </View>
        <Text style={[styles.name, { color: colors.text }]}>{APP_NAME}</Text>
        <Text style={[styles.tagline, { color: colors.textMuted }]}>Find help. Give hope.</Text>
        <View style={styles.loading}>
          <LoadingView message="Preparing your app…" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', overflow: 'hidden' },
  glow: { position: 'absolute', top: -140, right: -120, width: 360, height: 360, borderRadius: 180 },
  glowLight: { opacity: 0.8 },
  glowDark: { opacity: 0.18 },
  content: { alignItems: 'center', paddingHorizontal: spacing.xl, zIndex: 1 },
  mark: {
    width: 96,
    height: 96,
    borderRadius: radius.xl,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    marginBottom: spacing.xl,
  },
  logo: { width: '100%', height: '100%' },
  name: { ...typography.h1, textAlign: 'center' },
  tagline: { ...typography.body, textAlign: 'center', marginTop: spacing.sm },
  loading: { marginTop: spacing.xxl, width: '100%', maxWidth: 320, alignSelf: 'center' },
});
