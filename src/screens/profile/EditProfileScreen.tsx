import { Alert, StyleSheet, Text, View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppIcon } from '../../components/common/AppIcon';
import { AppInput } from '../../components/common/AppInput';
import { BloodGroupPicker } from '../../components/common/BloodGroupPicker';
import { Screen } from '../../components/common/Screen';
import { UsernameStatusText } from '../../components/common/UsernameStatusText';
import { UsernameSuggestions } from '../../components/common/UsernameSuggestions';
import { useAuth } from '../../hooks/useAuth';
import { useUsernameAvailability } from '../../hooks/useUsernameAvailability';
import { profileSetupSchema } from '../../utils/validation';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

type Form = { displayName: string; username: string; phoneNumber: string };

export function EditProfileScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { profile, updateProfile, saveProfile } = useAuth();
  const {
    watch,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({
    resolver: zodResolver(profileSetupSchema),
    defaultValues: {
      displayName: profile?.displayName ?? '',
      username: profile?.username ?? '',
      phoneNumber: profile?.phoneNumber ?? '',
    },
  });
  const values = watch();
  const { status, suggestions, checkingSuggestions } = useUsernameAvailability(
    values.displayName ?? '',
    values.username ?? '',
  );

  const onSubmit = handleSubmit(async input => {
    const result = await saveProfile({
      displayName: input.displayName,
      username: input.username.toLowerCase(),
      phoneNumber: input.phoneNumber,
    });
    if (!result.ok) {
      Alert.alert(
        result.reason === 'username_taken' || result.reason === 'invalid_username'
          ? 'Username unavailable'
          : 'Could not save',
        result.message,
      );
      return;
    }
    navigation.goBack();
  });

  return (
    <Screen>
      <AppHeader title="Edit profile" subtitle="Update how others see you" eyebrow="ACCOUNT" showBack />
      <AppCard>
        <AppInput
          label="Display name"
          value={values.displayName}
          onChangeText={v => setValue('displayName', v, { shouldValidate: true, shouldDirty: true })}
          error={errors.displayName?.message}
          icon="profile"
        />
        <AppInput
          label="Username"
          value={values.username}
          onChangeText={v => setValue('username', v.toLowerCase(), { shouldValidate: true, shouldDirty: true })}
          error={errors.username?.message}
          autoCapitalize="none"
          icon="sparkle"
        />
        <UsernameStatusText status={status} />
        <UsernameSuggestions
          suggestions={suggestions}
          loading={checkingSuggestions}
          onSelect={name => setValue('username', name, { shouldValidate: true, shouldDirty: true })}
        />
        <AppInput
          label="Phone number"
          value={values.phoneNumber}
          onChangeText={v => setValue('phoneNumber', v, { shouldValidate: true, shouldDirty: true })}
          error={errors.phoneNumber?.message}
          keyboardType="phone-pad"
          icon="bell"
        />
        <BloodGroupPicker
          value={profile?.bloodGroup ?? null}
          onChange={group => {
            void (async () => {
              const updated = await updateProfile({ bloodGroup: group });
              if (!updated) {
                Alert.alert(
                  'Could not change blood group',
                  'Please check your connection and try again.',
                );
              }
            })();
          }}
        />
        <View style={styles.note}>
          <AppIcon name="shield" color={colors.textMuted} size={16} />
          <Text style={[styles.noteText, { color: colors.textMuted }]}>
            Blood group changes take effect immediately for future searches.
          </Text>
        </View>
      </AppCard>
      <AppButton title="Save changes" onPress={onSubmit} loading={isSubmitting} icon="check" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, paddingHorizontal: spacing.xs },
  noteText: { ...typography.caption, flex: 1 },
});
