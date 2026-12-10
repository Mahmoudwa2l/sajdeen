import React, { useState, useRef, useEffect } from 'react';
import { ScrollView, StatusBar, View, Dimensions, Animated, TouchableOpacity, Text, Platform, AppState, Linking } from 'react-native';
import { styles } from './HomeScreen.styles';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import PermissionGuideModal from '../../components/PermissionGuideModal';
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
import DuaStoryModal from '../../components/DuaStoryModal';
import duasData from '../../data/duasData';
import { getPrayerStatus } from '../../utils/prayerUtils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HomeScreen = () => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const { prayerTimes, locationName, error: locationError } = useSharedPrayerTimes();
  const { allChapters } = useChapters();

  // For "Continue reading" from LastReadCard
  const [continueSurahId, setContinueSurahId] = useState(null);
  const [continueAyahNumber, setContinueAyahNumber] = useState(null);

  const [azkarPrompt, setAzkarPrompt] = useState(null);
  const [azkarStoryType, setAzkarStoryType] = useState(null);
  const insets = useSafeAreaInsets();

  const status = prayerTimes ? getPrayerStatus(prayerTimes) : null;
  const isNight = status?.currentIdx === 5; // 5 is Isha
  const isMorning = status?.currentIdx === 0; // 0 is Fajr

  /* Location permission state */
  const [locDenied, setLocDenied] = useState(false);
  const [locDismissed, setLocDismissed] = useState(false);
  const [guideVisible, setGuideVisible] = useState(false);
  const appState = useRef(AppState.currentState);

  const checkLocPermission = async () => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      setLocDenied(status !== 'granted');
    } catch (e) {}
  };

  useEffect(() => {
    checkLocPermission();
    const sub = AppState.addEventListener('change', (nextState) => {
      if (appState.current.match(/inactive|background/) && nextState === 'active') {
        checkLocPermission();
      }
      appState.current = nextState;
    });
    return () => sub.remove();
  }, []);

  const handleEnableLocation = async () => {
    const { status, canAskAgain } = await Location.getForegroundPermissionsAsync();
    if (status === 'denied' && !canAskAgain) {
      setGuideVisible(true);
    } else {
      const { status: newStatus } = await Location.requestForegroundPermissionsAsync();
      setLocDenied(newStatus !== 'granted');
    }
  };

  const handleContinue = async () => {
    const lastRead = await getLastRead();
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

          {/* Location permission reminder */}
          {locDenied && !locDismissed && (
            <View style={{
              flexDirection: isRTL ? 'row-reverse' : 'row',
              alignItems: 'center',
              backgroundColor: colors.surface,
              borderRadius: 20,
              padding: 14,
              marginBottom: 14,
              gap: 12,
              borderWidth: 1,
              borderColor: colors.primary + '30',
              shadowColor: colors.cardShadow,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.08,
              shadowRadius: 10,
              elevation: 3,
            }}>
              <View style={{
                width: 42, height: 42, borderRadius: 14,
                backgroundColor: colors.primary + '18',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Ionicons name="location-outline" size={22} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{
                  fontSize: 13, fontWeight: '700', color: colors.text,
                  textAlign: isRTL ? 'right' : 'left',
                }}>
                  {t('locDisabledTitle', { defaultValue: 'Location Disabled' })}
                </Text>
                <Text style={{
                  fontSize: 11, color: colors.textSecondary, marginTop: 2,
                  textAlign: isRTL ? 'right' : 'left',
                }}>
                  {t('locDisabledMsg', { defaultValue: 'Enable location for accurate prayer times for your area.' })}
                </Text>
              </View>
              <View style={{ alignItems: 'center', gap: 6 }}>
                <TouchableOpacity
                  onPress={handleEnableLocation}
                  style={{
                    backgroundColor: colors.primary,
                    borderRadius: 12,
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#FFF' }}>
                    {t('enableLoc', { defaultValue: 'Enable' })}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setLocDismissed(true)} activeOpacity={0.6}>
                  <Text style={{ fontSize: 10, color: colors.textSecondary }}>
                    {t('dismiss', { defaultValue: 'Dismiss' })}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}


          {(isNight || isMorning) && (
            <TouchableOpacity 
              style={[
                styles.nightReminder, 
                { 
                  backgroundColor: colors.primary,
                  borderColor: colors.primary,
                  flexDirection: isRTL ? 'row-reverse' : 'row',
                  marginBottom: 16,
                }
              ]}
              onPress={() => setAzkarStoryType(isNight ? 'sleeping' : 'morning')}
              activeOpacity={0.8}
            >
              <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 10 }}>
                <Ionicons name={isNight ? "moon" : "partly-sunny"} size={18} color="#FFF" />
                <Text style={[styles.nightReminderTitle, { color: '#FFF' }]}>
                  {isRTL 
                    ? (isNight ? 'أذكار النوم' : 'أذكار الصباح')
                    : (isNight ? 'Sleeping Azkar' : 'Morning Azkar')}
                </Text>
              </View>
              <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={20} color="rgba(255,255,255,0.8)" />
            </TouchableOpacity>
          )}

          <LastReadCard onContinue={handleContinue} />
          <QuickActions />
          <DailyPrayerLog 
            prayerTimes={prayerTimes} 
            onAzkarPrompt={setAzkarPrompt} 
            onPlayAfterPrayers={() => setAzkarStoryType('after_prayers')} 
          />
          <VerseOfTheDay />

          <DailyActivity />
          <KhatmaCard />
        </View>
      </Animated.ScrollView>

      {/* Floating draggable Azkar Prompt */}
      {azkarPrompt && (
        <FloatingAzkarPrompt
          type={azkarPrompt}
          onPlay={() => {
            setAzkarStoryType('after_prayers');
            setAzkarPrompt(null);
          }}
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

      {/* Permission guide modal */}
      <PermissionGuideModal visible={guideVisible} type="location" onClose={() => setGuideVisible(false)} />

      {/* Azkar Story Modal */}
      <DuaStoryModal
        visible={!!azkarStoryType}
        duas={azkarStoryType ? (duasData[azkarStoryType] || []) : []}
        categoryTitle={
          isRTL 
            ? (azkarStoryType === 'sleeping' 
                ? 'أذكار النوم' 
                : (azkarStoryType === 'after_prayers' ? 'أذكار بعد الصلاة' : 'أذكار الصباح')) 
            : (azkarStoryType === 'sleeping' 
                ? 'Sleeping Azkar' 
                : (azkarStoryType === 'after_prayers' ? 'After Prayer Duas' : 'Morning Azkar'))
        }
        categoryColor={
          azkarStoryType === 'sleeping' 
            ? "#6366F1" 
            : (azkarStoryType === 'after_prayers' ? "#4F46E5" : "#F59E0B")
        }
        onClose={() => setAzkarStoryType(null)}
      />
    </View>
  );
};


export default HomeScreen;
