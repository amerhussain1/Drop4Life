import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon, type IconName } from '../../components/common/AppIcon';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

const POINTS: Array<{ icon: IconName; text: string }> = [
  { icon: 'location', text: 'Foreground GPS is requested only after this explanation.' },
  { icon: 'shield', text: 'Manual locations are clearly labelled and never called live GPS.' },
  { icon: 'sparkle', text: 'Exact coordinates are never shown to other users.' },
];

export function LocationIntroScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { updateProfile } = useAuth();

  const skip = () => {
    Alert.alert(
      'Skip location for now?',
      'You can still use the app, but you will not appear in donor search and cannot search nearby donors until you add a location.',
      [
        { text: 'Add location', style: 'cancel' },
        {
          text: 'Skip',
          onPress: () => {
            void (async () => {
              const updated = await updateProfile({
                onboardingCompleted: true,
                locationMode: 'off',
              });
              if (!updated) {
                Alert.alert(
                  'Could not finish setup',
                  'Check your connection and try Skip again.',
                );
              }
            })();
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <AppHeader
        title="Your location"
        subtitle="You control what is shared and when"
        eyebrow="STEP 3 OF 3"
        showBack
      />
      <AppCard style={styles.card}>
        <Text style={[styles.body, { color: colors.text }]}>
          Drop4Life needs a location to show nearby donors or to let recipients find you. You can use
          device GPS or choose a location manually. You can stop sharing at any time in Settings.
        </Text>
        <View style={styles.points}>
          {POINTS.map(point => (
            <View key={point.text} style={styles.point}>
              <AppIcon name={point.icon} color={colors.primaryStrong} size={17} />
              <Text style={[styles.pointText, { color: colors.textMuted }]}>{point.text}</Text>
            </View>
          ))}
        </View>
      </AppCard>
      <AppButton title="Use device GPS" onPress={() => navigation.navigate('GPSSetup')} icon="location" />
      <AppButton
        title="Choose location manually"
        onPress={() => navigation.navigate('ManualLocation')}
        variant="outline"
        icon="search"
      />
      <AppButton title="Skip for now" onPress={skip} variant="secondary" icon="arrow" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  body: { ...typography.body, marginBottom: spacing.lg },
  points: { gap: spacing.md },
  point: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  pointText: { ...typography.caption, flex: 1 },
});
