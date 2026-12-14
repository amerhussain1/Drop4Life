import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon, type IconName } from '../../components/common/AppIcon';
import { Screen } from '../../components/common/Screen';
import { useAppMode } from '../../hooks/useAppMode';
import { useAuth } from '../../hooks/useAuth';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { radius, spacing, typography, useTheme } from '../../theme';

export function ProfileScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { profile, user, signOut } = useAuth();
  const { mode, switchMode, switching } = useAppMode();

  const confirmSignOut = () => {
    Alert.alert('Sign out?', 'You will need your email and password to sign in again.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', onPress: () => void signOut() },
    ]);
  };

  const initials = (profile?.displayName ?? user?.email ?? 'D')
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join('');

  const details = [
    { icon: 'profile' as const, label: 'Display name', value: profile?.displayName ?? 'Not set' },
    { icon: 'sparkle' as const, label: 'Username', value: `@${profile?.username ?? 'unknown'}` },
    { icon: 'heart' as const, label: 'Blood group', value: profile?.bloodGroup ?? 'Not set' },
    { icon: 'arrow' as const, label: 'Mode', value: mode === 'donor' ? 'Donor' : 'Recipient' },
  ];

  const links: Array<{ label: string; icon: IconName; screen: 'EditProfile' | 'Settings' | 'Help' | 'Privacy' | 'Safety' }> = [
    { label: 'Edit profile', icon: 'edit', screen: 'EditProfile' },
    { label: 'Settings and privacy', icon: 'settings', screen: 'Settings' },
    { label: 'Help', icon: 'help', screen: 'Help' },
    { label: 'Privacy information', icon: 'shield', screen: 'Privacy' },
    { label: 'Safety', icon: 'bell', screen: 'Safety' },
  ];

  return (
    <Screen>
      <AppHeader title="Profile" subtitle={user?.email ?? ''} eyebrow="YOUR ACCOUNT" />

      <AppCard style={styles.identityCard}>
        <View style={[styles.identityGlow, { backgroundColor: colors.glow }]} />
        <View style={styles.identity}>
          <View style={[styles.avatarRing, { borderColor: colors.border }]}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={[styles.avatarText, { color: colors.onPrimary }]}>{initials || 'D'}</Text>
            </View>
          </View>
          <View style={styles.identityCopy}>
            <Text style={[styles.identityName, { color: colors.text }]}>{profile?.displayName ?? 'Your name'}</Text>
            <Text style={[styles.identityMeta, { color: colors.textMuted }]}>@{profile?.username ?? 'username'}</Text>
            <View style={[styles.modePill, { backgroundColor: colors.primarySoft, borderColor: colors.border }]}>
              <View style={[styles.modeDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.modePillText, { color: colors.primaryStrong }]}>
                {mode === 'donor' ? 'Donor' : 'Recipient'}
              </Text>
            </View>
          </View>
          {profile?.bloodGroup ? (
            <View style={[styles.bloodChip, { backgroundColor: colors.primary }]}>
              <Text style={[styles.bloodChipText, { color: colors.onPrimary }]}>{profile.bloodGroup}</Text>
            </View>
          ) : null}
        </View>
      </AppCard>

      <AppCard style={styles.card}>
        {details.map((item, index) => (
          <View
            key={item.label}
            style={[
              styles.detailRow,
              index < details.length - 1 && [styles.divider, { borderBottomColor: colors.border }],
            ]}>
            <View style={[styles.detailIcon, { backgroundColor: colors.backgroundAlt }]}>
              <AppIcon name={item.icon} color={colors.primaryStrong} size={17} />
            </View>
            <Text style={[styles.detailLabel, { color: colors.textMuted }]}>{item.label}</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>{item.value}</Text>
          </View>
        ))}
      </AppCard>

      <AppButton
        title={`Switch to ${mode === 'donor' ? 'recipient' : 'donor'} mode`}
        onPress={() => {
          const next = mode === 'donor' ? 'recipient' : 'donor';
          Alert.alert(`Switch to ${next} mode?`, 'Your donor availability stays as you set it.', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Switch',
              onPress: () => {
                void (async () => {
                  const ok = await switchMode(next);
                  if (!ok) {
                    Alert.alert('Could not switch mode', 'Check your connection and try again.');
                  }
                })();
              },
            },
          ]);
        }}
        variant="outline"
        icon="arrow"
        disabled={switching}
      />

      <AppCard style={styles.menuCard}>
        {links.map((link, index) => (
          <Pressable
            key={link.screen}
            accessibilityRole="button"
            accessibilityLabel={link.label}
            onPress={() => navigation.navigate(link.screen)}
            style={({ pressed }) => [
              styles.menuRow,
              index < links.length - 1 && [styles.divider, { borderBottomColor: colors.border }],
              pressed && styles.menuPressed,
            ]}>
            <View style={[styles.menuIcon, { backgroundColor: colors.primarySoft }]}>
              <AppIcon name={link.icon} color={colors.primaryStrong} size={19} />
            </View>
            <Text style={[styles.menuLabel, { color: colors.text }]}>{link.label}</Text>
            <AppIcon name="arrow" color={colors.textMuted} size={17} />
          </Pressable>
        ))}
      </AppCard>

      <AppButton title="Sign out" onPress={confirmSignOut} variant="danger" icon="logout" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  divider: { borderBottomWidth: 1 },
  identityCard: { overflow: 'hidden', paddingVertical: spacing.xl },
  identityGlow: {
    position: 'absolute', top: -90, right: -70, width: 220, height: 220, borderRadius: 110,
  },
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  avatarRing: {
    width: 78, height: 78, borderRadius: 26, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  avatar: { width: 66, height: 66, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  avatarText: { ...typography.h2 },
  identityCopy: { flex: 1, gap: spacing.xs },
  identityName: { ...typography.h3 },
  identityMeta: { ...typography.caption },
  modePill: {
    alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6,
    borderWidth: 1, paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.pill,
    marginTop: spacing.xs,
  },
  modeDot: { width: 7, height: 7, borderRadius: 4 },
  modePillText: { ...typography.small, fontWeight: '700' as const },
  bloodChip: {
    minWidth: 52, minHeight: 52, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.sm,
  },
  bloodChipText: { ...typography.bodyStrong },
  card: { paddingVertical: spacing.sm },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  detailIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  detailLabel: { ...typography.caption, flexShrink: 1 },
  detailValue: { ...typography.bodyStrong, flex: 1, textAlign: 'right' },
  menuCard: { paddingVertical: spacing.xs },
  menuRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    minHeight: 62, paddingVertical: spacing.sm,
  },
  menuIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { ...typography.bodyStrong, flex: 1 },
  menuPressed: { opacity: 0.75 },
});
