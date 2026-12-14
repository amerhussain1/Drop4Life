import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AuthDivider, GoogleSignInButton } from '../../components/auth/GoogleSignInButton';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppInput } from '../../components/common/AppInput';
import { BloodGroupPicker } from '../../components/common/BloodGroupPicker';
import { ModePicker } from '../../components/common/ModePicker';
import { SafetyNotice } from '../../components/common/SafetyNotice';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { signUpSchema, type SignUpForm } from '../../utils/validation';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

export function SignUpScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { signUp } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    watch,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      displayName: '',
      username: '',
      email: '',
      password: '',
      phoneNumber: '',
      bloodGroup: undefined as unknown as SignUpForm['bloodGroup'],
      currentMode: 'recipient',
    },
  });
  const values = watch();

  const onSubmit = handleSubmit(async input => {
    setServerError(null);
    const result = await signUp({ ...input, username: input.username.toLowerCase() });
    if (!result.user) {
      setServerError(result.message);
      return;
    }
    if (result.needsEmailConfirmation) {
      Alert.alert(
        'Check your email',
        'Confirm your email address, then sign in to finish setting up your profile.',
      );
      navigation.navigate('Login');
    }
  });

  return (
    <Screen>
      <AppHeader
        title="Create account"
        subtitle="One account for both donor and recipient mode"
        eyebrow="GET STARTED"
        showBack
      />
      <GoogleSignInButton />
      <AuthDivider label="or create an account with email" />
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
        <AppInput
          label="Email"
          value={values.email}
          onChangeText={v => setValue('email', v, { shouldValidate: true, shouldDirty: true })}
          error={errors.email?.message}
          keyboardType="email-address"
          autoCapitalize="none"
          icon="bell"
        />
        <AppInput
          label="Password"
          value={values.password}
          onChangeText={v => setValue('password', v, { shouldValidate: true, shouldDirty: true })}
          error={errors.password?.message}
          secureTextEntry
          autoCapitalize="none"
          icon="shield"
        />
        <AppInput
          label="Phone number"
          value={values.phoneNumber}
          onChangeText={v => setValue('phoneNumber', v, { shouldValidate: true, shouldDirty: true })}
          error={errors.phoneNumber?.message}
          keyboardType="phone-pad"
          icon="location"
        />
        <BloodGroupPicker
          value={values.bloodGroup ?? null}
          onChange={group => setValue('bloodGroup', group, { shouldValidate: true, shouldDirty: true })}
        />
        <ModePicker value={values.currentMode} onChange={mode => setValue('currentMode', mode, { shouldValidate: true, shouldDirty: true })} />
      </AppCard>
      <SafetyNotice compact />
      {serverError ? <Text style={[styles.error, { color: colors.error }]}>{serverError}</Text> : null}
      <AppButton title="Create account" onPress={onSubmit} loading={isSubmitting} icon="check" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { ...typography.caption, paddingHorizontal: spacing.xs },
});
