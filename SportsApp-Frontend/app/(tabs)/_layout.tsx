import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from 'react-native-paper';
import ProtectedRoute from '@/components/ProtectedRoutes';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme } from '@/constants/theme';

export default function TabLayout() {
  const { colors } = useTheme();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
      }}
    >
      <ProtectedRoute>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: 'orange',
            tabBarInactiveTintColor: 'grey',
            tabBarStyle: {
              backgroundColor: colors.background,
              height: 60,
              paddingBottom: 10,
              borderTopWidth: 1,
              borderTopColor: 'grey',
              paddingTop: 10,
              paddingHorizontal: 5,
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
            },
          }}
        >
          <Tabs.Screen
            name="home"
            options={{
              title: 'Events',
              tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
            }}
          />
          <Tabs.Screen
            name="joined-events"
            options={{
              title: 'Joined',
              tabBarIcon: ({ color, size }) => <Ionicons name="calendar" size={size} color={color} />,
            }}
          />
          <Tabs.Screen
            name="create"
            options={{
              title: 'Create',
              tabBarIcon: ({ color, size }) => <Ionicons name="add-circle" size={size} color={color} />,
            }}
          />
          <Tabs.Screen
            name="my-events"
            options={{
              title: 'My Events',
              tabBarIcon: ({ color, size }) => <Ionicons name="list" size={size} color={color} />,
            }}
          />

          <Tabs.Screen
            name="profile"
            options={{
              title: 'Profile',
              tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} />,
            }}
          />
        </Tabs>
      </ProtectedRoute>
    </SafeAreaView>
  );
}
