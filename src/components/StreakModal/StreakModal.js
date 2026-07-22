import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, Modal,
  TouchableOpacity, TouchableWithoutFeedback,
  StatusBar, Animated, Dimensions,
  StyleSheet as RNStyleSheet,
} from 'react-native';
import { PanGestureHandler, State, ScrollView as GHScrollView, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles, cellStyles } from './StreakModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { getStreakTier, MILESTONES } from '../../utils/streakTiers';
import { PRAYER_KEYS } from '../../utils/prayerUtils';

const PRAYERS = PRAYER_KEYS.filter((k) => k !== 'sunrise');
import { formatNumber } from '../../utils/formatUtils';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

const STORAGE_KEY = '@sajdeen_prayer_log';

const getDateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/* ── Build last N days array ── */
const buildDays = (allLogs, count = 70) => {
  const days = [];
  const today = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getDateKey(d);
    const log = allLogs[key] || {};
    const count_prayed = PRAYERS.filter((p) => log[p]).length;
    days.push({
      key,
      date: d,
      count: count_prayed,
      full: count_prayed === PRAYERS.length,
      partial: count_prayed > 0 && count_prayed < PRAYERS.length,
      isToday: i === 0,
    });
  }
  return days;
};

/* ── Calculate stats ── */
const calcStats = (allLogs) => {
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let totalFullDays = 0;
  let totalPrayers = 0;

  const today = new Date();

  for (let i = 0; i <= 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const log = allLogs[getDateKey(d)] || {};
    const full = PRAYERS.every((p) => log[p]);
    
    if (full) {
      currentStreak++;
    } else if (i === 0) {
      // It's today, allow it to be incomplete without breaking the streak
      continue;
    } else {
      // It's a past day and incomplete, streak is broken
      break;
    }
  }

  const keys = Object.keys(allLogs).sort();
  for (const key of keys) {
    const log = allLogs[key] || {};
    const full = PRAYERS.every((p) => log[p]);
    const count = PRAYERS.filter((p) => log[p]).length;
    totalPrayers += count;
    if (full) {
      totalFullDays++;
      tempStreak++;
      if (tempStreak > longestStreak) longestStreak = tempStreak;
    } else {
      tempStreak = 0;
    }
  }

  return { currentStreak, longestStreak, totalFullDays, totalPrayers };
};

/* ── Day cell (heatmap square) ── */
const DayCell = ({ day, colors, heatColor }) => {
  const bg = day.full
    ? heatColor
    : day.partial
    ? heatColor + '70'
    : colors.textSecondary + '25';

  return (
    <View
      style={[
        cellStyles.cell,
        {
          backgroundColor: bg,
          borderWidth: day.isToday ? 2 : 0,
          borderColor: heatColor,
        },
      ]}
    />
  );
};

/* ── Wrapper — only mount inner when visible ── */
const StreakModal = ({ visible, onClose }) => {
  if (!visible) return null;
  return <StreakModalInner onClose={onClose} />;
};

/* ══════════════════════════════════════════════
   Inner — premium iOS sheet
   ══════════════════════════════════════════════ */
