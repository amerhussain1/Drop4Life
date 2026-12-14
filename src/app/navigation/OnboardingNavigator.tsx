import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../../hooks/useAuth';
import { BloodGroupScreen } from '../../screens/onboarding/BloodGroupScreen';
import { GPSSetupScreen } from '../../screens/onboarding/GPSSetupScreen';
import { LocationConfirmScreen } from '../../screens/onboarding/LocationConfirmScreen';
import { LocationIntroScreen } from '../../screens/onboarding/LocationIntroScreen';
import { ManualLocationScreen } from '../../screens/onboarding/ManualLocationScreen';
import { ProfileSetupScreen } from '../../screens/onboarding/ProfileSetupScreen';

const Stack = createNativeStackNavigator();

export function OnboardingNavigator() {
  const { profile } = useAuth();
  const initialRouteName =
    !profile?.displayName || !profile?.username
      ? 'ProfileSetup'
      : !profile?.bloodGroup
        ? 'BloodGroup'
        : 'LocationIntro';
  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
      <Stack.Screen name="BloodGroup" component={BloodGroupScreen} />
      <Stack.Screen name="LocationIntro" component={LocationIntroScreen} />
      <Stack.Screen name="GPSSetup" component={GPSSetupScreen} />
      <Stack.Screen name="ManualLocation" component={ManualLocationScreen} />
      <Stack.Screen name="LocationConfirm" component={LocationConfirmScreen} />
    </Stack.Navigator>
  );
}
