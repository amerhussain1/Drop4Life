import { StyleSheet, Text, View } from 'react-native';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon, type IconName } from '../../components/common/AppIcon';
import { Screen } from '../../components/common/Screen';
import { spacing, typography, useTheme } from '../../theme';

const SECTIONS: Array<{ title: string; icon: IconName; body: string }> = [
  {
    title: 'Location',
    icon: 'location',
    body: 'Your last shared GPS or manually selected location is stored with its source and timestamp. You can stop sharing and delete it at any time in Settings. Recipients only see an approximate distance and broad area, never exact coordinates.',
  },
  {
    title: 'Phone number',
    icon: 'bell',
    body: 'Your phone number is private. It is revealed only to a recipient after you accept their request and consent to sharing it for that request.',
  },
  {
    title: 'Account deletion',
    icon: 'shield',
    body: 'Use “Remove my app data” in Settings to delete profile, location, request, exclusion and review data. Deleting the Supabase Auth account itself requires the project owner or support because the mobile client must never hold a service-role key.',
  },
  {
    title: 'Third-party services',
    icon: 'sparkle',
    body: 'Supabase stores account and app data. OpenCage is used server-side for manual address search. Gemini is optional and receives only non-identifying search facts. No third-party API key is stored in the app.',
  },
];

export function PrivacyScreen() {
  const { colors } = useTheme();
  return (
    <Screen>
      <AppHeader title="Privacy" subtitle="What the app stores and shows" eyebrow="YOUR DATA" showBack />
      {SECTIONS.map(section => (
        <AppCard key={section.title} style={styles.card}>
          <View style={styles.heading}>
            <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
              <AppIcon name={section.icon} color={colors.primaryStrong} size={18} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>{section.title}</Text>
          </View>
          <Text style={[styles.body, { color: colors.textMuted }]}>{section.body}</Text>
        </AppCard>
      ))}
      <Text style={[styles.footer, { color: colors.textMuted }]}>
        Drop4Life is not a medical or legally certified service.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  iconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  title: { ...typography.h3 },
  body: { ...typography.caption },
  footer: { ...typography.small, textAlign: 'center', marginTop: spacing.lg },
});
