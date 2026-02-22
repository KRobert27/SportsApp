import ProtectedRoute from '@/components/ProtectedRoutes';
import { darkTheme, lightTheme } from '@/constants/theme';
import { AppProviders } from '@/providers/AppProviders';
import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';
import { useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function EventLayout() {
  const { colors } = useTheme();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

  return (
    <AppProviders>
      <ProtectedRoute>
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: theme.colors.background,
          }}
        >
          <Stack
            screenOptions={{
              headerShown: false,
              headerStyle: {
                backgroundColor: colors.surface,
              },
              headerTintColor: colors.primary,
              contentStyle: {
                backgroundColor: colors.background,
              },
            }}
          />
        </SafeAreaView>
      </ProtectedRoute>
    </AppProviders>
  );
}
