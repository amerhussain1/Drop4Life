import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppInput } from '../../components/common/AppInput';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { reviewService } from '../../services/reviews/reviewService';
import type { AppNavigation, RootStackParamList } from '../../app/navigation/navigationTypes';
import { radius, spacing, typography, useTheme } from '../../theme';

const STAR_LABELS = ['One star', 'Two stars', 'Three stars', 'Four stars', 'Five stars'];

export function DonationReviewScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const route = useRoute<RouteProp<RootStackParamList, 'DonationReview'>>();
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!user || !route.params) {
      return;
    }
    setSaving(true);
    try {
      const result = await reviewService.submitReview(
        route.params.requestId,
        route.params.donorId,
        user.id,
        rating,
        comment,
      );
      Alert.alert(result.ok ? 'Feedback saved' : 'Feedback not accepted', result.message);
      if (result.ok) {
        navigation.goBack();
      }
    } catch {
      Alert.alert('Feedback not accepted', 'Please check your connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <AppHeader
        title="Donation feedback"
        subtitle="Recipient reported completion — not an app verification"
        eyebrow="OPTIONAL FEEDBACK"
        showBack
      />
      <AppCard style={styles.card}>
        <Text style={[styles.label, { color: colors.text }]}>Your rating</Text>
        <Text style={[styles.hint, { color: colors.textMuted }]}>
          Only the recipient can leave feedback. Declining a request is never a rating.
        </Text>
        <View style={styles.stars}>
          {STAR_LABELS.map((label, index) => {
            const value = index + 1;
            const selected = rating >= value;
            return (
              <Pressable
                key={label}
                accessibilityLabel={label}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setRating(value)}
                style={({ pressed }) => [
                  styles.star,
                  {
                    backgroundColor: selected ? colors.warningSoft : colors.backgroundAlt,
                    borderColor: selected ? colors.warning : colors.border,
                  },
                  pressed && styles.pressed,
                ]}>
                <Text style={[styles.starText, { color: selected ? colors.warning : colors.border }]}>★</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={[styles.ratingText, { color: colors.textMuted }]}>
          {rating === 0 ? 'Choose a rating to continue' : `${rating} of 5 stars`}
        </Text>
      </AppCard>

      <AppCard>
        <AppInput
          label="Short feedback (optional)"
          value={comment}
          onChangeText={setComment}
          multiline
          maxLength={280}
          icon="edit"
        />
      </AppCard>

      <SafetyNotice compact />
      <AppButton title="Submit feedback" onPress={() => void submit()} loading={saving} disabled={rating === 0} icon="check" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  label: { ...typography.h3 },
  hint: { ...typography.caption, lineHeight: 20 },
  stars: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  star: {
    flex: 1,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: radius.md,
  },
  starText: { fontSize: 34, lineHeight: 38 },
  ratingText: { ...typography.caption, fontWeight: '700' as const, textAlign: 'center' },
  pressed: { opacity: 0.75 },
});
