import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AuthUser, ProfileUpdate, UserProfile } from '../../types/user';
import type { SavedLocation } from '../../types/donor';
import type {
  BloodRequest,
  ContactRequest,
  DailyExclusion,
  DonationReview,
} from '../../types/request';

const STORAGE_KEY = 'drop4life.demo.v1';

export interface DemoState {
  user: AuthUser | null;
  profile: UserProfile | null;
  location: SavedLocation | null;
  requests: BloodRequest[];
  contactRequests: ContactRequest[];
  exclusions: DailyExclusion[];
  reviews: DonationReview[];
}

const emptyState: DemoState = {
  user: null,
  profile: null,
  location: null,
  requests: [],
  contactRequests: [],
  exclusions: [],
  reviews: [],
};

export async function readDemoState(): Promise<DemoState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...emptyState };
    }
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    return { ...emptyState, ...parsed };
  } catch {
    return { ...emptyState };
  }
}

export async function writeDemoState(
  updater: (current: DemoState) => DemoState,
): Promise<DemoState> {
  const next = updater(await readDemoState());
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export async function patchDemoProfile(
  patch: ProfileUpdate,
): Promise<UserProfile | null> {
  const next = await writeDemoState(current => ({
    ...current,
    profile: current.profile
      ? {
          ...current.profile,
          ...patch,
          updatedAt: new Date().toISOString(),
        }
      : null,
  }));
  return next.profile;
}

export async function clearDemoSession(): Promise<void> {
  await writeDemoState(current => ({ ...current, user: null }));
}
