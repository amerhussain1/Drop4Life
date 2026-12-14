import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { elevation, spacing, typography, useTheme } from '../../theme';
import { AppIcon, type IconName } from '../../components/common/AppIcon';
import { HomeScreen } from '../../screens/home/HomeScreen';
import { SearchTabScreen } from './SearchTabScreen';
import { RequestsScreen } from '../../screens/requests/RequestsScreen';
import { ProfileScreen } from '../../screens/profile/ProfileScreen';
import { useAppMode } from '../../hooks/useAppMode';

const Tab = createBottomTabNavigator();

type TabName = 'Home' | 'Search' | 'Requests' | 'Profile';
type IconProps = { color: string; focused: boolean };

const ICONS: Record<TabName, IconName> = {
  Home: 'home',
  Search: 'search',
  Requests: 'requests',
  Profile: 'profile',
};

/** Stable icon components created at module scope to avoid remounting tabs. */
function makeTabIcon(name: TabName) {
  return function TabIcon({ color, focused }: IconProps) {
    return <AppIcon name={ICONS[name]} color={color} size={22} stroke={focused ? 2.4 : 1.8} />;
  };
}

const HomeIcon = makeTabIcon('Home');
const SearchIcon = makeTabIcon('Search');
const RequestsIcon = makeTabIcon('Requests');
const ProfileIcon = makeTabIcon('Profile');

export function MainTabNavigator() {
  const { isDonor } = useAppMode();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryStrong,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { ...typography.small, marginBottom: spacing.xxs },
        tabBarItemStyle: { paddingVertical: spacing.xs },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          height: 66 + insets.bottom,
          paddingBottom: spacing.xs + insets.bottom,
          paddingTop: spacing.xs,
          ...elevation(colors.shadow, 2),
        },
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Home', tabBarIcon: HomeIcon }}
      />
      <Tab.Screen
        name="Search"
        component={SearchTabScreen}
        navigationKey={isDonor ? 'donor' : 'recipient'}
        options={{
          title: isDonor ? 'Availability' : 'Find Donors',
          tabBarIcon: SearchIcon,
        }}
      />
      <Tab.Screen
        name="Requests"
        component={RequestsScreen}
        options={{ title: 'Requests', tabBarIcon: RequestsIcon }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profile', tabBarIcon: ProfileIcon }}
      />
    </Tab.Navigator>
  );
}
