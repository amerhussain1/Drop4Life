import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon, type IconName } from '../../components/common/AppIcon';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { useLocation } from '../../hooks/useLocation';
import { radius, spacing, typography, useTheme, type ThemeMode } from '../../theme';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { formatLocationFreshness } from '../../utils/dateTime';

const APPEARANCE: Array<{ mode: ThemeMode; label: string; icon: IconName }> = [
  { mode: 'system', label: 'System', icon: 'settings' },
  { mode: 'light', label: 'Light', icon: 'sun' },
  { mode: 'dark', label: 'Dark', icon: 'moon' },
];

export function SettingsScreen() {
  const navigation = useNavigation<AppNavigation>();
  const { deleteMyData } = useAuth();
  const { location, loading, error, shareGps, stopSharing, clearError } = useLocation();
  const { colors, mode, setMode, scheme } = useTheme();

  const confirmDelete = () => {
    Alert.alert(
      'Remove my app data?',
      'This deletes your profile, location, requests and reviews from Drop4Life. Deleting your Supabase Auth account remains a manual support task.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove data',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              const result = await deleteMyData();
              Alert.alert(
                result.ok ? 'App data removed' : 'Could not remove data',
                result.message,
              );
            })();
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <AppHeader
        title="Settings"
        subtitle="Appearance, privacy and account controls"
        eyebrow="PREFERENCES"
        showBack
      />

      <AppCard style={styles.card}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance</Text>
        <Text style={[styles.sectionHint, { color: colors.textMuted }]}>
          System follows your device automatically. Currently showing {scheme} mode.
        </Text>
        <View style={styles.appearanceRow}>
          {APPEARANCE.map(option => {
            const selected = mode === option.mode;
            return (
              <Pressable
                key={option.mode}
                accessibilityRole="button"
                accessibilityLabel={`${option.label} appearance`}
                accessibilityState={{ selected }}
                onPress={() => setMode(option.mode)}
                style={({ pressed }) => [
                  styles.appearanceOption,
                  {
                    backgroundColor: selected ? colors.primarySoft : colors.surfaceGlass,
                    borderColor: selected ? colors.primary : colors.border,
                  },
                  pressed && styles.pressed,
                ]}>
                <AppIcon
                  name={option.icon}
                  color={selected ? colors.primaryStrong : colors.textMuted}
                  size={20}
                />
                <Text
                  style={[
                    styles.appearanceLabel,
                    { color: selected ? colors.primaryStrong : colors.textMuted },
                  ]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </AppCard>

      <AppCard style={styles.card}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Profile</Text>
        <Text style={[styles.sectionHint, { color: colors.textMuted }]}>
          Update your display name, username, phone number or blood group.
        </Text>
        <AppButton
          title="Edit profile"
          onPress={() => navigation.navigate('EditProfile')}
          variant="outline"
          icon="edit"
        />
      </AppCard>

      <Text style={[styles.section, { color: colors.primaryStrong }]}>LOCATION AND PRIVACY</Text>
      <AppCard style={styles.card}>
        {location ? (
          <View style={styles.detailRow}>
            <AppIcon name="location" color={colors.primary} size={20} />
            <View style={styles.detailCopy}>
              <Text style={[styles.detailTitle, { color: colors.text }]}>
                {location.source === 'manual' ? 'Manually selected location' : 'Device GPS'}
              </Text>
              <Text style={[styles.sectionHint, { color: colors.textMuted }]}>
                {formatLocationFreshness(location.capturedAt)} · Sharing: {location.sharingMode}
              </Text>
            </View>
          </View>
        ) : (
          <Text style={[styles.sectionHint, { color: colors.textMuted }]}>
            Location sharing is off. No coordinates are stored.
          </Text>
        )}
        {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
        <AppButton
          title="Share device GPS"
          onPress={() => { clearError(); void shareGps(); }}
          loading={loading}
          icon="location"
        />
        <AppButton
          title="Choose location manually"
          onPress={() => navigation.navigate('ManualLocation')}
          variant="outline"
          icon="search"
        />
        {location ? (
          <AppButton
            title="Stop sharing and delete location"
            onPress={() => {
              Alert.alert(
                'Stop sharing location?',
                'Your saved location will be deleted and you will no longer appear in searches.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Stop sharing',
                    style: 'destructive',
                    onPress: () => {
                      void (async () => {
                        const ok = await stopSharing();
                        if (!ok) {
                          Alert.alert('Could not stop sharing', 'Please try again.');
                        }
                      })();
                    },
                  },
                ],
              );
            }}
            variant="danger"
          />
        ) : null}
        <Text style={[styles.sectionHint, { color: colors.textMuted }]}>
          Background location is not enabled in this version.
        </Text>
      </AppCard>

      <Text style={[styles.section, { color: colors.primaryStrong }]}>NOTIFICATIONS</Text>
      <AppCard style={styles.card}>
        <View style={styles.detailRow}>
          <AppIcon name="bell" color={colors.primary} size={20} />
          <View style={styles.detailCopy}>
            <Text style={[styles.detailTitle, { color: colors.text }]}>In-app status updates</Text>
            <Text style={[styles.sectionHint, { color: colors.textMuted }]}>
              Push notifications are not configured in version 1.
            </Text>
          </View>
        </View>
      </AppCard>

      <Text style={[styles.section, { color: colors.primaryStrong }]}>ACCOUNT DATA</Text>
      <AppCard style={styles.card}>
        <Text style={[styles.sectionHint, { color: colors.textMuted }]}>
          Removing app data cannot be undone. Your Supabase Auth account must be deleted separately.
        </Text>
        <AppButton title="Remove my app data" onPress={confirmDelete} variant="danger" icon="logout" />
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  section: { ...typography.eyebrow, marginTop: spacing.md, paddingHorizontal: spacing.xs },
  sectionTitle: { ...typography.h3 },
  sectionHint: { ...typography.caption, lineHeight: 20 },
  appearanceRow: { flexDirection: 'row', gap: spacing.md },
  appearanceOption: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    minHeight: 84,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  appearanceLabel: { ...typography.caption, fontWeight: '700' as const },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 52 },
  detailCopy: { flex: 1 },
  detailTitle: { ...typography.bodyStrong },
  error: { ...typography.caption },
  meta: { ...typography.small, marginTop: spacing.sm },
  pressed: { opacity: 0.8 },
});
