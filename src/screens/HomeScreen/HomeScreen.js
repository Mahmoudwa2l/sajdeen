import React, { useState } from 'react';
import { ScrollView, StatusBar, View } from 'react-native';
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
import MakkahLiveCard from '../../components/MakkahLiveCard';
import useSharedPrayerTimes from '../../utils/PrayerTimesContext';
import SurahScreen from '../SurahScreen';
import useChapters from '../../hooks/useChapters';
import { getLastRead } from '../../services/quranStorage';
import FloatingAzkarPrompt from '../../components/FloatingAzkarPrompt';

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

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={colors.headerGradientStart} />
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <PrayerHeader prayerTimes={prayerTimes} locationName={locationName} locationError={locationError}>
          <PrayerTimesRow prayerTimes={prayerTimes} />
        </PrayerHeader>

        <View style={styles.content}>
          <LastReadCard onContinue={handleContinue} />
          <QuickActions />
          <DailyPrayerLog prayerTimes={prayerTimes} onAzkarPrompt={setAzkarPrompt} />
          <VerseOfTheDay />
          <MakkahLiveCard />
          <DailyActivity />
          <KhatmaCard />
        </View>
      </ScrollView>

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
    </>
  );
};


export default HomeScreen;
