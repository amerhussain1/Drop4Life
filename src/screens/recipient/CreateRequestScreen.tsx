import { Alert, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppInput } from '../../components/common/AppInput';
import { BloodGroupPicker } from '../../components/common/BloodGroupPicker';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { requestService } from '../../services/requests/requestService';
import { createRequestSchema, type CreateRequestForm } from '../../utils/validation';
import type { Urgency } from '../../types/app';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

const URGENCIES: Urgency[] = ['routine', 'urgent', 'emergency'];

export function CreateRequestScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { user, profile } = useAuth();
  const {
    watch,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateRequestForm>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      bloodGroup: (profile?.bloodGroup ?? undefined) as CreateRequestForm['bloodGroup'],
      urgency: 'routine',
      destinationArea: '',
      note: '',
    },
  });
  const values = watch();

  const onSubmit = handleSubmit(async input => {
    if (!user) {
      return;
    }
    const request = await requestService.createRequest(
      { ...input, note: input.note || undefined },
      user.id,
    );
    if (!request) {
      Alert.alert('Could not create request', 'Please try again.');
      return;
    }
    navigation.replace('RequestDetails', { requestId: request.id });
  });

  return (
    <Screen>
      <AppHeader
        title="Blood request"
        subtitle="Only share information needed to coordinate"
        eyebrow="NEW REQUEST"
        showBack
      />
      <AppCard>
        <BloodGroupPicker
          value={values.bloodGroup ?? null}
          onChange={group => setValue('bloodGroup', group, { shouldValidate: true, shouldDirty: true })}
          label="Blood group needed"
        />
        <View style={styles.urgencyBlock}>
          <Text style={[styles.label, { color: colors.text }]}>Urgency</Text>
          <Text style={[styles.hint, { color: colors.textMuted }]}>
            Urgency is a request label, not a medical assessment.
          </Text>
          <View style={styles.urgencyRow}>
            {URGENCIES.map((urgency, index) => (
              <AppButton
                key={urgency}
                title={urgency.charAt(0).toUpperCase() + urgency.slice(1)}
                onPress={() => setValue('urgency', urgency, { shouldValidate: true, shouldDirty: true })}
                variant={values.urgency === urgency ? 'primary' : 'outline'}
                fullWidth={false}
                style={styles.urgencyButton}
                icon={index === 2 ? 'shield' : index === 1 ? 'bell' : 'check'}
              />
            ))}
          </View>
        </View>
        <AppInput
          label="Hospital or collection area"
          value={values.destinationArea}
          onChangeText={v => setValue('destinationArea', v, { shouldValidate: true, shouldDirty: true })}
          error={errors.destinationArea?.message}
          icon="location"
        />
        <AppInput
          label="Short note (optional)"
          value={values.note ?? ''}
          onChangeText={v => setValue('note', v, { shouldValidate: true, shouldDirty: true })}
          error={errors.note?.message}
          multiline
          icon="edit"
        />
      </AppCard>
      <SafetyNotice compact />
      <AppButton title="Create request" onPress={onSubmit} loading={isSubmitting} icon="plus" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  urgencyBlock: { marginBottom: spacing.md, gap: spacing.sm },
  label: { ...typography.bodyStrong, marginLeft: spacing.xs },
  hint: { ...typography.caption, marginLeft: spacing.xs },
  urgencyRow: { flexDirection: 'row', gap: spacing.md },
  urgencyButton: { flex: 1, paddingHorizontal: spacing.xs, minHeight: 52 },
});
