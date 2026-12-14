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
import { Screen } from '../../components/common/Screen';
import { useAuth } from '../../hooks/useAuth';
import { loginSchema, type LoginForm } from '../../utils/validation';
import type { AppNavigation } from '../../app/navigation/navigationTypes';
import { spacing, typography, useTheme } from '../../theme';

export function LoginScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<AppNavigation>();
  const { signIn } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    watch,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const email = watch('email');
  const password = watch('password');

  const onSubmit = handleSubmit(async values => {
    setServerError(null);
    const result = await signIn(values.email, values.password);
    if (!result.user) {
      setServerError(result.message);
      return;
    }
    if (result.needsEmailConfirmation) {
      Alert.alert('Check your email', 'Confirm your email address before signing in.');
    }
  });

  return (
    <Screen>
      <AppHeader title="Sign in" subtitle="Welcome back to Drop4Life" eyebrow="WELCOME BACK" showBack />
      <GoogleSignInButton />
      <AuthDivider label="or sign in with email" />
      <AppCard>
        <AppInput
          label="Email"
          value={email}
          onChangeText={v => setValue('email', v, { shouldValidate: true, shouldDirty: true })}
          error={errors.email?.message}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          icon="sparkle"
        />
        <AppInput
          label="Password"
          value={password}
          onChangeText={v => setValue('password', v, { shouldValidate: true, shouldDirty: true })}
          error={errors.password?.message}
          secureTextEntry
          autoCapitalize="none"
          icon="shield"
        />
        {serverError ? <Text style={[styles.error, { color: colors.error }]}>{serverError}</Text> : null}
        <AppButton title="Sign in" onPress={onSubmit} loading={isSubmitting} icon="arrow" />
      </AppCard>
      <Text
        style={[styles.link, { color: colors.primaryStrong }]}
        accessibilityRole="link"
        onPress={() => navigation.navigate('ForgotPassword')}>
        Forgot password?
      </Text>
      <Text
        style={[styles.link, { color: colors.primaryStrong }]}
        accessibilityRole="link"
        onPress={() => navigation.navigate('SignUp')}>
        New here? Create an account
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { ...typography.caption, marginBottom: spacing.md },
  link: { ...typography.bodyStrong, marginTop: spacing.sm, textAlign: 'center', paddingVertical: spacing.md },
});
