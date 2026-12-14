import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { elevation, radius, spacing, typography, useTheme } from '../../theme';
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
    const { colors } = useTheme();
    return (
      <View
        style={[
          styles.tabIcon,
          { backgroundColor: focused ? colors.primarySoft : 'transparent' },
        ]}>
        <AppIcon name={ICONS[name]} color={color} size={22} stroke={focused ? 2.4 : 1.8} />
      </View>
    );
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
        tabBarLabelStyle: { ...typography.small, fontWeight: '700', marginTop: 2 },
        tabBarItemStyle: { paddingVertical: spacing.xs, minHeight: 56 },
        tabBarStyle: {
          position: 'absolute',
          left: spacing.lg,
          right: spacing.lg,
          bottom: insets.bottom + spacing.md,
          height: 72,
          borderRadius: 26,
          backgroundColor: colors.surfaceGlass,
          borderWidth: 1,
          borderColor: colors.border,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingBottom: spacing.sm,
          paddingTop: spacing.sm,
          paddingHorizontal: spacing.sm,
          ...elevation(colors.shadow, 3),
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

const styles = StyleSheet.create({
  tabIcon: {
    minWidth: 52,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
