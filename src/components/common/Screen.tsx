import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing, useTheme } from '../../theme';
import { DemoBanner } from './DemoBanner';

interface Props {
  children: ReactNode;
  padded?: boolean;
  scroll?: boolean;
}

export function Screen({ children, padded = true, scroll = true }: Props) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const content = (
    <View style={[styles.content, padded && styles.padded]}>
      <DemoBanner />
      {children}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <View pointerEvents="none" style={styles.decor} importantForAccessibility="no-hide-descendants">
        <View style={[styles.glowTop, { backgroundColor: colors.glow }]} />
        <View style={[styles.ringTop, { borderColor: colors.primary }]} />
        <View style={[styles.glowBottom, { backgroundColor: colors.accentSoft }, isDark ? styles.blobFaint : styles.blobSoft]} />
        <View style={[styles.ringBottom, { borderColor: colors.accent }]} />
      </View>
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: insets.bottom + 112 },
          ]}
          keyboardShouldPersistTaps="handled">
          {content}
        </ScrollView>
      ) : (
        <View style={styles.fill}>{content}</View>
      )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  decor: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' },
  glowTop: {
    position: 'absolute', top: -150, right: -110, width: 320, height: 320, borderRadius: 160,
  },
  ringTop: {
    position: 'absolute', top: -90, right: -50, width: 200, height: 200, borderRadius: 100,
    borderWidth: 1, opacity: 0.14,
  },
  glowBottom: {
    position: 'absolute', bottom: -170, left: -120, width: 320, height: 320, borderRadius: 160,
  },
  ringBottom: {
    position: 'absolute', bottom: -110, left: -60, width: 210, height: 210, borderRadius: 105,
    borderWidth: 1, opacity: 0.1,
  },
  blobSoft: { opacity: 0.7 },
  blobDim: { opacity: 0.16 },
  blobFaint: { opacity: 0.12 },
  fill: { flex: 1, zIndex: 1 },
  scroll: { flexGrow: 1, zIndex: 1 },
  // One consistent gap between every card, button and section on every screen.
  content: { flex: 1, gap: 14 },
  padded: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
});
