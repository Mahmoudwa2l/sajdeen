import React, { useState, useRef } from 'react';
import { ScrollView, StatusBar, View, Dimensions, Animated, TouchableOpacity, Text, Platform } from 'react-native';
import { styles } from './HomeScreen.styles';
import { useTheme } from '../../theme/ThemeContext';
import PrayerHeader from '../../components/PrayerHeader';
import PrayerTimesRow from '../../components/PrayerTimesRow';
import LastReadCard from '../../components/LastReadCard';
import QuickActions from '../../components/QuickActions';
import VerseOfTheDay from '../../components/VerseOfTheDay';
import DailyPrayerLog from '../../components/DailyPrayerLog';
import KhatmaCard from '../../components/KhatmaCard';
import DailyActivity from '../../components/DailyActivity';

import useSharedPrayerTimes from '../../utils/PrayerTimesContext';
import SurahScreen from '../SurahScreen';
import useChapters from '../../hooks/useChapters';
import { getLastRead } from '../../services/quranStorage';
import FloatingAzkarPrompt from '../../components/FloatingAzkarPrompt';
import * as Notifications from 'expo-notifications';
import { getNotifSettings } from '../../services/notificationService';

const HomeScreen = () => {
  const { colors } = useTheme();
  const { prayerTimes, locationName, error: locationError } = useSharedPrayerTimes();
  const { allChapters } = useChapters();

  // For "Continue reading" from LastReadCard
  const [continueSurahId, setContinueSurahId] = useState(null);
  const [continueAyahNumber, setContinueAyahNumber] = useState(null);

  const [azkarPrompt, setAzkarPrompt] = useState(null);

  const handleContinue = async () => {
    const lastRead = await getLastRead();
    // Default to Surah 1 if nothing was ever read
    setContinueAyahNumber(lastRead?.ayahNumber ?? 1);
    setContinueSurahId(lastRead?.surahId ?? 1);
  };



  const scrollY = useRef(new Animated.Value(0)).current;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar translucent barStyle="light-content" backgroundColor="transparent" />

      {/* Notch filler to prevent white flash on mount */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 300, backgroundColor: colors.primary }} />

      <Animated.ScrollView
        style={[styles.container, { backgroundColor: 'transparent' }]}
        showsVerticalScrollIndicator={false}
        bounces={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        {/* ── Header – kept visually fixed via translateY ── */}
        <Animated.View style={{ transform: [{ translateY: scrollY }], zIndex: 0, elevation: 0 }}>
          <PrayerHeader prayerTimes={prayerTimes} locationName={locationName} locationError={locationError}>
            <PrayerTimesRow prayerTimes={prayerTimes} />
          </PrayerHeader>
        </Animated.View>

        {/* Solid content sheet that scrolls up over the header */}
        <View style={[
          styles.content,
          {
            backgroundColor: colors.background,
            minHeight: Dimensions.get('window').height,
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            paddingTop: 24,
            marginTop: -80, // Override the -24, pull it higher to overlap the header more
            elevation: 10, // Ensure it renders above on Android
          }
        ]}>


          <LastReadCard onContinue={handleContinue} />
          <QuickActions />
          <DailyPrayerLog prayerTimes={prayerTimes} onAzkarPrompt={setAzkarPrompt} />
          <VerseOfTheDay />

          <DailyActivity />
          <KhatmaCard />
        </View>
      </Animated.ScrollView>

      {/* Floating draggable Azkar Prompt */}
      {azkarPrompt && (
        <FloatingAzkarPrompt
          type={azkarPrompt}
          onClose={() => setAzkarPrompt(null)}
        />
      )}

      {/* Continue-reading modal — only mount when needed */}
      {continueSurahId !== null && (
        <SurahScreen
          visible={true}
          surahNumber={continueSurahId}
          initialAyahNumber={continueAyahNumber}
          allChapters={allChapters}
          onClose={() => {
            setContinueSurahId(null);
            setContinueAyahNumber(null);
          }}
          onNavigate={(num) => {
            setContinueAyahNumber(null);
            setContinueSurahId(num);
          }}
        />
      )}
    </View>
  );
};


export default HomeScreen;
