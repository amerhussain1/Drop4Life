import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon } from '../../components/common/AppIcon';
import { BloodGroupPicker } from '../../components/common/BloodGroupPicker';
import { Screen } from '../../components/common/Screen';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { useAuth } from '../../hooks/useAuth';
import type { BloodGroup } from '../../types/app';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

export function BloodGroupScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { profile, updateProfile } = useAuth();
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | null>(profile?.bloodGroup ?? null);
  const [saving, setSaving] = useState(false);

  const onContinue = async () => {
    if (!bloodGroup) {
      Alert.alert('Blood group required', 'Select your blood group to continue.');
      return;
    }
    setSaving(true);
    const updated = await updateProfile({ bloodGroup });
    setSaving(false);
    if (!updated) {
      Alert.alert('Could not save', 'Please try again.');
      return;
    }
    navigation.navigate('LocationIntro');
  };

  return (
    <Screen>
      <AppHeader
        title="Blood group"
        subtitle="Used to show you in the correct search results"
        eyebrow="STEP 2 OF 3"
        showBack
      />
      <AppCard>
        <BloodGroupPicker value={bloodGroup} onChange={setBloodGroup} />
        <View style={styles.note}>
          <AppIcon name="shield" color={colors.textMuted} size={16} />
          <Text style={[styles.noteText, { color: colors.textMuted }]}>
            Search shows compatible groups (or exact group only, if you choose). Hospital staff must confirm compatibility; AI never decides it.
          </Text>
        </View>
      </AppCard>
      <SafetyNotice compact />
      <AppButton title="Continue" onPress={onContinue} loading={saving} icon="arrow" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, marginTop: spacing.md },
  noteText: { ...typography.caption, flex: 1 },
});
