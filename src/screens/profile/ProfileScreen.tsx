import { Alert, StyleSheet, Text, View } from 'react-native';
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

      <View style={styles.identity}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={[styles.avatarText, { color: colors.onPrimary }]}>{initials || 'D'}</Text>
        </View>
        <View style={styles.identityCopy}>
          <Text style={[styles.identityName, { color: colors.text }]}>{profile?.displayName ?? 'Your name'}</Text>
          <Text style={[styles.identityMeta, { color: colors.textMuted }]}>@{profile?.username ?? 'username'}</Text>
        </View>
        <View style={[styles.modePill, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.modePillText, { color: colors.primaryStrong }]}>
            {mode === 'donor' ? 'Donor' : 'Recipient'}
          </Text>
        </View>
      </View>

      <AppCard style={styles.card}>
        {details.map((item, index) => (
          <View key={item.label} style={[styles.detailRow, index === details.length - 1 && styles.lastRow]}>
            <AppIcon name={item.icon} color={colors.textMuted} size={17} />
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

      <AppCard style={styles.card}>
        {links.map(link => (
          <AppButton
            key={link.screen}
            title={link.label}
            onPress={() => navigation.navigate(link.screen)}
            variant="ghost"
            icon={link.icon}
            accessibilityLabel={link.label}
          />
        ))}
      </AppCard>

      <AppButton title="Sign out" onPress={confirmSignOut} variant="danger" icon="logout" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.xl },
  avatar: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center' },
  avatarText: { ...typography.h2 },
  identityCopy: { flex: 1 },
  identityName: { ...typography.h3 },
  identityMeta: { ...typography.caption, marginTop: spacing.xxs },
  modePill: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.pill },
  modePillText: { ...typography.small },
  card: { marginBottom: spacing.lg },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm },
  lastRow: { paddingBottom: 0 },
  detailLabel: { ...typography.caption, minWidth: 110 },
  detailValue: { ...typography.bodyStrong, flex: 1, textAlign: 'right' },
});
