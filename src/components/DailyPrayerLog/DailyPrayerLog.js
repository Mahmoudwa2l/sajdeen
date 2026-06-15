import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Animated, AppState, Alert, LayoutAnimation, Platform, UIManager } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { styles } from './DailyPrayerLog.styles';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import PrayerNotifModal from '../PrayerNotifModal';
import StreakModal from '../StreakModal';
import { getStreakTier, MILESTONES } from '../../utils/streakTiers';
import { getPrayerStatus, PRAYER_KEYS } from '../../utils/prayerUtils';
import { formatNumber } from '../../utils/formatUtils';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const PRAYERS = PRAYER_KEYS;
const STORAGE_KEY = '@sajdeen_prayer_log';
const STREAK_KEY = '@sajdeen_streak';

const getDateKey = (date = new Date()) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

/* ── Single prayer checkbox ── */
const PrayerCheck = React.memo(({ prayer, status, isExpanded, onMosqueLog, isNext, isCurrent, isFuture, isMissed, onToggle, colors, isRTL, t }) => {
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
      
      {isExpanded && !isMosque && (
        <View style={[styles.mosquePromptContainer, { backgroundColor: colors.primary + '15', borderColor: colors.primary + '30' }, isRTL && styles.rowRTL]}>
          <Text style={[styles.mosquePromptText, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
            {t('mosquePrompt', { defaultValue: 'Did you pray in the mosque?' })}
          </Text>
          <TouchableOpacity 
            style={[styles.mosquePromptBtn, { backgroundColor: colors.primary }]}
            onPress={onMosqueLog}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="mosque" size={14} color="#FFFFFF" />
            <Text style={styles.mosquePromptBtnText}>
              {t('mosqueConfirm', { defaultValue: 'Yes, Jama\'ah' })}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
});

/* ── Main component ── */
const DailyPrayerLog = ({ prayerTimes, onAzkarPrompt }) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const [logged, setLogged] = useState({});
  const [streak, setStreak] = useState(0);
  const [notifModalVisible, setNotifModalVisible] = useState(false);
  const [streakModalVisible, setStreakModalVisible] = useState(false);
  const [todayKey, setTodayKey] = useState(getDateKey());
  const [expandedPrayer, setExpandedPrayer] = useState(null);

  const navigation = useNavigation();

  const loadData = useCallback(async () => {
    try {
      const currentToday = getDateKey();
      
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const allLogs = raw ? JSON.parse(raw) : {};
      setLogged(allLogs[currentToday] || {});

      const savedStreak = await AsyncStorage.getItem(STREAK_KEY);
      if (savedStreak) setStreak(JSON.parse(savedStreak));

      // Recalculate streak
      recalcStreak(allLogs);
      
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
      setExpandedPrayer(prayer);
      isChecking = true;
    } else {
      // Checked -> Unchecked
      updated = { ...logged, [prayer]: false };
      if (expandedPrayer === prayer) {
        setExpandedPrayer(null);
      }
    }

    setLogged(updated);
    
    if (isChecking && (prayer === 'fajr' || prayer === 'asr')) {
      onAzkarPrompt?.(prayer === 'fajr' ? 'morning' : 'evening');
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
    setExpandedPrayer(null);
    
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
  const tier = getStreakTier(streak);

  // Determine next prayer status
  const status = prayerTimes ? getPrayerStatus(prayerTimes) : null;
  const nextIdx = status ? status.nextIdx : -1;

  const missedCount = PRAYERS.filter((prayer, index) => {
    if (!prayerTimes) return false;
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const [h, m] = (prayerTimes[prayer] || '00:00').split(':').map(Number);
    const pMin = h * 60 + m;
    return nowMin >= pMin && index !== status?.currentIdx && !logged[prayer];
  }).length;
  const hasMissed = missedCount > 0;

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
      {/* Header row */}
      <View style={[styles.headerRow, isRTL && styles.rowRTL]}>
        <View style={[styles.headerLeft, isRTL && styles.rowRTL, isRTL && { marginRight: 0, marginLeft: 8 }]}>
          <MaterialCommunityIcons name="hands-pray" size={20} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }, isRTL && styles.textRTL]}>{t('dailyPrayerLog')}</Text>
        </View>

        <View style={[styles.headerRight, isRTL && styles.rowRTL]}>
          {/* Notification settings button */}
          <TouchableOpacity
            onPress={() => setNotifModalVisible(true)}
            style={[styles.notifBtn, { backgroundColor: colors.primaryLight || 'rgba(27,158,142,0.1)' }]}
            activeOpacity={0.7}
          >
            <Ionicons name="notifications-outline" size={18} color={colors.primary} />
          </TouchableOpacity>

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
        {hasMissed && (
          <View style={[styles.missedBanner, isRTL && styles.rowRTL]}>
            <Ionicons name="information-circle-outline" size={16} color="#EF4444" />
            <Text style={[styles.missedBannerText, isRTL && styles.textRTL]}>
              {t('missedCatchUp', { count: formatNumber(missedCount, isRTL) }) || `You missed ${formatNumber(missedCount, isRTL)} prayer(s), but you can still catch up!`}
            </Text>
          </View>
        )}
        {PRAYERS.map((prayer, index) => {
          let isFuture = false;
          let isMissed = false;

          if (prayerTimes) {
            const now = new Date();
            const nowMin = now.getHours() * 60 + now.getMinutes();
            const [h, m] = (prayerTimes[prayer] || '00:00').split(':').map(Number);
            const pMin = h * 60 + m;

            if (nowMin < pMin) {
              isFuture = true;
            } else if (index !== status?.currentIdx && !logged[prayer]) {
              isMissed = true;
            }
          }

          return (
            <PrayerCheck
              key={prayer}
              prayer={prayer}
              status={logged[prayer]}
              isExpanded={expandedPrayer === prayer}
              isNext={index === nextIdx}
              isCurrent={index === status?.currentIdx}
              isFuture={isFuture}
              isMissed={isMissed}
              onToggle={() => togglePrayer(prayer)}
              onMosqueLog={() => logMosque(prayer)}
              colors={colors}
              isRTL={isRTL}
              t={t}
            />
          );
        })}
      </View>



      {/* ── Milestone progress strip ── */}
      <TouchableOpacity
        onPress={() => setStreakModalVisible(true)}
        activeOpacity={0.85}
        style={[styles.milestoneStrip, { backgroundColor: tier.color + '10', borderColor: tier.color + '30' }]}
      >
        {/* Progress line */}
        <View style={[styles.milestoneTrack, isRTL && styles.rowRTL]}>
          {MILESTONES.map((m, i) => {
            const unlocked = streak >= m.days;
            const isNext   = !unlocked && (i === 0 || streak >= MILESTONES[i - 1].days);
            return (
              <React.Fragment key={i}>
                {/* connector */}
                {i > 0 ? (
                  <View style={[styles.msConnector, {
                    backgroundColor: streak >= MILESTONES[i - 1].days ? MILESTONES[i - 1].color : (colors.textSecondary + '25'),
                    flex: 1,
                  }]} />
                ) : null}
                {/* node */}
                <View style={[
                  styles.msNode,
                  {
                    backgroundColor: unlocked ? m.color + '25' : (colors.textSecondary + '15'),
                    borderColor: unlocked ? m.color : (isNext ? tier.color : colors.textSecondary + '30'),
                    borderWidth: isNext ? 2 : 1.5,
                  },
                ]}>
                  <MaterialCommunityIcons
                    name={m.icon}
                    size={13}
                    color={unlocked ? m.color : (isNext ? tier.color : colors.textSecondary + '60')}
                  />
                </View>
              </React.Fragment>
            );
          })}
        </View>

        {/* Label row */}
        <View style={[styles.msLabelRow, isRTL && styles.rowRTL]}>
          <MaterialCommunityIcons name={tier.icon} size={13} color={tier.color} />
          <Text style={[styles.msLabel, { color: tier.color }, isRTL && styles.textRTL]}>
            {t(tier.motivKey, { count: formatNumber(tier.countToNext, isRTL) })}
          </Text>
          <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={12} color={tier.color} />
        </View>
      </TouchableOpacity>

      {/* Completion banner */}
      {allDone && (
        <View style={styles.completionBanner}>
          <Text style={styles.completionText}>
            {t('allPrayersLogged')}
          </Text>
        </View>
      )}

      {/* Prayer Notification Modal */}
      <PrayerNotifModal
        visible={notifModalVisible}
        onClose={() => setNotifModalVisible(false)}
      />

      {/* Streak History Modal */}
      <StreakModal
        visible={streakModalVisible}
        onClose={() => setStreakModalVisible(false)}
      />
    </View>
  );
};

export default DailyPrayerLog;
