import { navigationIntegration } from '../src/sentry';
import * as Sentry from '@sentry/react-native';
import { Stack, useNavigationContainerRef, useRouter } from 'expo-router';
import { ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { LogBox } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import * as Linking from 'expo-linking';

// Keep the native splash screen visible until we manually hide it
SplashScreen.preventAutoHideAsync();
// Ignore specific Expo Go push notification warnings expected in SDK 54
LogBox.ignoreLogs([
  'expo-notifications: Android Push notifications (remote notifications) functionality',
  '`expo-notifications` functionality is not fully supported in Expo Go',
  'The objective-c `getSleepTimerProgress',
  'The objective-c `setSleepTimer',
  'The objective-c `sleepWhenActiveTrackReachesEnd',
  'The objective-c `clearSleepTimer',
  'The `getSleepTimerProgress` JS method will not be available.',
  'The `setSleepTimer` JS method will not be available.',
  'The `sleepWhenActiveTrackReachesEnd` JS method will not be available.',
  'The `clearSleepTimer` JS method will not be available.',
  /TrackPlayerModule/,
  /SleepTimer/,
]);

import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme } from '../src/theme/ThemeContext';
import { TimeFormatProvider } from '../src/utils/useTimeFormat';
import { PrayerTimesProvider } from '../src/utils/PrayerTimesContext';
import '../src/i18n';
import { useTranslation } from 'react-i18next';
import { useFonts, Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { Cairo_400Regular, Cairo_600SemiBold, Cairo_700Bold } from '@expo-google-fonts/cairo';
import ErrorBoundary from '../src/components/ErrorBoundary';
import ActiveAzanScreen from '../src/components/ActiveAzanScreen';
import CustomSplashScreen from '../src/components/CustomSplashScreen/CustomSplashScreen';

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
import { GlobalAudioProvider } from '../src/utils/GlobalAudioContext';
import GlobalMiniPlayer from '../src/components/GlobalMiniPlayer/GlobalMiniPlayer';

/**
 * Inner navigator that lives inside ThemeProvider so it can call useTheme()
 * and build a React Navigation theme. This tells the native iOS UITabBar /
 * navigation chrome the correct background colour BEFORE React renders,
 * eliminating the white flash when switching tabs in dark mode.
 */
function ThemedNavigator({ showSplash, onSplashFinish, fontsLoaded }) {
  const { colors, isDark } = useTheme();

  const navigationTheme = useMemo(() => ({
    dark: isDark,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border || colors.divider,
      notification: colors.accent || colors.primary,
    },
    fonts: {
      regular: { fontFamily: 'System', fontWeight: '400' },
      medium:  { fontFamily: 'System', fontWeight: '500' },
      bold:    { fontFamily: 'System', fontWeight: '700' },
      heavy:   { fontFamily: 'System', fontWeight: '900' },
    },
  }), [isDark, colors]);

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <Stack screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'fade',
      }} />
      <WidgetDeepLinkHandler />
      <ActiveAzanScreen />
      {showSplash && (
        <CustomSplashScreen
          isReady={fontsLoaded}
          onFinish={onSplashFinish}
        />
      )}
    </NavigationThemeProvider>
  );
}

function RootLayout() {
  const navigationRef = useNavigationContainerRef();

  useEffect(() => {
    if (navigationRef) {
      navigationIntegration.registerNavigationContainer(navigationRef);
    }
  }, [navigationRef]);

  const [fontsLoaded] = useFonts({
    Amiri_400Regular,
    Amiri_700Bold,
    Cairo_400Regular,
    Cairo_600SemiBold,
    Cairo_700Bold,
  });

  // Controls whether the custom Lottie splash is still visible
  const [showSplash, setShowSplash] = useState(true);

  // Hide the native static splash as soon as fonts are ready,
  // the custom Lottie splash takes over from there.
  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary>
        <SafeAreaProvider style={{ flex: 1, backgroundColor: '#121220' }}>
          <ThemeProvider>
            <TimeFormatProvider>
              <PrayerTimesProvider>
                <QuranPlayerProvider>
                  <GlobalAudioProvider>
                    <ThemedNavigator
                      showSplash={showSplash}
                      onSplashFinish={handleSplashFinish}
                      fontsLoaded={fontsLoaded}
                    />
                    <GlobalMiniPlayer />
                  </GlobalAudioProvider>
                </QuranPlayerProvider>
              </PrayerTimesProvider>
            </TimeFormatProvider>
          </ThemeProvider>
        </SafeAreaProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}

export default Sentry.wrap(RootLayout);
