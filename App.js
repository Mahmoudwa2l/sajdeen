import React, { useEffect, useState } from 'react';
import { LogBox } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import CustomSplashScreen from './src/components/CustomSplashScreen/CustomSplashScreen';
import ErrorBoundary from './src/components/ErrorBoundary';

// Ignore specific Expo Go push notification warnings expected in SDK 54
LogBox.ignoreLogs([
  'expo-notifications: Android Push notifications (remote notifications) functionality',
  '`expo-notifications` functionality is not fully supported in Expo Go',
]);

import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from './src/theme/ThemeContext';
import { TimeFormatProvider } from './src/utils/useTimeFormat';
import { PrayerTimesProvider } from './src/utils/PrayerTimesContext';
import BottomTabs from './src/navigation/BottomTabs';
import './src/i18n';
import { useFonts, Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { Cairo_400Regular, Cairo_600SemiBold, Cairo_700Bold } from '@expo-google-fonts/cairo';


export default function App() {
  const [fontsLoaded] = useFonts({
    Amiri_400Regular,
    Amiri_700Bold,
    Cairo_400Regular,
    Cairo_600SemiBold,
    Cairo_700Bold,
  });

  const [splashIsDone, setSplashIsDone] = useState(false);

  useEffect(() => {
    // Other startup logic can go here
  }, []);

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <ThemeProvider>
          <TimeFormatProvider>
            <PrayerTimesProvider>
              <NavigationContainer>
                <BottomTabs />
              </NavigationContainer>
              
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
