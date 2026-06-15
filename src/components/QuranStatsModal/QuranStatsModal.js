import React, { useRef, useEffect, useState } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  StatusBar, Animated, Dimensions, TouchableWithoutFeedback
} from 'react-native';
import { PanGestureHandler, State, ScrollView as GHScrollView, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles } from './QuranStatsModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getBookmarks, getLastRead, getCachedChapters } from '../../services/quranStorage';

/* ── Arabic font helpers ── */
const arBold = { fontFamily: 'Cairo_700Bold' };
const arSemi = { fontFamily: 'Cairo_600SemiBold' };
const arReg  = { fontFamily: 'Cairo_400Regular' };

const DAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAYS_AR = ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];

/* ── Storage keys used across the app ── */
const PRAYER_LOG_KEY = '@sajdeen_prayer_log';
const STREAK_KEY     = '@sajdeen_streak';
const KHATMA_KEY     = '@sajdeen_khatma';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

/* ── Helper: get date key ── */
const getDateKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/* ── Load real stats from AsyncStorage ── */
async function loadRealStats() {
  const stats = {
    streak: 0,
    pagesRead: 0,
    completedSurahs: 0,
    totalJuz: 30,
    completedJuz: 0,
    khatmaProgress: 0,
    bookmarkCount: 0,
    lastReadSurah: '',
    lastReadSurahAr: '',
    pagesRemaining: 604,
    weeklyData: [0, 0, 0, 0, 0, 0, 0],
    totalPrayersLogged: 0,
  };

  try {
    // 1. Prayer streak
    const streakRaw = await AsyncStorage.getItem(STREAK_KEY);
    if (streakRaw) stats.streak = JSON.parse(streakRaw) || 0;

    // 2. Prayer log — count total prayers logged + build weekly activity
    const logRaw = await AsyncStorage.getItem(PRAYER_LOG_KEY);
    if (logRaw) {
      const allLogs = JSON.parse(logRaw);
      // Count total prayers ever logged
      let total = 0;
      Object.values(allLogs).forEach(dayLog => {
        Object.values(dayLog).forEach(v => { if (v) total++; });
      });
      stats.totalPrayersLogged = total;

      // Build weekly data (prayers logged per day for last 7 days)
      const today = new Date();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const key = getDateKey(d);
        const dayLog = allLogs[key] || {};
        const count = Object.values(dayLog).filter(Boolean).length;
        const dayOfWeek = d.getDay();
        stats.weeklyData[dayOfWeek] = count;
      }
    }

    // 3. Khatma progress
    const khatmaRaw = await AsyncStorage.getItem(KHATMA_KEY);
    if (khatmaRaw) {
      const khatma = JSON.parse(khatmaRaw);
      if (khatma && khatma.totalPages > 0) {
        stats.pagesRead = khatma.pagesRead || 0;
        stats.pagesRemaining = khatma.totalPages - stats.pagesRead;
        stats.khatmaProgress = stats.pagesRead / khatma.totalPages;
        stats.completedJuz = Math.floor(stats.khatmaProgress * 30);
      }
    }

    // 4. Bookmarks
    const bookmarks = await getBookmarks();
    stats.bookmarkCount = bookmarks?.length || 0;
    // Count unique surahs from bookmarks
    const surahSet = new Set(bookmarks?.map(b => b.surahId) || []);
    stats.completedSurahs = surahSet.size;

    // 5. Last read
    const lastRead = await getLastRead();
    if (lastRead) {
      stats.lastReadSurah = lastRead.surahName || '';
      // Try to get Arabic name from cached chapters
      const chapters = await getCachedChapters();
      if (chapters && lastRead.surahId) {
        const list = Array.isArray(chapters) ? chapters : (chapters.data || []);
        const ch = list.find(c => c.number === lastRead.surahId);
        if (ch) {
          stats.lastReadSurah = ch.name || lastRead.surahName || '';
          stats.lastReadSurahAr = ch.arabicName || '';
        }
      }
    }
  } catch (e) {
    console.warn('[QuranStats] Error loading stats:', e.message);
  }

  return stats;
}

/* ══════════════════════════════════════
   QuranStatsModal
   ══════════════════════════════════════ */
