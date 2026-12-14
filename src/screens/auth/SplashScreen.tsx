import { StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../../components/common/AppIcon';
import { LoadingView } from '../../components/common/LoadingView';
import { APP_NAME } from '../../types/app';
import { spacing, typography, useTheme } from '../../theme';

export function SplashScreen() {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        pointerEvents="none"
        style={[styles.glow, { backgroundColor: colors.glow }]}
        importantForAccessibility="no-hide-descendants"
      />
      <View style={styles.content}>
        <View style={[styles.markRing, { borderColor: colors.border }]}>
          <View style={[styles.mark, { backgroundColor: colors.primary }]}>
            <AppIcon name="heart" color={colors.onPrimary} size={40} stroke={2.2} />
          </View>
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
  content: { alignItems: 'center', paddingHorizontal: spacing.xl, zIndex: 1 },
  markRing: {
    width: 112, height: 112, borderRadius: 38, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xl,
  },
  mark: { width: 88, height: 88, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  name: { ...typography.h1, textAlign: 'center' },
  tagline: { ...typography.body, textAlign: 'center', marginTop: spacing.sm },
  loading: { marginTop: spacing.xxl, width: '100%', maxWidth: 320, alignSelf: 'center' },
});