const StreakModalInner = ({ onClose }) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  const [days, setDays] = useState([]);
  const [stats, setStats] = useState({
    currentStreak: 0, longestStreak: 0, totalFullDays: 0, totalPrayers: 0,
  });

  const [isAtTop, setIsAtTop] = useState(true);

  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const panRef = useRef(null);
  const scrollRef = useRef(null);
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const isDismissing = useRef(false);
  const scrollOffsetY = useRef(0);

  // ── Open ──
  useEffect(() => {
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
    ]).start();
  }, []);

  // ── Dismiss ──
  const dismissSheet = useCallback(() => {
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

  // ── Gesture Handler ──
  const panOffset = useRef(0);
  const isDraggingSheet = useRef(false);

  const onGestureEvent = (e) => {
    const { translationY } = e.nativeEvent;
    if (scrollOffsetY.current <= 0) {
      if (!isDraggingSheet.current && translationY > 0) {
        isDraggingSheet.current = true;
        panOffset.current = translationY;
      }
      if (isDraggingSheet.current) {
        const actualY = translationY - panOffset.current;
        if (actualY > 0) {
          panY.setValue(actualY);
        }
      }
    } else {
      isDraggingSheet.current = false;
      panOffset.current = 0;
    }
  };

  const onHandlerStateChange = (e) => {
    if (e.nativeEvent.oldState === State.ACTIVE) {
      const { translationY, velocityY } = e.nativeEvent;
      
      if (!isDraggingSheet.current) {
        return;
      }

      const actualY = translationY - panOffset.current;
      isDraggingSheet.current = false;
      panOffset.current = 0;

      if (actualY > DISMISS_THRESHOLD || (actualY > 20 && velocityY > 500)) {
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

  // ── Load data ──
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const allLogs = raw ? JSON.parse(raw) : {};
        setDays(buildDays(allLogs, 70));
        setStats(calcStats(allLogs));
      } catch (e) {}
    })();
  }, []);

  // ── Interpolations ──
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
    outputRange: [16, 24],
    extrapolate: 'clamp',
  });

  const backdropDragOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const backdropOpacity = Animated.multiply(backdropAnim, backdropDragOpacity);

  const shadowOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT * 0.4],
    outputRange: [0.25, 0.05],
    extrapolate: 'clamp',
  });

  /* Group days into weeks */
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  const monthLabel = (weekDays) => {
    const first = weekDays[0]?.date;
    if (!first) return '';
    if (first.getDate() <= 7) {
      return first.toLocaleString(isRTL ? 'ar-SA' : 'en-US', { month: 'short' });
    }
    return '';
  };

  const tier = getStreakTier(stats.currentStreak);

  return (
    <Modal
      visible={true}
      transparent={true}
      animationType="none"
      statusBarTranslucent={true}
      onRequestClose={dismissSheet}
    >
      <GestureHandlerRootView style={sheetStyles.root}>
        <StatusBar barStyle="light-content" />

        {/* ── Backdrop ── */}
        <Animated.View style={[sheetStyles.backdrop, { opacity: backdropOpacity }]}>
          <TouchableWithoutFeedback onPress={dismissSheet}>
            <View style={sheetStyles.backdropTouch} />
          </TouchableWithoutFeedback>
        </Animated.View>

        {/* ── Sheet ── */}
        <PanGestureHandler
          ref={panRef}
          simultaneousHandlers={scrollRef}
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={onHandlerStateChange}
          activeOffsetY={[-1000, 10]}
        >
          <Animated.View

          style={[
            sheetStyles.sheet,
            {
              top: Math.max(insets.top + 10, 48),
              backgroundColor: colors.background,
              opacity: sheetOpacity,
              transform: [
                { translateY: panY },
                { scale: sheetScale },
              ],
              borderTopLeftRadius: borderRadius,
              borderTopRightRadius: borderRadius,
              shadowOpacity: shadowOpacity,
              shadowRadius: 20,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -4 },
            },
          ]}
        >
          {/* Main content wrapper */}
          <View style={{ flex: 1 }}>

            {/* Scrollable content (Everything inside) */}
            <GHScrollView
              ref={scrollRef}
              simultaneousHandlers={panRef}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
              bounces={false}
              overScrollMode="never"
              onScroll={(e) => { 
                const y = e.nativeEvent.contentOffset.y;
                scrollOffsetY.current = y; 
                if (y <= 3 && !isAtTop) setIsAtTop(true);
                else if (y > 3 && isAtTop) setIsAtTop(false);
              }}
              scrollEventThrottle={16}
            >
              {/* Drag Handle */}
              <View style={sheetStyles.dragHandle}>
                <View style={[sheetStyles.dragHandleBar, { backgroundColor: colors.textSecondary + '40' }]} />
              </View>

              {/* Header */}
              <View style={[styles.header, isRTL && styles.rowRTL]}>
                <TouchableOpacity
                  onPress={dismissSheet}
                  style={[styles.closeBtn, { backgroundColor: colors.surface }]}
                  activeOpacity={0.7}
                >
                  <Ionicons name="chevron-down" size={22} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>
                  {t('prayerStreak')}
                </Text>
                <View style={{ width: 40 }} />
              </View>

              {/* Static Hero Section */}
              <View style={{ paddingBottom: 16 }}>
                <LinearGradient
                  colors={tier.gradient}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  style={styles.hero}
                >
                  <MaterialCommunityIcons
                    name={tier.icon}
                    size={90}
                    color="rgba(255,255,255,0.06)"
                    style={styles.heroBgIcon}
                  />
                  <MaterialCommunityIcons
                    name={tier.icon}
                    size={56}
                    color={tier.color}
                    style={styles.heroIcon}
                  />
                  <Text style={styles.heroNumber}>{stats.currentStreak}</Text>
                  <Text style={styles.heroLabel}>
                    {stats.currentStreak === 1 ? t('dayStreak') : t('daysStreak')}
                  </Text>
                  <View style={[styles.tierPill, { backgroundColor: tier.color + '30', borderColor: tier.color + '80' }]}>
                    <Text style={[styles.tierText, { color: tier.color }]}>
                      {t(tier.labelKey)}
                    </Text>
                  </View>
                  <Text style={styles.heroMotiv}>
                    {t(tier.motivKey, { count: formatNumber(tier.countToNext, isRTL) })}
                  </Text>
                </LinearGradient>
              </View>


              {/* Milestone road */}
              <View style={[styles.section, { backgroundColor: colors.surface }]}>
                <View style={[styles.sectionHeader, isRTL && styles.rowRTL]}>
                  <MaterialCommunityIcons name="map-marker-path" size={20} color={colors.primary} />
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('milestoneRoad')}</Text>
                </View>
                <View style={styles.milestoneRow}>
                  {MILESTONES.map((m, i) => {
                    const unlocked = stats.currentStreak >= m.days;
                    return (
                      <View key={i} style={styles.milestoneItem}>
                        {i < MILESTONES.length - 1 && (
                          <View style={[
                            styles.milestoneLine,
                            { backgroundColor: unlocked ? m.color : colors.textSecondary + '25' },
                          ]} />
                        )}
                        <View style={[
                          styles.milestoneCircle,
                          {
                            backgroundColor: unlocked ? m.color + '25' : colors.textSecondary + '15',
                            borderColor: unlocked ? m.color : colors.textSecondary + '30',
                            borderWidth: 2,
                          },
                        ]}>
                          <MaterialCommunityIcons
                            name={m.icon}
                            size={18}
                            color={unlocked ? m.color : colors.textSecondary + '50'}
                          />
                        </View>
                        <Text style={[styles.milestoneDays, { color: unlocked ? m.color : colors.textSecondary + '60' }]}>
                          {m.days}
                        </Text>
                        <Text style={[styles.milestoneLabel, { color: unlocked ? colors.text : colors.textSecondary + '50' }]}>
                          {t(`ms_${['gold','sapphire','emerald','amethyst','celestial','legendary'][i]}`)}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Stats row */}
              <View style={[styles.statsRow, { backgroundColor: colors.surface }]}>
                <View style={styles.statCell}>
                  <MaterialCommunityIcons name="trophy-outline" size={20} color="#FFD700" />
                  <Text style={[styles.statVal, { color: colors.text }]}>{stats.longestStreak}</Text>
                  <Text style={[styles.statLbl, { color: colors.textSecondary }]}>{t('bestStreak')}</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: colors.divider || '#E8E8E8' }]} />
                <View style={styles.statCell}>
                  <MaterialCommunityIcons name="check-circle-outline" size={20} color="#50C878" />
                  <Text style={[styles.statVal, { color: colors.text }]}>{stats.totalFullDays}</Text>
                  <Text style={[styles.statLbl, { color: colors.textSecondary }]}>{t('fullDays')}</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: colors.divider || '#E8E8E8' }]} />
                <View style={styles.statCell}>
                  <MaterialCommunityIcons name="hands-pray" size={20} color={colors.primary} />
                  <Text style={[styles.statVal, { color: colors.text }]}>{stats.totalPrayers}</Text>
                  <Text style={[styles.statLbl, { color: colors.textSecondary }]}>{t('totalPrayers')}</Text>
                </View>
              </View>

              {/* Heatmap calendar */}
              <View style={[styles.section, { backgroundColor: colors.surface }]}>
                <View style={[styles.sectionHeader, isRTL && styles.rowRTL]}>
                  <MaterialCommunityIcons name="calendar-month-outline" size={20} color={colors.primary} />
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('last10Weeks')}</Text>
                </View>

                <View style={[styles.calendarRow, isRTL && styles.rowRTL]}>
                  {weeks.map((week, wi) => (
                    <View key={wi} style={styles.weekCol}>
                      <Text style={[styles.monthLabel, { color: colors.textSecondary }]}>
                        {monthLabel(week)}
                      </Text>
                      {week.map((day) => (
                        <DayCell key={day.key} day={day} colors={colors} heatColor={tier.heatColor} />
                      ))}
                    </View>
                  ))}
                </View>

                <View style={[styles.legend, isRTL && styles.rowRTL]}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: colors.textSecondary + '30' }]} />
                    <Text style={[styles.legendTxt, { color: colors.textSecondary }]}>{t('none')}</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: '#FF6B3570' }]} />
                    <Text style={[styles.legendTxt, { color: colors.textSecondary }]}>{t('partial')}</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: '#FF6B35' }]} />
                    <Text style={[styles.legendTxt, { color: colors.textSecondary }]}>{t('fullDay')}</Text>
                  </View>
                </View>
              </View>

              {/* How streaks work */}
              <View style={[styles.section, { backgroundColor: colors.surface }]}>
                <View style={[styles.sectionHeader, isRTL && styles.rowRTL]}>
                  <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('howStreaksWork')}</Text>
                </View>
                {[
                  { icon: 'fire',              en: t('streakRule1'), ar: t('streakRule1') },
                  { icon: 'calendar-check',    en: t('streakRule2'), ar: t('streakRule2') },
                  { icon: 'alert-circle-outline', en: t('streakRule3'), ar: t('streakRule3') },
                  { icon: 'trophy-outline',    en: t('streakRule4'), ar: t('streakRule4') },
                ].map((item, i) => (
                  <View key={i} style={[styles.ruleRow, isRTL && styles.rowRTL]}>
                    <View style={[styles.ruleIcon, { backgroundColor: colors.primary + '18' }]}>
                      <MaterialCommunityIcons name={item.icon} size={18} color={colors.primary} />
                    </View>
                    <Text style={[styles.ruleTxt, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
                      {isRTL ? item.ar : item.en}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Motivational hadith */}
              <View style={[styles.hadithCard, { backgroundColor: colors.primary + '15', borderLeftColor: colors.primary }]}>
                <MaterialCommunityIcons name="format-quote-open" size={24} color={colors.primary} style={{ marginBottom: 8, opacity: 0.7 }} />
                <Text style={[styles.hadithText, { color: colors.text }, isRTL && styles.textRTL]}>
                  {t('streakHadith')}
                </Text>
              </View>
            </GHScrollView>

          </View>
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

/* ── Sheet styles ── */
const sheetStyles = RNStyleSheet.create({
  root: { flex: 1 },
  backdrop: {
    ...RNStyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  backdropTouch: { flex: 1 },
  sheet: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0, top: 44,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
  },
  dragHandle: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
    width: '100%',
  },
  dragHandleBar: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
  },
});

export default StreakModal;
