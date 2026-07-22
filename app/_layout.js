import { Stack } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { LogBox } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';

// Keep the native splash screen visible until we manually hide it
SplashScreen.preventAutoHideAsync();
// Ignore specific Expo Go push notification warnings expected in SDK 54
LogBox.ignoreLogs([
  'expo-notifications: Android Push notifications (remote notifications) functionality',
  '`expo-notifications` functionality is not fully supported in Expo Go',
]);

import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from '../src/theme/ThemeContext';
import { TimeFormatProvider } from '../src/utils/useTimeFormat';
import { PrayerTimesProvider } from '../src/utils/PrayerTimesContext';
import '../src/i18n';
import { useFonts, Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { Cairo_400Regular, Cairo_600SemiBold, Cairo_700Bold } from '@expo-google-fonts/cairo';
import CustomSplashScreen from '../src/components/CustomSplashScreen/CustomSplashScreen';
import ErrorBoundary from '../src/components/ErrorBoundary';

import ActiveAzanScreen from '../src/components/ActiveAzanScreen';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Amiri_400Regular,
    Amiri_700Bold,
    Cairo_400Regular,
    Cairo_600SemiBold,
    Cairo_700Bold,
  });

  const [splashIsDone, setSplashIsDone] = useState(false);

  // Hide the native splash the instant our JS tree has mounted,
  // so CustomSplashScreen takes over with no gap/flash in between
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <ErrorBoundary>
      <SafeAreaProvider style={{ flex: 1, backgroundColor: '#1A9B8A' }}>
        <ThemeProvider>
          <TimeFormatProvider>
            <PrayerTimesProvider>
              {fontsLoaded && (
                <>
                  <Stack screenOptions={{ headerShown: false }} />
                  <ActiveAzanScreen />
                </>
              )}

              {!splashIsDone && (
                <CustomSplashScreen
                  isReady={fontsLoaded}
                  onFinish={() => setSplashIsDone(true)}
                />
              )}
            </PrayerTimesProvider>
          </TimeFormatProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
