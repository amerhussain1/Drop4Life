import { useMemo, type ReactNode } from 'react';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../theme';
import { AuthNavigator } from './AuthNavigator';
import { OnboardingNavigator } from './OnboardingNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { SplashScreen } from '../../screens/auth/SplashScreen';
import { AvailabilityScreen } from '../../screens/donor/AvailabilityScreen';
import { DonorProfileScreen } from '../../screens/donor/DonorProfileScreen';
import { DonorResultsScreen } from '../../screens/recipient/DonorResultsScreen';
import { SearchFiltersScreen } from '../../screens/recipient/SearchFiltersScreen';
import { CreateRequestScreen } from '../../screens/recipient/CreateRequestScreen';
import { DonorDetailsScreen } from '../../screens/recipient/DonorDetailsScreen';
import { RequestDetailsScreen } from '../../screens/requests/RequestDetailsScreen';
import { RequestHistoryScreen } from '../../screens/requests/RequestHistoryScreen';
import { DonationReviewScreen } from '../../screens/reviews/DonationReviewScreen';
import { EditProfileScreen } from '../../screens/profile/EditProfileScreen';
import { SettingsScreen } from '../../screens/profile/SettingsScreen';
import { HelpScreen } from '../../screens/support/HelpScreen';
import { PrivacyScreen } from '../../screens/support/PrivacyScreen';
import { SafetyScreen } from '../../screens/support/SafetyScreen';
import { ManualLocationScreen } from '../../screens/onboarding/ManualLocationScreen';
import { LocationConfirmScreen } from '../../screens/onboarding/LocationConfirmScreen';
import { GPSSetupScreen } from '../../screens/onboarding/GPSSetupScreen';

const Stack = createNativeStackNavigator();

export function RootNavigator() {
  const { user, profile, loading } = useAuth();
  const { colors, isDark } = useTheme();
  const profileComplete =
    Boolean(profile) &&
    Boolean(profile?.bloodGroup) &&
    Boolean(profile?.username) &&
    Boolean(profile?.displayName) &&
    Boolean(profile?.onboardingCompleted);

  const navigationTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.primary,
      },
    };
  }, [colors, isDark]);

  let screens: ReactNode[];
  if (loading) {
    screens = [<Stack.Screen key="splash" name="Splash" component={SplashScreen} />];
  } else if (!user) {
    screens = [<Stack.Screen key="auth" name="Auth" component={AuthNavigator} />];
  } else if (!profileComplete) {
    screens = [<Stack.Screen key="onboarding" name="Onboarding" component={OnboardingNavigator} />];
  } else {
    screens = [
      <Stack.Screen key="tabs" name="MainTabs" component={MainTabNavigator} />,
      <Stack.Screen key="availability" name="Availability" component={AvailabilityScreen} />,
      <Stack.Screen key="donorprofile" name="DonorProfile" component={DonorProfileScreen} />,
      <Stack.Screen key="results" name="DonorResults" component={DonorResultsScreen} />,
      <Stack.Screen key="filters" name="SearchFilters" component={SearchFiltersScreen} />,
      <Stack.Screen key="create" name="CreateRequest" component={CreateRequestScreen} />,
      <Stack.Screen key="details" name="DonorDetails" component={DonorDetailsScreen} />,
      <Stack.Screen key="request" name="RequestDetails" component={RequestDetailsScreen} />,
      <Stack.Screen key="history" name="RequestHistory" component={RequestHistoryScreen} />,
      <Stack.Screen key="review" name="DonationReview" component={DonationReviewScreen} />,
      <Stack.Screen key="edit" name="EditProfile" component={EditProfileScreen} />,
      <Stack.Screen key="settings" name="Settings" component={SettingsScreen} />,
      <Stack.Screen key="help" name="Help" component={HelpScreen} />,
      <Stack.Screen key="privacy" name="Privacy" component={PrivacyScreen} />,
      <Stack.Screen key="safety" name="Safety" component={SafetyScreen} />,
      <Stack.Screen key="manual-location" name="ManualLocation" component={ManualLocationScreen} />,
      <Stack.Screen key="location-confirm" name="LocationConfirm" component={LocationConfirmScreen} />,
      <Stack.Screen key="gps-setup" name="GPSSetup" component={GPSSetupScreen} />,
    ];
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.background },
        }}>
        {screens}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
