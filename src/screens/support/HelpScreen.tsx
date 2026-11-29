import { StyleSheet, Text, View } from 'react-native';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon, type IconName } from '../../components/common/AppIcon';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import { spacing, typography, useTheme } from '../../theme';

const SECTIONS: Array<{ title: string; icon: IconName; body: string }> = [
  {
    title: 'Finding a donor',
    icon: 'search',
    body: 'Choose Recipient mode, select your blood group, and start a search. The app begins at 5 km, expands through 10, 15, 20, 30 and 40 km up to 50 km when needed, and only shows donors inside the configured city boundary.',
  },
  {
    title: 'Contacting a donor',
    icon: 'bell',
    body: 'Send a contact request. The donor can accept or decline. Phone details appear only after acceptance and donor consent. The Call button opens the Android dialer — you must place the call yourself.',
  },
  {
    title: 'Not available today',
    icon: 'shield',
    body: 'If a donor says they cannot donate, mark them unavailable. They will not appear in your results for the rest of your local day. Declining is not a rating.',
  },
  {
    title: 'AI explanations',
    icon: 'sparkle',
    body: 'Optional AI only explains verified search facts. It never decides compatibility, eligibility, or medical safety. Core search works without it.',
  },
];

export function HelpScreen() {
  const { colors } = useTheme();
  return (
    <Screen>
      <AppHeader title="Help" subtitle="How Drop4Life works" eyebrow="GUIDE" showBack />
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
      <SafetyNotice />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  iconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  title: { ...typography.h3 },
  body: { ...typography.caption },
});
