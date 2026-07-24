import { Stack, useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { LogBox } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import * as Linking from 'expo-linking';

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
import ErrorBoundary from '../src/components/ErrorBoundary';
import ActiveAzanScreen from '../src/components/ActiveAzanScreen';

/**
 * Handles deep links from iOS WidgetKit / Android RemoteViews.
 * e.g. sajdeen://prayer -> /prayer tab
 *      sajdeen://continue-reading / sajdeen://khatma -> /quran tab
 *      sajdeen://streak -> /profile tab
 */
function WidgetDeepLinkHandler() {
  const url = Linking.useURL();
  const router = useRouter();

  useEffect(() => {
    if (!url) return;
    try {
      const parsed = Linking.parse(url);
      const target = (parsed.hostname || parsed.path || '').toLowerCase().replace(/^\//, '');

      if (target === 'prayer' || target === 'prayers') {
        router.replace('/prayer');
      } else if (target === 'continue-reading' || target === 'quran' || target === 'khatma') {
        router.replace('/quran');
      } else if (target === 'streak' || target === 'profile') {
        router.replace('/profile');
      }
    } catch (e) {
      console.warn('[DeepLink] Widget routing error:', e);
    }
  }, [url, router]);

  return null;
}

import { QuranPlayerProvider } from '../src/utils/QuranPlayerContext';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Amiri_400Regular,
    Amiri_700Bold,
    Cairo_400Regular,
    Cairo_600SemiBold,
    Cairo_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <ErrorBoundary>
      <SafeAreaProvider style={{ flex: 1, backgroundColor: '#1A9B8A' }}>
        <ThemeProvider>
          <TimeFormatProvider>
            <PrayerTimesProvider>
              <QuranPlayerProvider>
                <Stack screenOptions={{ headerShown: false }} />
                <WidgetDeepLinkHandler />
                <ActiveAzanScreen />
              </QuranPlayerProvider>
            </PrayerTimesProvider>
          </TimeFormatProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
