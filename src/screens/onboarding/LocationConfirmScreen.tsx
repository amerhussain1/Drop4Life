import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon } from '../../components/common/AppIcon';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import type { RootStackParamList, AppNavigation } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

export function LocationConfirmScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const route = useRoute<RouteProp<RootStackParamList, 'LocationConfirm'>>();
  const place = route.params?.place;
  const { profile, updateProfile } = useAuth();
  const { shareManual, loading, error } = useLocation();
  const [failed, setFailed] = useState(false);

  if (!place) {
    return (
      <Screen>
        <AppHeader title="Confirm location" showBack />
        <AppCard style={styles.card}>
          <Text style={[styles.label, { color: colors.text }]}>
            No place was selected. Go back and choose a location.
          </Text>
        </AppCard>
      </Screen>
    );
  }

  const onConfirm = async () => {
    const ok = await shareManual(place);
    if (!ok) {
      setFailed(true);
      return;
    }
    const alreadyOnboarded = Boolean(profile?.onboardingCompleted);
    const updated = await updateProfile({
      onboardingCompleted: true,
      locationMode: 'manual',
    });
    if (!updated) {
      setFailed(true);
      return;
    }
    if (alreadyOnboarded) {
      // ManualLocation -> LocationConfirm were pushed on the main stack;
      // return to the screen that asked for a location.
      navigation.pop(2);
    }
  };

  return (
    <Screen>
      <AppHeader
        title="Confirm location"
        subtitle="This will be saved as a manually selected location"
        eyebrow="LOCATION SETUP"
        showBack
      />
      <AppCard style={styles.card}>
        <View style={styles.row}>
          <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
            <AppIcon name="location" color={colors.primaryStrong} size={22} />
          </View>
          <View style={styles.copy}>
            <Text style={[styles.label, { color: colors.text }]}>{place.label}</Text>
            <Text style={[styles.meta, { color: colors.textMuted }]}>
              {[place.city, place.country].filter(Boolean).join(', ') || 'Area details unavailable'}
            </Text>
          </View>
        </View>
        <View style={[styles.note, { backgroundColor: colors.warningSoft }]}>
          <AppIcon name="shield" color={colors.warning} size={17} />
          <Text style={[styles.noteText, { color: colors.warning }]}>
            Manually selected location — not a live GPS reading.
          </Text>
        </View>
        {error || failed ? (
          <Text style={[styles.error, { color: colors.error }]}>
            {error ?? 'Could not save this location.'}
          </Text>
        ) : null}
      </AppCard>
      <AppButton title="Use this location" onPress={() => void onConfirm()} loading={loading} icon="check" />
      <AppButton title="Choose another" onPress={() => navigation.goBack()} variant="outline" icon="arrow" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  iconWrap: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1 },
  label: { ...typography.h3 },
  meta: { ...typography.caption, marginTop: spacing.xs },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, borderRadius: 12, padding: spacing.md },
  noteText: { ...typography.caption, flex: 1 },
  error: { ...typography.caption, marginTop: spacing.sm },
});
