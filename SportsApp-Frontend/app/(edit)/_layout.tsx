import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppProviders } from '../../providers/AppProviders';
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme } from '@/constants/theme';
import ProtectedRoute from '@/components/ProtectedRoutes';

export default function EditLayout() {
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
            }}
          />
        </SafeAreaView>
      </ProtectedRoute>
    </AppProviders>
  );
}
