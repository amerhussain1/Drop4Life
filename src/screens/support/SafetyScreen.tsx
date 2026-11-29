import { StyleSheet, Text, View } from 'react-native';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon, type IconName } from '../../components/common/AppIcon';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import { spacing, typography, useTheme } from '../../theme';

const SECTIONS: Array<{ title: string; icon: IconName; body: string }> = [
  {
    title: 'What the app does not do',
    icon: 'shield',
    body: 'It does not verify donors, diagnose conditions, decide blood compatibility, book donations, guarantee availability, or provide emergency services. It does not calculate medical scores or travel-time estimates.',
  },
  {
    title: 'Safe contacting',
    icon: 'bell',
    body: 'Meet only at an agreed public or medical location. The Call action opens your dialer; the app never places a call automatically. Never share passwords or one-time codes with anyone.',
  },
  {
    title: 'Feedback',
    icon: 'sparkle',
    body: "A rating is based only on a recipient's report for a specific request. A donor who declines or is unavailable is never penalised. Abusive reviews can be reported.",
  },
];

export function SafetyScreen() {
  const { colors } = useTheme();
  return (
    <Screen>
      <AppHeader title="Safety" subtitle="Please read before using Drop4Life" eyebrow="IMPORTANT" showBack />
      <SafetyNotice />
      {SECTIONS.map(section => (
        <AppCard key={section.title} style={styles.card}>
          <View style={styles.heading}>
            <View style={[styles.iconWrap, { backgroundColor: colors.warningSoft }]}>
              <AppIcon name={section.icon} color={colors.warning} size={18} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>{section.title}</Text>
          </View>
          <Text style={[styles.body, { color: colors.textMuted }]}>{section.body}</Text>
        </AppCard>
      ))}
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
