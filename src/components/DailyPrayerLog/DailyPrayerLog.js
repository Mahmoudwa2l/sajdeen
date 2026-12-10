import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated, AppState, Alert, LayoutAnimation, Platform, UIManager, Dimensions } from 'react-native';
import { styles } from './DailyPrayerLog.styles';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import PrayerAlertSheet from '../PrayerAlertSheet';
import StreakModal from '../StreakModal';
import StreakLostModal from './StreakLostModal';
import { getStreakTier } from '../../utils/streakTiers';
import { getPrayerStatus, PRAYER_KEYS } from '../../utils/prayerUtils';
import { formatNumber } from '../../utils/formatUtils';
import { cancelStreakReminder } from '../../services/notificationService';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const PRAYERS = PRAYER_KEYS.filter((k) => k !== 'sunrise');
const STORAGE_KEY = '@sajdeen_prayer_log';
const STREAK_KEY = '@sajdeen_streak';
const PREV_STREAK_KEY = '@sajdeen_prev_streak';
const STREAK_LOST_SHOWN_KEY = '@sajdeen_streak_lost_shown';
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

/* ── Confetti Celebration Overlay ── */
const CONFETTI_COLORS = ['#FFD700', '#FF6B6B', '#50C878', '#4FC3F7', '#CE93D8', '#FFB74D', '#81C784', '#FF8A80'];
const CONFETTI_COUNT = 40;

