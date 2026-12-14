import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '../../theme';

interface Props {
  suggestions: string[];
  loading?: boolean;
  onSelect: (username: string) => void;
}

export function UsernameSuggestions({ suggestions, loading = false, onSelect }: Props) {
  const { colors } = useTheme();

  if (loading) {
    return <Text style={[styles.note, { color: colors.textMuted }]}>Finding usernames from your display name…</Text>;
  }
  if (suggestions.length === 0) {
    return <Text style={[styles.note, { color: colors.textMuted }]}>No suggestions right now. You can type your own username.</Text>;
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }]}>Suggested usernames</Text>
      <View style={styles.chips}>
        {suggestions.map(name => (
          <Pressable
            key={name}
            accessibilityRole="button"
            accessibilityLabel={`Use username ${name}`}
            onPress={() => onSelect(name)}
            style={({ pressed }) => [
              styles.chip,
              { backgroundColor: colors.primarySoft, borderColor: colors.primary },
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.chipText, { color: colors.primaryStrong }]}>@{name}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={[styles.note, { color: colors.textMuted }]}>Based on the display name you entered.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.lg },
  label: { ...typography.bodyStrong, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, minHeight: 44, justifyContent: 'center' },
  chipText: { ...typography.caption },
  note: { ...typography.caption, marginTop: spacing.sm },
  pressed: { opacity: 0.7 },
});
