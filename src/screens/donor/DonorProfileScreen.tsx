import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon, type IconName } from '../../components/common/AppIcon';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

export function DonorProfileScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { profile } = useAuth();

  const details: Array<{ label: string; value: string; icon: IconName }> = [
    { label: 'Display name', value: profile?.displayName ?? 'Not set', icon: 'profile' },
    { label: 'Username', value: `@${profile?.username ?? 'unknown'}`, icon: 'sparkle' },
    { label: 'Blood group', value: profile?.bloodGroup ?? 'Not set', icon: 'heart' },
    { label: 'Phone number (private)', value: profile?.phoneNumber ?? 'Not set', icon: 'bell' },
  ];

  return (
    <Screen>
      <AppHeader
        title="My donor profile"
        subtitle="Only safe summary information is shown to recipients"
        eyebrow="PRIVATE VIEW"
        showBack
      />
      <AppCard style={styles.card}>
        {details.map((item, index) => (
          <View
            key={item.label}
            style={[
              styles.row,
              index < details.length - 1 && [styles.divider, { borderBottomColor: colors.border }],
            ]}>
            <View style={[styles.rowIcon, { backgroundColor: colors.backgroundAlt }]}>
              <AppIcon name={item.icon} color={colors.primaryStrong} size={17} />
            </View>
            <Text style={[styles.label, { color: colors.textMuted }]}>{item.label}</Text>
            <Text style={[styles.value, { color: colors.text }]}>{item.value}</Text>
          </View>
        ))}
      </AppCard>
      <SafetyNotice compact />
      <AppButton
        title="Edit profile"
        onPress={() => navigation.navigate('EditProfile')}
        variant="outline"
        icon="edit"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  divider: { borderBottomWidth: 1 },
  card: { paddingVertical: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  rowIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  label: { ...typography.caption, flexShrink: 1 },
  value: { ...typography.bodyStrong, flex: 1, textAlign: 'right' },
});
