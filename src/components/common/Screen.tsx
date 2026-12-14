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
      <View style={{ height: spacing.lg }} />
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <View pointerEvents="none" style={styles.decor} importantForAccessibility="no-hide-descendants">
        <View
          style={[
            styles.blobTop,
            { backgroundColor: colors.primarySoft },
            isDark ? styles.blobDim : styles.blobSoft,
          ]}
        />
        <View
          style={[
            styles.blobBottom,
            { backgroundColor: colors.accentSoft },
            isDark ? styles.blobFaint : styles.blobSoft,
          ]}
        />
      </View>
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: insets.bottom + spacing.xl },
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
  blobTop: {
    position: 'absolute',
    top: -120,
    right: -90,
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  blobBottom: {
    position: 'absolute',
    bottom: -150,
    left: -110,
    width: 300,
    height: 300,
    borderRadius: 150,
  },
  blobSoft: { opacity: 0.7 },
  blobDim: { opacity: 0.16 },
  blobFaint: { opacity: 0.12 },
  fill: { flex: 1, zIndex: 1 },
  scroll: { flexGrow: 1, zIndex: 1 },
  content: { flex: 1 },
  padded: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
});
