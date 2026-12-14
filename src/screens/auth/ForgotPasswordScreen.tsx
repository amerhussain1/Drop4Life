import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AppButton } from '../../components/common/AppButton';
import { AppCard } from '../../components/common/AppCard';
import { AppHeader } from '../../components/common/AppHeader';
import { AppInput } from '../../components/common/AppInput';
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { forgotPasswordSchema } from '../../utils/validation';
import { spacing, typography, useTheme } from '../../theme';

type Form = { email: string };

export function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const { resetPassword } = useAuth();
  const [message, setMessage] = useState<string | null>(null);
  const {
    watch,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });
  const email = watch('email');

  const onSubmit = handleSubmit(async values => {
    const result = await resetPassword(values.email);
    setMessage(result.message);
    if (result.ok) {
      Alert.alert('Password reset', result.message);
    }
  });

  return (
    <Screen>
      <AppHeader
        title="Reset password"
        subtitle="We will email you a secure reset link"
        eyebrow="ACCOUNT RECOVERY"
        showBack
      />
      <AppCard>
        <AppInput
          label="Email"
          value={email}
          onChangeText={v => setValue('email', v, { shouldValidate: true, shouldDirty: true })}
          error={errors.email?.message}
          keyboardType="email-address"
          autoCapitalize="none"
          icon="bell"
        />
        {message ? <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text> : null}
        <AppButton title="Send reset link" onPress={onSubmit} loading={isSubmitting} icon="arrow" />
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  message: { ...typography.caption, paddingHorizontal: spacing.xs },
});
