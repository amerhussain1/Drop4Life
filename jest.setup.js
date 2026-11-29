/* eslint-env jest */
// Native modules are not linked in Jest; stub the ones reached by module import.
jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: {
    configure: jest.fn(),
    hasPlayServices: jest.fn(async () => true),
    signIn: jest.fn(async () => ({ type: 'cancelled', data: null })),
    signInSilently: jest.fn(async () => ({ type: 'noSavedCredentialFound', data: null })),
    signOut: jest.fn(async () => null),
    getCurrentUser: jest.fn(() => null),
  },
  statusCodes: {
    SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED',
    IN_PROGRESS: 'IN_PROGRESS',
    PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE',
  },
}));
jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map();
  const storage = {
    getItem: jest.fn(async key => store.get(key) ?? null),
    setItem: jest.fn(async (key, value) => {
      store.set(key, value);
    }),
    removeItem: jest.fn(async key => {
      store.delete(key);
    }),
    clear: jest.fn(async () => {
      store.clear();
    }),
    getAllKeys: jest.fn(async () => [...store.keys()]),
    multiGet: jest.fn(async keys => keys.map(key => [key, store.get(key) ?? null])),
    multiSet: jest.fn(async entries => {
      entries.forEach(([key, value]) => store.set(key, value));
    }),
    multiRemove: jest.fn(async keys => {
      keys.forEach(key => store.delete(key));
    }),
    mergeItem: jest.fn(async () => {}),
  };
  return { __esModule: true, default: storage, ...storage };
});
jest.mock('@react-native-community/geolocation', () => ({
  getCurrentPosition: jest.fn(),
  watchPosition: jest.fn(),
  clearWatch: jest.fn(),
  setRNConfiguration: jest.fn(),
}));
