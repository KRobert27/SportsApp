import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme } from '@/constants/theme';
import { AppProviders } from '@/providers/AppProviders';
import ProtectedRoute from '@/components/ProtectedRoutes';

export default function UserLayout() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

  return (
    <AppProviders>
      <ProtectedRoute>
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: theme.colors.background },
            }}
          />
        </SafeAreaView>
      </ProtectedRoute>
    </AppProviders>
  );
}
