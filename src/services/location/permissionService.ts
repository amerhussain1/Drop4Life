import { Linking, PermissionsAndroid, Platform } from 'react-native';

export type LocationPermissionOutcome = 'granted' | 'denied' | 'never_ask_again';

/** Explain why location is needed BEFORE the Android runtime dialog. */
export async function requestLocationPermission(): Promise<LocationPermissionOutcome> {
  if (Platform.OS !== 'android') {
    return 'denied';
  }
  const result = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    {
      title: 'Location for nearby donors',
      message:
        'Drop4Life uses your location only to find nearby donors or to show you to nearby recipients. You can turn sharing off at any time.',
      buttonNeutral: 'Ask me later',
      buttonNegative: 'Deny',
      buttonPositive: 'Allow',
    },
  );
  if (result === PermissionsAndroid.RESULTS.GRANTED) {
    return 'granted';
  }
  if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
    return 'never_ask_again';
  }
  return 'denied';
}

export async function openAppSettings(): Promise<void> {
  try {
    await Linking.openSettings();
  } catch {
    // Nothing else can be done from the app when settings cannot be opened.
  }
}

/** Background location is not implemented in v1; this flag stays false. */
export const BACKGROUND_LOCATION_AVAILABLE = false;