const ConfettiCelebration = ({ visible, onFinish }) => {
  const particles = useRef(
    Array.from({ length: CONFETTI_COUNT }, () => ({
      x: new Animated.Value(Math.random() * SCREEN_W),
      y: new Animated.Value(Math.random() * SCREEN_H * 0.6),
      rotate: new Animated.Value(0),
      opacity: new Animated.Value(0),
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      size: 6 + Math.random() * 8,
      isCircle: Math.random() > 0.5,
      startX: Math.random() * SCREEN_W,
      startY: Math.random() * SCREEN_H * 0.6,
    }))
  ).current;

  useEffect(() => {
    if (!visible) return;

    // Reset particles to random positions across the screen
    particles.forEach(p => {
      p.startX = Math.random() * SCREEN_W;
      p.startY = Math.random() * SCREEN_H * 0.6;
      p.x.setValue(p.startX);
      p.y.setValue(p.startY);
      p.rotate.setValue(0);
      p.opacity.setValue(0);
    });

    // Animate confetti: pop in then fall
    const confettiAnimations = particles.map((p, i) => {
      const delay = Math.random() * 600;
      const duration = 1800 + Math.random() * 1200;
      return Animated.sequence([
        Animated.delay(delay),
        // Pop in
        Animated.timing(p.opacity, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
        // Fall down
        Animated.parallel([
          Animated.timing(p.y, {
            toValue: SCREEN_H + 50,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(p.x, {
            toValue: p.startX + (Math.random() - 0.5) * 160,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(p.rotate, {
            toValue: 360 * (1 + Math.random() * 3),
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(p.opacity, {
            toValue: 0,
            duration: duration * 0.3,
            delay: duration * 0.7,
            useNativeDriver: true,
          }),
        ]),
      ]);
    });

    Animated.stagger(0, confettiAnimations).start(() => {
      onFinish?.();
    });
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={{
      position: 'absolute',
      top: 0, left: 0, right: 0, bottom: 0,
      zIndex: 999,
      pointerEvents: 'none',
    }}>
      {particles.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            width: p.isCircle ? p.size : p.size * 0.75,
            height: p.isCircle ? p.size : p.size * 2.0,
            borderRadius: p.isCircle ? p.size / 2 : 2,
            backgroundColor: p.color,
            opacity: p.opacity,
            transform: [
              { translateX: p.x },
              { translateY: p.y },
              { rotate: p.rotate.interpolate({
                  inputRange: [0, 360],
                  outputRange: ['0deg', '360deg'],
                }) },
            ],
          }}
        />
      ))}
    </View>
  );
};

const getDateKey = (date = new Date()) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

/* ── Single prayer checkbox ── */
const PrayerCheck = React.memo(({ prayer, status, onMosqueLog, isNext, isCurrent, isFuture, onToggle, colors, isRTL, t }) => {
  const iconMap = {
    fajr:    'partly-sunny-outline',
    dhuhr:   'sunny',
    asr:     'sunny-outline',
    maghrib: 'moon-outline',
    isha:    'moon',
  };

  // Thematic color for the next prayer
  const nextColor = {
    fajr: '#818CF8',
    dhuhr: '#F59E0B',
    asr: '#FB923C',
    maghrib: '#6366F1',
    isha: '#A78BFA'
  }[prayer] || colors.primary;

  // Jummah logic
  const isJummah = prayer === 'dhuhr' && new Date().getDay() === 5;
  const displayLabel = isJummah ? t('jummah') : t(prayer);

  const isChecked = !!status;
  const isMosque = status === 'mosque';

  return (
    <View>
      <TouchableOpacity
        style={[styles.prayerCheck, isRTL && styles.rowRTL, isFuture && { opacity: 0.5 }]}
        onPress={onToggle}
        onLongPress={onMosqueLog}
        activeOpacity={0.7}
        disabled={isFuture}
      >
        <View style={[styles.prayerInfo, isRTL && styles.rowRTL]}>
          <Ionicons
            name={iconMap[prayer] || 'ellipse-outline'}
            size={18}
            color={isChecked ? colors.primary : (isCurrent ? colors.primary : (isNext ? nextColor : colors.textSecondary))}
          />
          <Text
            style={[
              styles.prayerLabel,
              { color: isChecked ? colors.text : (isCurrent ? colors.primary : (isNext ? nextColor : colors.textSecondary)) },
              isChecked && styles.prayerLabelChecked,
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
          >
            {displayLabel}
          </Text>
          {isCurrent && !isChecked && !isFuture && (
            <View style={[styles.nextBadge, { backgroundColor: colors.primary + '20', borderColor: colors.primary + '50' }]}>
              <Text style={[styles.nextBadgeText, { color: colors.primary }]}>{t('now') || 'Now'}</Text>
            </View>
          )}
          {isNext && !isChecked && !isFuture && !isCurrent && (
            <View style={[styles.nextBadge, { backgroundColor: nextColor + '20', borderColor: nextColor + '50' }]}>
              <Text style={[styles.nextBadgeText, { color: nextColor }]}>{t('next')}</Text>
            </View>
          )}
        </View>
        <View
          style={[
            styles.checkbox,
            {
              backgroundColor: isMosque ? colors.primary : (isChecked ? colors.primary : (isFuture ? colors.surface : 'transparent')),
              borderColor: isMosque ? colors.primary : (isChecked ? colors.primary : colors.textSecondary + '60'),
            },
          ]}
        >
          {isMosque && <MaterialCommunityIcons name="mosque" size={14} color="#FFFFFF" />}
          {isChecked && !isMosque && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
          {isFuture && !isChecked && <Ionicons name="lock-closed" size={12} color={colors.textSecondary} />}
        </View>
      </TouchableOpacity>
    </View>
  );
});

/* ── Main component ── */
const DailyPrayerLog = ({ prayerTimes, onAzkarPrompt, onPlayAfterPrayers }) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const [logged, setLogged] = useState({});
  const [streak, setStreak] = useState(0);
  const [streakModalVisible, setStreakModalVisible] = useState(false);
  const [todayKey, setTodayKey] = useState(getDateKey());
  const [showCelebration, setShowCelebration] = useState(false);
  const prevAllDone = useRef(false);

  // Streak lost modal state
  const [streakLostVisible, setStreakLostVisible] = useState(false);
  const [lostStreakCount, setLostStreakCount] = useState(0);

  // Weekly progress data
  const [weekData, setWeekData] = useState([]);


  const loadData = useCallback(async () => {
    try {
      const currentToday = getDateKey();
      
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const allLogs = raw ? JSON.parse(raw) : {};
      setLogged(allLogs[currentToday] || {});

      const savedStreak = await AsyncStorage.getItem(STREAK_KEY);
      const currentStreakVal = savedStreak ? JSON.parse(savedStreak) : 0;
      if (savedStreak) setStreak(currentStreakVal);

      // Recalculate streak
      recalcStreak(allLogs);

      // --- Streak loss detection ---
      try {
        const prevRaw = await AsyncStorage.getItem(PREV_STREAK_KEY);
        const prevStreak = prevRaw ? JSON.parse(prevRaw) : 0;
        const shownRaw = await AsyncStorage.getItem(STREAK_LOST_SHOWN_KEY);
        const shownDate = shownRaw || '';

        // Recalc current streak to compare
        let calcStreak = 0;
        const d = new Date();
        const todayLog = allLogs[getDateKey(d)] || {};
        if (PRAYERS.every((p) => todayLog[p])) calcStreak++;
        const d2 = new Date(d);
        d2.setDate(d2.getDate() - 1);
        while (true) {
          const k = getDateKey(d2);
          const dl = allLogs[k] || {};
          if (!PRAYERS.every((p) => dl[p])) break;
          calcStreak++;
          d2.setDate(d2.getDate() - 1);
        }

        if (prevStreak > 0 && calcStreak === 0 && shownDate !== currentToday) {
          setLostStreakCount(prevStreak);
          setStreakLostVisible(true);
          await AsyncStorage.setItem(STREAK_LOST_SHOWN_KEY, currentToday);
        }
        // Save current streak as prev for next comparison
        await AsyncStorage.setItem(PREV_STREAK_KEY, JSON.stringify(calcStreak));
      } catch (_) {}

      // --- Build weekly progress data ---
      try {
        const now = new Date();
        const dayOfWeek = now.getDay(); // 0=Sun
        const sunday = new Date(now);
        sunday.setDate(now.getDate() - dayOfWeek);
        const week = [];
        for (let i = 0; i < 7; i++) {
          const dayDate = new Date(sunday);
          dayDate.setDate(sunday.getDate() + i);
          const dayKey = getDateKey(dayDate);
          const log = allLogs[dayKey] || {};
          const count = PRAYERS.filter((p) => log[p]).length;
          const isFuture = dayDate > now && getDateKey(dayDate) !== currentToday;
          week.push({
            dayIndex: i, // 0=Sun
            count,
            full: count === PRAYERS.length,
            partial: count > 0 && count < PRAYERS.length,
            isToday: getDateKey(dayDate) === currentToday,
            isFuture,
          });
        }
        setWeekData(week);
      } catch (_) {}
      
      // Update todayKey to trigger a re-render if it changed
      setTodayKey(currentToday);
    } catch (e) {
      // ignore
    }
  }, []);

  // Load today's log + streak from storage and listen to app state changes
  useEffect(() => {
    loadData();
    
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        loadData();
      }
    });
    
    return () => {
      subscription.remove();
    };
  }, [loadData]);

  const recalcStreak = async (allLogs) => {
    let count = 0;
    const d = new Date();

    // Check today first — if all prayers are prayed, count it
    const todayLog = allLogs[getDateKey(d)] || {};
    const todayComplete = PRAYERS.every((p) => todayLog[p]);
    if (todayComplete) count++;

    // Walk backwards from yesterday
    d.setDate(d.getDate() - 1);
    while (true) {
      const key = getDateKey(d);
      const dayLog = allLogs[key] || {};
      const allPrayed = PRAYERS.every((p) => dayLog[p]);
      if (!allPrayed) break;
      count++;
      d.setDate(d.getDate() - 1);
    }

    setStreak(count);
    await AsyncStorage.setItem(STREAK_KEY, JSON.stringify(count));
    await AsyncStorage.setItem(PREV_STREAK_KEY, JSON.stringify(count));

    // Cancel streak reminder if all prayers logged today
    if (todayComplete) {
      cancelStreakReminder().catch(() => {});
    }

    // Sync updated streak & 7-day progress to iOS App Group widget
    try {
      const { updateStreakWidget } = require('../../services/PrayerWidgetBridge');
      const now = new Date();
      const sun = new Date(now);
      sun.setDate(now.getDate() - now.getDay());
      const weekDays = [];
      for (let i = 0; i < 7; i++) {
        const dayDate = new Date(sun);
        dayDate.setDate(sun.getDate() + i);
        const dayKey = getDateKey(dayDate);
        const log = allLogs[dayKey] || {};
        const isComplete = PRAYERS.every((p) => log[p]);
        weekDays.push(isComplete);
      }
      updateStreakWidget({
        currentStreak: count,
        bestStreak: count,
        weekDays,
        dayLabels: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
      });
    } catch (_) {}
  };

  const togglePrayer = async (prayer) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    
    const currentState = logged[prayer];
    let isChecking = false;
    let updated;

    if (!currentState) {
      // Unchecked -> Checked (Home)
      updated = { ...logged, [prayer]: 'home' };
      isChecking = true;
    } else {
      // Checked -> Unchecked
      updated = { ...logged, [prayer]: false };
    }

    setLogged(updated);
    
    if (isChecking) {
      onAzkarPrompt?.({ type: 'after_prayers', prayer });
    } else {
      onAzkarPrompt?.(null);
    }

    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const allLogs = raw ? JSON.parse(raw) : {};
      allLogs[todayKey] = updated;
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(allLogs));
      recalcStreak(allLogs);
    } catch (e) {
      // ignore
    }
  };

  const logMosque = async (prayer) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    
    const updated = { ...logged, [prayer]: 'mosque' };
    setLogged(updated);
    onAzkarPrompt?.({ type: 'after_prayers', prayer });
    
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const allLogs = raw ? JSON.parse(raw) : {};
      allLogs[todayKey] = updated;
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(allLogs));
      recalcStreak(allLogs);
    } catch (e) {}
  };

  const completedCount = PRAYERS.filter((p) => logged[p]).length;
  const progress = completedCount / PRAYERS.length;
  const allDone = completedCount === PRAYERS.length;

  // Trigger celebration when transitioning to all-done
  useEffect(() => {
    if (allDone && !prevAllDone.current) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setShowCelebration(true);
    }
    prevAllDone.current = allDone;
  }, [allDone]);
  const tier = getStreakTier(streak);

  // Determine next prayer status
  const status = prayerTimes ? getPrayerStatus(prayerTimes) : null;
  const nextIdx = status ? status.nextIdx : -1;



  return (
    <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
      {/* Header row */}
      <View style={[styles.headerRow, isRTL && styles.rowRTL]}>
        <View style={[styles.headerLeft, isRTL && styles.rowRTL, isRTL && { marginRight: 0, marginLeft: 8 }]}>
          <MaterialCommunityIcons name="hands-pray" size={20} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }, isRTL && styles.textRTL]}>{t('dailyPrayerLog')}</Text>
        </View>

        <View style={[styles.headerRight, isRTL && styles.rowRTL]}>
          {/* Play after prayer duas button */}
          <TouchableOpacity
            onPress={() => onPlayAfterPrayers?.()}
            style={[styles.playDuaHeaderBtn, { backgroundColor: colors.primary + '18' }]}
            activeOpacity={0.75}
            accessibilityLabel={t('playAfterPrayerDuas', { defaultValue: isRTL ? 'تشغيل أذكار بعد الصلاة' : 'Play After Prayer Duas' })}
          >
            <Ionicons 
              name="play" 
              size={16} 
              color={colors.primary} 
              style={{ marginLeft: isRTL ? 0 : 2, marginRight: isRTL ? 2 : 0 }} 
            />
          </TouchableOpacity>

          {/* Notification settings button */}
          <PrayerAlertSheet triggerVariant="logBtn" />

          {/* Streak badge — tier-aware, tappable */}
          <TouchableOpacity
            onPress={() => setStreakModalVisible(true)}
            activeOpacity={0.75}
            style={[styles.streakBadge, { backgroundColor: streak > 0 ? tier.color : colors.textSecondary + '30' }]}
          >
            <MaterialCommunityIcons
              name={tier.icon}
              size={16}
              color={streak > 0 ? '#FFFFFF' : colors.textSecondary}
            />
            <Text style={[styles.streakText, { color: streak > 0 ? '#FFFFFF' : colors.textSecondary }]}>
              {formatNumber(streak, isRTL)}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Streak subtitle */}
      <Text style={[styles.subtitle, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
        {streak > 0
          ? (streak === 1 ? t('streakDay') : t('streakDays', { count: formatNumber(streak, isRTL) }))
          : t('logAllToStart')
        }
      </Text>

      {/* Progress bar */}
      <View style={[styles.progressContainer, { backgroundColor: colors.progressEmpty || '#E8E8E8' }]}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${progress * 100}%`,
              backgroundColor: allDone ? '#50C878' : colors.primary,
            },
            isRTL && { alignSelf: 'flex-end' }
          ]}
        />
      </View>
      <Text style={[styles.progressLabel, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
        {formatNumber(completedCount, isRTL)}/{formatNumber(PRAYERS.length, isRTL)} {t('prayers')}
      </Text>

      {/* Prayer checkboxes */}
      <View style={styles.prayerList}>
        {(() => {
          let nextFound = false;

          return PRAYERS.map((prayer) => {
            let isFuture = false;
            let isCurrent = false;
            let isNext = false;

            if (prayerTimes && status) {
              const now = new Date();
              const nowMin = now.getHours() * 60 + now.getMinutes();
              const [h, m] = (prayerTimes[prayer] || '00:00').split(':').map(Number);
              const pMin = h * 60 + m;

              if (nowMin < pMin) {
                isFuture = true;
                if (!nextFound) {
                  isNext = true;
                  nextFound = true;
                }
              }

              isCurrent = prayer === PRAYER_KEYS[status.currentIdx];
            }

            return (
              <PrayerCheck
                key={prayer}
                prayer={prayer}
                status={logged[prayer]}
                isNext={isNext}
                isCurrent={isCurrent}
                isFuture={isFuture}
                onToggle={() => togglePrayer(prayer)}
                onMosqueLog={() => logMosque(prayer)}
                colors={colors}
                isRTL={isRTL}
                t={t}
              />
            );
          });
        })()}
      </View>

      {/* ── Weekly Progress Strip ── */}
      {weekData.length === 7 && (
        <View style={[styles.weeklyStrip, { backgroundColor: colors.primary + '08', borderColor: colors.primary + '20' }]}>
          <View style={[styles.weeklyHeader, isRTL && styles.rowRTL]}>
            <Ionicons name="calendar-outline" size={14} color={colors.primary} />
            <Text style={[styles.weeklyTitle, { color: colors.primary }]}>{t('weeklyProgress')}</Text>
          </View>
          <View style={[styles.weeklyDaysRow, isRTL && styles.rowRTL]}>
            {weekData.map((day, i) => {
              const dayLabels = [
                t('daySun'), t('dayMon'), t('dayTue'), t('dayWed'),
                t('dayThu'), t('dayFri'), t('daySat'),
              ];
              const circleBg = day.full
                ? colors.primary
                : day.partial
                ? colors.primary + '35'
                : day.isFuture
                ? 'transparent'
                : colors.textSecondary + '15';
              const circleBorder = day.isToday
                ? colors.primary
                : day.full
                ? colors.primary
                : day.partial
                ? colors.primary + '60'
                : colors.textSecondary + '25';
              const labelColor = day.isToday ? colors.primary : colors.textSecondary;
              const countColor = day.full ? '#FFF' : day.partial ? colors.primary : colors.textSecondary + '60';

              return (
                <View key={i} style={styles.weeklyDayCol}>
                  <View
                    style={[
                      styles.weeklyDayCircle,
                      {
                        backgroundColor: circleBg,
                        borderColor: circleBorder,
                        borderWidth: day.isToday ? 2.5 : 1.5,
                      },
                    ]}
                  >
                    {day.full ? (
                      <Ionicons name="checkmark" size={16} color="#FFF" />
                    ) : day.isFuture ? (
                      <Text style={[styles.weeklyDayCount, { color: colors.textSecondary + '40' }]}>—</Text>
                    ) : (
                      <Text style={[styles.weeklyDayCount, { color: countColor }]}>
                        {day.count}
                      </Text>
                    )}
                  </View>
                  <Text style={[
                    styles.weeklyDayLabel,
                    { color: labelColor, fontWeight: day.isToday ? '800' : '600' },
                  ]}>
                    {dayLabels[day.dayIndex]}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* Completion banner */}
      {allDone && !showCelebration && (
        <View style={styles.completionBanner}>
          <Text style={styles.completionText}>
            {t('allPrayersLogged')}
          </Text>
        </View>
      )}

      {/* Confetti celebration overlay */}
      <ConfettiCelebration
        visible={showCelebration}
        onFinish={() => setShowCelebration(false)}
      />



      {/* Streak History Modal */}
      <StreakModal
        visible={streakModalVisible}
        onClose={() => setStreakModalVisible(false)}
      />

      {/* Streak Lost Modal */}
      <StreakLostModal
        visible={streakLostVisible}
        lostCount={lostStreakCount}
        onDismiss={() => setStreakLostVisible(false)}
      />
    </View>
  );
};

export default DailyPrayerLog;