const QuranStatsModal = ({ visible, onClose }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const [stats, setStats] = useState(null);

  const [isAtTop, setIsAtTop] = useState(true);
  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const panRef = useRef(null);
  const scrollRef = useRef(null);
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const isDismissing = useRef(false);
  const scrollOffsetY = useRef(0);

  useEffect(() => {
    if (visible) {
      isDismissing.current = false;
      panY.setValue(SCREEN_HEIGHT);
      
      loadRealStats().then(data => {
        setStats(data);
        fadeAnim.setValue(0);
        progressAnim.setValue(0);
        
        Animated.parallel([
          Animated.spring(panY, {
            toValue: 0,
            damping: 28,
            stiffness: 300,
            mass: 1,
            useNativeDriver: true,
          }),
          Animated.timing(backdropAnim, {
            toValue: 1,
            duration: 350,
            useNativeDriver: true,
          }),
          Animated.timing(fadeAnim, {
            toValue: 1, duration: 500, useNativeDriver: true,
          }),
          Animated.timing(progressAnim, {
            toValue: data.khatmaProgress, duration: 1200, delay: 400, useNativeDriver: false,
          })
        ]).start();
      });
    }
  }, [visible]);

  const dismissSheet = React.useCallback(() => {
    if (isDismissing.current) return;
    isDismissing.current = true;
    Animated.parallel([
      Animated.spring(panY, {
        toValue: SCREEN_HEIGHT,
        damping: 30,
        stiffness: 250,
        mass: 1,
        overshootClamping: true,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  }, [onClose]);

  const dismissRef = useRef(dismissSheet);
  dismissRef.current = dismissSheet;

  const onGestureEvent = (e) => {
    const { translationY } = e.nativeEvent;
    if (translationY > 0) {
      panY.setValue(translationY);
    }
  };

  const onHandlerStateChange = (e) => {
    if (e.nativeEvent.oldState === State.ACTIVE) {
      const { translationY, velocityY } = e.nativeEvent;
      if (translationY > DISMISS_THRESHOLD || velocityY > 500) {
        dismissRef.current();
      } else {
        Animated.spring(panY, {
          toValue: 0,
          damping: 22,
          stiffness: 400,
          mass: 0.8,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  const sheetOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT * 0.6],
    outputRange: [1, 0.92],
    extrapolate: 'clamp',
  });
  const sheetScale = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT],
    outputRange: [1, 0.95],
    extrapolate: 'clamp',
  });
  const borderRadius = panY.interpolate({
    inputRange: [0, 60],
    outputRange: [0, 24], // Start flat, become rounded on swipe
    extrapolate: 'clamp',
  });
  const backdropDragOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const backdropOpacity = Animated.multiply(backdropAnim, backdropDragOpacity);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1], outputRange: ['0%', '100%'],
  });

  if (!stats) {
    // Still loading or not visible
    return (
      <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
        <StatusBar barStyle="light-content" />
        <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={{ color: colors.textSecondary }}>{t('loading') || 'Loading...'}</Text>
        </View>
      </Modal>
    );
  }

  const days = isRTL ? DAYS_AR : DAYS_EN;
  const maxBar = Math.max(...stats.weeklyData, 1);
  const bgSubtle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';
  const borderSubtle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
  const PRIMARY = colors.primary;

  const weekTotal = stats.weeklyData.reduce((a, b) => a + b, 0);

  return (
    <Modal visible={visible} transparent={true} animationType="none" statusBarTranslucent={true} onRequestClose={dismissSheet}>
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: 'transparent' }}>
        <Animated.View style={[styles.container, { opacity: backdropOpacity, backgroundColor: colors.background, position: 'absolute', width: '100%', height: '100%' }]} />
        <PanGestureHandler
          ref={panRef}
          enabled={isAtTop}
          simultaneousHandlers={scrollRef}
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={onHandlerStateChange}
          activeOffsetY={[-10, 10]}
        >
          <Animated.View
            style={[
              styles.container,
              { 
                backgroundColor: colors.background,
                opacity: sheetOpacity,
                transform: [{ translateY: panY }, { scale: sheetScale }],
                borderTopLeftRadius: borderRadius,
                borderTopRightRadius: borderRadius,
                overflow: 'hidden'
              }
            ]}
          >
            <StatusBar barStyle="light-content" />
            <GHScrollView 
              ref={scrollRef}
              simultaneousHandlers={panRef}
              bounces={false} 
              showsVerticalScrollIndicator={false}
              overScrollMode="never"
              onScroll={(e) => { 
                const y = e.nativeEvent.contentOffset.y;
                scrollOffsetY.current = y; 
                if (y <= 3 && !isAtTop) setIsAtTop(true);
                else if (y > 3 && isAtTop) setIsAtTop(false);
              }}
              scrollEventThrottle={16}
            >

          {/* ── Hero ── */}
          <LinearGradient
            colors={isDark ? ['#0A2E2A', '#0F4A42', '#1B9E8E'] : ['#0F4A42', '#1B9E8E', '#2EC4B6']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={[styles.hero, { paddingTop: insets.top + 10 }]}
          >
            <View style={[styles.heroTopBar, isRTL && styles.rowRTL]}>
              <TouchableOpacity style={styles.closeBtn} onPress={dismissSheet} activeOpacity={0.7}>
                <Ionicons name="close" size={22} color="#FFFFFF" />
              </TouchableOpacity>
              <View style={styles.heroBadge}>
                <Text style={[styles.heroBadgeText, isRTL && arBold]}>{t('statsModalBadge')}</Text>
              </View>
            </View>
            <View style={styles.heroIconCircle}>
              <MaterialCommunityIcons name="chart-arc" size={30} color="#FFFFFF" />
            </View>
            <Text style={[styles.heroTitle, isRTL && [styles.textRTL, arBold]]}>
              {t('statsModalTitle')}
            </Text>
            <Text style={[styles.heroSub, isRTL && [styles.textRTL, arReg]]}>
              {t('statsModalSubtitle')}
            </Text>
          </LinearGradient>

          {/* ── Content ── */}
          <Animated.View style={[styles.content, { opacity: fadeAnim }]}>

            {/* ── Summary row: Streak / Bookmarks / Prayers ── */}
            <View style={[styles.summaryRow, isRTL && styles.rowRTL]}>
              {/* Streak — highlighted */}
              <View style={[
                styles.summaryCard, styles.summaryCardHighlight,
                { backgroundColor: isDark ? 'rgba(27,158,142,0.1)' : 'rgba(27,158,142,0.06)', borderColor: PRIMARY },
              ]}>
                <View style={[styles.summaryIcon, { backgroundColor: PRIMARY + '20' }]}>
                  <Ionicons name="flame" size={16} color={PRIMARY} />
                </View>
                <Text style={[styles.summaryValue, { color: PRIMARY }, isRTL && arBold]}>
                  {stats.streak}
                </Text>
                <Text style={[styles.summaryUnit, { color: PRIMARY }, isRTL && arReg]}>
                  {t('days') || 'days'}
                </Text>
                <Text style={[styles.summaryLabel, { color: PRIMARY }, isRTL && arSemi]}>
                  {t('statsStreak')}
                </Text>
              </View>

              {/* Bookmarks */}
              <View style={[styles.summaryCard, { backgroundColor: bgSubtle }]}>
                <View style={[styles.summaryIcon, { backgroundColor: 'rgba(99,102,241,0.1)' }]}>
                  <Ionicons name="bookmark" size={16} color="#6366F1" />
                </View>
                <Text style={[styles.summaryValue, { color: colors.text }, isRTL && arBold]}>
                  {stats.bookmarkCount}
                </Text>
                <Text style={[styles.summaryUnit, { color: colors.textSecondary }, isRTL && arReg]}>
                  {t('saved') || 'saved'}
                </Text>
                <Text style={[styles.summaryLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
                  {t('bookmarks') || 'Bookmarks'}
                </Text>
              </View>

              {/* Total Prayers */}
              <View style={[styles.summaryCard, { backgroundColor: bgSubtle }]}>
                <View style={[styles.summaryIcon, { backgroundColor: 'rgba(236,72,153,0.1)' }]}>
                  <Ionicons name="checkmark-done" size={16} color="#EC4899" />
                </View>
                <Text style={[styles.summaryValue, { color: colors.text }, isRTL && arBold]}>
                  {stats.totalPrayersLogged}
                </Text>
                <Text style={[styles.summaryUnit, { color: colors.textSecondary }, isRTL && arReg]}>
                  {t('prayers')}
                </Text>
                <Text style={[styles.summaryLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
                  {t('totalLogged') || 'Logged'}
                </Text>
              </View>
            </View>

            {/* ── Weekly Chart ── */}
            <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && [styles.textRTL, arBold]]}>
              {t('statsModalWeeklyTitle')}
            </Text>
            <View style={[styles.chartCard, { backgroundColor: bgSubtle }]}>
              <Text style={[styles.chartSubtitle, { color: colors.textSecondary }, isRTL && [styles.textRTL, arReg]]}>
                {t('statsModalWeeklySub')}
              </Text>
              <View style={[styles.chartBarsRow, isRTL && styles.rowRTL]}>
                {stats.weeklyData.map((val, i) => {
                  const h = Math.max((val / maxBar) * 80, 6);
                  const isToday = i === new Date().getDay();
                  return (
                    <View key={i} style={styles.chartBarWrap}>
                      <Text style={[
                        styles.chartBarValue,
                        { color: isToday ? PRIMARY : colors.textSecondary },
                        isRTL && arSemi,
                      ]}>
                        {val}
                      </Text>
                      <View style={[
                        styles.chartBar,
                        {
                          height: h,
                          backgroundColor: isToday ? PRIMARY : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'),
                        },
                      ]} />
                      <Text style={[
                        styles.chartDayLabel,
                        { color: isToday ? PRIMARY : colors.textSecondary, fontWeight: isToday ? '800' : '500' },
                        isRTL && arSemi,
                      ]}>
                        {days[i]}
                      </Text>
                    </View>
                  );
                })}
              </View>
              <View style={[styles.chartTotalRow, { borderTopColor: borderSubtle }, isRTL && styles.rowRTL]}>
                <Text style={[styles.chartTotalLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
                  {t('statsModalWeekTotal')}
                </Text>
                <Text style={[styles.chartTotalValue, { color: PRIMARY }, isRTL && arBold]}>
                  {weekTotal} {t('prayers')}
                </Text>
              </View>
            </View>

            {/* ── Stats Grid ── */}
            <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && [styles.textRTL, arBold]]}>
              {t('statsModalDetailsTitle')}
            </Text>
            <View style={styles.statsGrid}>
              {/* Streak */}
              <View style={[styles.statCard, { backgroundColor: bgSubtle }]}>
                <View style={[styles.statIconRow, isRTL && styles.rowRTL]}>
                  <View style={[styles.statIconCircle, { backgroundColor: 'rgba(255,140,0,0.12)' }]}>
                    <Ionicons name="flame" size={16} color="#FF8C00" />
                  </View>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
                    {t('statsStreak')}
                  </Text>
                </View>
                <Text style={[styles.statValue, { color: colors.text }, isRTL && arBold]}>
                  {stats.streak}
                </Text>
                <Text style={[styles.statSub, { color: colors.textSecondary }, isRTL && arReg]}>
                  {t('statsModalStreakSub')}
                </Text>
              </View>

              {/* Pages */}
              <View style={[styles.statCard, { backgroundColor: bgSubtle }]}>
                <View style={[styles.statIconRow, isRTL && styles.rowRTL]}>
                  <View style={[styles.statIconCircle, { backgroundColor: 'rgba(100,149,237,0.12)' }]}>
                    <Ionicons name="document-text" size={16} color="#6495ED" />
                  </View>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
                    {t('statsPages')}
                  </Text>
                </View>
                <Text style={[styles.statValue, { color: colors.text }, isRTL && arBold]}>
                  {stats.pagesRead}
                </Text>
                <Text style={[styles.statSub, { color: colors.textSecondary }, isRTL && arReg]}>
                  {t('statsModalPagesSub')}
                </Text>
              </View>

              {/* Surahs bookmarked */}
              <View style={[styles.statCard, { backgroundColor: bgSubtle }]}>
                <View style={[styles.statIconRow, isRTL && styles.rowRTL]}>
                  <View style={[styles.statIconCircle, { backgroundColor: 'rgba(80,200,120,0.12)' }]}>
                    <Ionicons name="checkmark-done" size={16} color="#50C878" />
                  </View>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
                    {t('statsSurahs')}
                  </Text>
                </View>
                <Text style={[styles.statValue, { color: colors.text }, isRTL && arBold]}>
                  {stats.completedSurahs}
                </Text>
                <Text style={[styles.statSub, { color: colors.textSecondary }, isRTL && arReg]}>
                  {t('statsModalSurahsSub')}
                </Text>
              </View>

              {/* Bookmarks */}
              <View style={[styles.statCard, { backgroundColor: bgSubtle }]}>
                <View style={[styles.statIconRow, isRTL && styles.rowRTL]}>
                  <View style={[styles.statIconCircle, { backgroundColor: 'rgba(168,85,247,0.12)' }]}>
                    <Ionicons name="bookmark" size={16} color="#A855F7" />
                  </View>
                  <Text style={[styles.statLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
                    {t('bookmarks') || 'Bookmarks'}
                  </Text>
                </View>
                <Text style={[styles.statValue, { color: colors.text }, isRTL && arBold]}>
                  {stats.bookmarkCount}
                </Text>
                <Text style={[styles.statSub, { color: colors.textSecondary }, isRTL && arReg]}>
                  {t('saved') || 'Saved verses'}
                </Text>
              </View>
            </View>

            {/* ── Khatma Progress ── */}
            <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && [styles.textRTL, arBold]]}>
              {t('statsKhatma')}
            </Text>
            <View style={[styles.khatmaCard, { backgroundColor: bgSubtle }]}>
              <View style={[styles.khatmaTopRow, isRTL && styles.rowRTL]}>
                <Text style={[styles.khatmaLabel, { color: colors.text }, isRTL && arSemi]}>
                  {t('statsModalKhatmaLabel')}
                </Text>
                <Text style={[styles.khatmaPercent, { color: PRIMARY }, isRTL && arBold]}>
                  {Math.round(stats.khatmaProgress * 100)}%
                </Text>
              </View>
              <View style={[styles.progressBg, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}>
                <Animated.View style={[styles.progressFill, { width: progressWidth, backgroundColor: PRIMARY }, isRTL && { alignSelf: 'flex-end' }]} />
              </View>
              <View style={[styles.khatmaDetailsRow, { borderTopColor: borderSubtle }, isRTL && styles.rowRTL]}>
                <View style={styles.khatmaDetailItem}>
                  <Text style={[styles.khatmaDetailValue, { color: colors.text }, isRTL && arBold]}>
                    {stats.completedJuz}
                  </Text>
                  <Text style={[styles.khatmaDetailLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
                    {t('statsModalJuzDone')}
                  </Text>
                </View>
                <View style={styles.khatmaDetailItem}>
                  <Text style={[styles.khatmaDetailValue, { color: colors.text }, isRTL && arBold]}>
                    {30 - stats.completedJuz}
                  </Text>
                  <Text style={[styles.khatmaDetailLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
                    {t('statsModalJuzLeft')}
                  </Text>
                </View>
                <View style={styles.khatmaDetailItem}>
                  <Text style={[styles.khatmaDetailValue, { color: colors.text }, isRTL && arBold]}>
                    {stats.pagesRemaining}
                  </Text>
                  <Text style={[styles.khatmaDetailLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
                    {t('statsModalPagesLeft')}
                  </Text>
                </View>
              </View>
            </View>

            {/* ── Last Read + Bookmarks ── */}
            <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && [styles.textRTL, arBold]]}>
              {t('statsModalHighlights')}
            </Text>
            <View style={[styles.highlightRow, isRTL && styles.rowRTL]}>
              {/* Last Read Surah */}
              <View style={[styles.highlightCard, { backgroundColor: bgSubtle }]}>
                <View style={[styles.highlightIcon, { backgroundColor: 'rgba(245,158,11,0.1)' }]}>
                  <Ionicons name="book" size={18} color="#F59E0B" />
                </View>
                <Text style={[styles.highlightLabel, { color: colors.textSecondary }, isRTL && [styles.textRTL, arSemi]]}>
                  {t('lastRead')}
                </Text>
                <Text style={[styles.highlightValue, { color: colors.text }, isRTL && [styles.textRTL, arBold]]}>
                  {isRTL ? (stats.lastReadSurahAr || stats.lastReadSurah || '—') : (stats.lastReadSurah || '—')}
                </Text>
                <Text style={[styles.highlightSub, { color: colors.textSecondary }, isRTL && [styles.textRTL, arReg]]}>
                  {t('continueReading') || 'Continue reading'}
                </Text>
              </View>

              {/* Prayer Streak */}
              <View style={[styles.highlightCard, { backgroundColor: bgSubtle }]}>
                <View style={[styles.highlightIcon, { backgroundColor: 'rgba(139,92,246,0.1)' }]}>
                  <Ionicons name="flame" size={18} color="#8B5CF6" />
                </View>
                <Text style={[styles.highlightLabel, { color: colors.textSecondary }, isRTL && [styles.textRTL, arSemi]]}>
                  {t('statsStreak')}
                </Text>
                <Text style={[styles.highlightValue, { color: colors.text }, isRTL && [styles.textRTL, arBold]]}>
                  {stats.streak} {t('days') || 'days'}
                </Text>
                <Text style={[styles.highlightSub, { color: colors.textSecondary }, isRTL && [styles.textRTL, arReg]]}>
                  {t('statsModalStreakSub')}
                </Text>
              </View>
            </View>

          </Animated.View>
            </GHScrollView>
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default QuranStatsModal;
