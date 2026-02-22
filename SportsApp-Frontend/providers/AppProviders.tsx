import { ReactNode } from 'react';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar, useColorScheme } from 'react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { ActionSheetProvider } from '@expo/react-native-action-sheet';
import { AuthProvider } from '@/contexts/authContext';
import { LocationProvider } from '@/contexts/locationContext';
import { queryClient } from '@/query/common.query';
import { lightTheme, darkTheme } from '@/constants/theme';

export function AppProviders({ children }: { children: ReactNode }) {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

  return (
    <QueryClientProvider client={queryClient}>
      <ActionSheetProvider>
        <AuthProvider>
          <LocationProvider>
            <PaperProvider theme={theme} settings={{ rippleEffectEnabled: false }}>
              <SafeAreaProvider>
                <StatusBar
                  barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'}
                  backgroundColor={theme.colors.background}
                />
                {children}
              </SafeAreaProvider>
            </PaperProvider>
          </LocationProvider>
        </AuthProvider>
      </ActionSheetProvider>
    </QueryClientProvider>
  );
}
