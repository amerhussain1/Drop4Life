import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon } from '../../components/common/AppIcon';
import { ErrorView } from '../../components/common/ErrorView';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import { formatLocationFreshness, formatTimestamp } from '../../utils/dateTime';
import { openAppSettings } from '../../services/location/permissionService';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

export function GPSSetupScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { profile, updateProfile } = useAuth();
  const { location, loading, error, shareGps } = useLocation();
  const [done, setDone] = useState(false);

  const alreadyOnboarded = Boolean(profile?.onboardingCompleted);
  const onShare = async () => {
    if (done && alreadyOnboarded) {
      navigation.goBack();
      return;
    }
    if (done && location) {
      const updated = await updateProfile({ onboardingCompleted: true });
      if (!updated) {
        Alert.alert('Could not finish setup', 'Check your connection and try again.');
      }
      return;
    }
    const ok = await shareGps();
    if (ok) {
      const updated = await updateProfile({ onboardingCompleted: true });
      if (!updated) {
        Alert.alert(
          'Location saved, setup not finished',
          'Your location was saved but your profile could not be updated. Check your connection and tap Continue again.',
        );
        setDone(true);
        return;
      }
      setDone(true);
      if (alreadyOnboarded) {
        navigation.goBack();
      }
    }
  };

  return (
    <Screen>
      <AppHeader
        title="Share device location"
        subtitle="Foreground GPS only · background GPS is not enabled in this version"
        eyebrow="LOCATION SETUP"
        showBack
      />
      <AppCard style={styles.card}>
        <Text style={[styles.body, { color: colors.text }]}>
          We will ask for Android location permission next. You can deny it and choose a location
          manually instead; the rest of the app will still work.
        </Text>
      </AppCard>
      {error ? (
        <ErrorView message={error} onRetry={() => void onShare()} retryLabel="Retry GPS" />
      ) : null}
      {!done ? (
        <AppButton
          title="Choose location manually"
          onPress={() => navigation.navigate('ManualLocation')}
          variant="outline"
          icon="search"
        />
      ) : null}
      {error?.includes('blocked') ? (
        <AppButton title="Open Android settings" onPress={() => void openAppSettings()} variant="secondary" icon="settings" />
      ) : null}
      {location && !error ? (
        <AppCard>
          <View style={styles.row}>
            <AppIcon name="location" color={colors.primary} size={18} />
            <View style={styles.copy}>
              <Text style={[styles.saved, { color: colors.text }]}>
                Location saved. {formatLocationFreshness(location.capturedAt)}
              </Text>
              <Text style={[styles.meta, { color: colors.textMuted }]}>
                Captured: {formatTimestamp(location.capturedAt)}
              </Text>
            </View>
          </View>
        </AppCard>
      ) : null}
      {done ? (
        <View style={[styles.success, { backgroundColor: colors.successSoft }]}>
          <AppIcon name="check" color={colors.success} size={18} />
          <Text style={[styles.successText, { color: colors.success }]}>Location saved. You can continue.</Text>
        </View>
      ) : null}
      <AppButton title={location ? 'Continue' : 'Share my location'} onPress={onShare} loading={loading} icon="location" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  body: { ...typography.body },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  copy: { flex: 1 },
  saved: { ...typography.bodyStrong },
  meta: { ...typography.caption, marginTop: spacing.xs },
  success: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: 12, padding: spacing.md, marginBottom: spacing.md },
  successText: { ...typography.caption, flex: 1 },
});
