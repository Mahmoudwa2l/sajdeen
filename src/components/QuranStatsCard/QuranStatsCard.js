import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, TouchableOpacity } from 'react-native';
import { styles } from './QuranStatsCard.styles';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';

/* ── Arabic font helpers ── */
const arBold = { fontFamily: 'Cairo_700Bold' };
const arSemi = { fontFamily: 'Cairo_600SemiBold' };
const arReg  = { fontFamily: 'Cairo_400Regular' };

/* ── Mock data (replace with real data source later) ── */
const MOCK = {
  todayMinutes: 23,
  weekMinutes: 142,
  monthMinutes: 487,
  streak: 7,
  pagesRead: 94,
  completedSurahs: 12,
  khatmaProgress: 0.38,
  mostReadSurah: 'Al-Baqarah',
  mostReadSurahAr: 'البقرة',
  listeningMinutes: 216,
  weeklyData: [18, 25, 12, 30, 22, 23, 12], // Sun-Sat
};

const DAYS_EN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAYS_AR = ['أ', 'ا', 'ث', 'أ', 'خ', 'ج', 'س'];

/* ══════════════════════════════════════
   QuranStatsCard
   ══════════════════════════════════════ */
const QuranStatsCard = ({ onOpenDetail }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  /* Entry animation */
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  /* Progress bar animation */
  const progressAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: MOCK.khatmaProgress,
      duration: 1000,
      delay: 300,
      useNativeDriver: false,
    }).start();
  }, []);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const days = isRTL ? DAYS_AR : DAYS_EN;
  const maxBar = Math.max(...MOCK.weeklyData, 1);

  const bgSubtle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';
  const accentBg = isDark ? 'rgba(27,158,142,0.12)' : 'rgba(27,158,142,0.08)';

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onOpenDetail}
      disabled={!onOpenDetail}
    >
    <Animated.View
      style={[
        styles.wrapper,
        {
          backgroundColor: colors.surface,
          shadowColor: colors.cardShadow,
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {/* ── Header ── */}
      <View style={[styles.header, isRTL && styles.rowRTL]}>
        <View style={[styles.headerLeft, isRTL && styles.rowRTL]}>
          <View style={[styles.headerIconWrap, { backgroundColor: accentBg }]}>
            <MaterialCommunityIcons name="chart-arc" size={18} color={colors.primary} />
          </View>
          <Text style={[styles.headerTitle, { color: colors.text }, isRTL && arBold]}>
            {t('statsTitle')}
          </Text>
        </View>
        <Text style={[
          styles.headerPeriod,
          { color: colors.primary, backgroundColor: accentBg },
          isRTL && arSemi,
        ]}>
          {t('statsThisWeek')}
        </Text>
      </View>

      {/* ── Time cards (Today / Week / Month) ── */}
      <View style={[styles.timeRow, isRTL && styles.rowRTL]}>
        {/* Today */}
        <View style={[
          styles.timeCard,
          styles.timeHighlight,
          { backgroundColor: accentBg, borderColor: colors.primary },
        ]}>
          <Text style={[styles.timeLabel, { color: colors.primary }, isRTL && arSemi]}>
            {t('statsToday')}
          </Text>
          <Text style={[styles.timeValue, { color: colors.primary }, isRTL && arBold]}>
            {MOCK.todayMinutes}
          </Text>
          <Text style={[styles.timeUnit, { color: colors.primary }, isRTL && arReg]}>
            {t('statsMinutes')}
          </Text>
        </View>

        {/* Week */}
        <View style={[styles.timeCard, { backgroundColor: bgSubtle }]}>
          <Text style={[styles.timeLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
            {t('statsWeek')}
          </Text>
          <Text style={[styles.timeValue, { color: colors.text }, isRTL && arBold]}>
            {MOCK.weekMinutes}
          </Text>
          <Text style={[styles.timeUnit, { color: colors.textSecondary }, isRTL && arReg]}>
            {t('statsMinutes')}
          </Text>
        </View>

        {/* Month */}
        <View style={[styles.timeCard, { backgroundColor: bgSubtle }]}>
          <Text style={[styles.timeLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
            {t('statsMonth')}
          </Text>
          <Text style={[styles.timeValue, { color: colors.text }, isRTL && arBold]}>
            {MOCK.monthMinutes}
          </Text>
          <Text style={[styles.timeUnit, { color: colors.textSecondary }, isRTL && arReg]}>
            {t('statsMinutes')}
          </Text>
        </View>
      </View>

      {/* ── Weekly mini chart ── */}
      <View style={[styles.chartRow, isRTL && styles.rowRTL]}>
        {MOCK.weeklyData.map((val, i) => {
          const h = Math.max((val / maxBar) * 36, 4);
          const isToday = i === new Date().getDay();
          return (
            <View key={i} style={styles.chartBarWrap}>
              <View
                style={[
                  styles.chartBar,
                  {
                    height: h,
                    backgroundColor: isToday ? colors.primary : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'),
                  },
                ]}
              />
              <Text style={[
                styles.chartDayLabel,
                {
                  color: isToday ? colors.primary : colors.textSecondary,
                  fontWeight: isToday ? '800' : '500',
                },
                isRTL && arSemi,
              ]}>
                {days[i]}
              </Text>
            </View>
          );
        })}
      </View>

      {/* ── Stats strip (Streak / Pages / Surahs) ── */}
      <View style={[styles.statsStrip, isRTL && styles.rowRTL]}>
        {/* Streak */}
        <View style={[styles.statChip, { backgroundColor: bgSubtle }]}>
          <View style={[styles.statChipIcon, { backgroundColor: 'rgba(255,140,0,0.12)' }]}>
            <Ionicons name="flame" size={14} color="#FF8C00" />
          </View>
          <View>
            <Text style={[styles.statChipValue, { color: colors.text }, isRTL && arBold]}>
              {MOCK.streak}
            </Text>
            <Text style={[styles.statChipLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
              {t('statsStreak')}
            </Text>
          </View>
        </View>

        {/* Pages */}
        <View style={[styles.statChip, { backgroundColor: bgSubtle }]}>
          <View style={[styles.statChipIcon, { backgroundColor: 'rgba(100,149,237,0.12)' }]}>
            <Ionicons name="document-text" size={14} color="#6495ED" />
          </View>
          <View>
            <Text style={[styles.statChipValue, { color: colors.text }, isRTL && arBold]}>
              {MOCK.pagesRead}
            </Text>
            <Text style={[styles.statChipLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
              {t('statsPages')}
            </Text>
          </View>
        </View>

        {/* Completed Surahs */}
        <View style={[styles.statChip, { backgroundColor: bgSubtle }]}>
          <View style={[styles.statChipIcon, { backgroundColor: 'rgba(80,200,120,0.12)' }]}>
            <Ionicons name="checkmark-done" size={14} color="#50C878" />
          </View>
          <View>
            <Text style={[styles.statChipValue, { color: colors.text }, isRTL && arBold]}>
              {MOCK.completedSurahs}
            </Text>
            <Text style={[styles.statChipLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
              {t('statsSurahs')}
            </Text>
          </View>
        </View>
      </View>

      {/* ── Khatma progress bar ── */}
      <View style={styles.khatmaSection}>
        <View style={[styles.khatmaRow, isRTL && styles.rowRTL]}>
          <Text style={[styles.khatmaLabel, { color: colors.text }, isRTL && arSemi]}>
            {t('statsKhatma')}
          </Text>
          <Text style={[styles.khatmaPercent, { color: colors.primary }, isRTL && arBold]}>
            {Math.round(MOCK.khatmaProgress * 100)}%
          </Text>
        </View>
        <View style={[styles.progressBarBg, { backgroundColor: bgSubtle }]}>
          <Animated.View
            style={[
              styles.progressBarFill,
              { width: progressWidth, backgroundColor: colors.primary },
              isRTL && { alignSelf: 'flex-end' }
            ]}
          />
        </View>
      </View>

      {/* ── Bottom info (Most Read + Listening) ── */}
      <View style={[styles.infoRow, isRTL && styles.rowRTL]}>
        {/* Most Read Surah */}
        <View style={[styles.infoCard, { backgroundColor: bgSubtle }]}>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
            {t('statsMostRead')}
          </Text>
          <Text style={[styles.infoValue, { color: colors.text }, isRTL && arBold]}>
            {isRTL ? MOCK.mostReadSurahAr : MOCK.mostReadSurah}
          </Text>
          <Text style={[styles.infoSub, { color: colors.textSecondary }, isRTL && arReg]}>
            {t('statsMostReadSub')}
          </Text>
        </View>

        {/* Listening Time */}
        <View style={[styles.infoCard, { backgroundColor: bgSubtle }]}>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }, isRTL && arSemi]}>
            {t('statsListening')}
          </Text>
          <Text style={[styles.infoValue, { color: colors.text }, isRTL && arBold]}>
            {Math.floor(MOCK.listeningMinutes / 60)}h {MOCK.listeningMinutes % 60}m
          </Text>
          <Text style={[styles.infoSub, { color: colors.textSecondary }, isRTL && arReg]}>
            {t('statsListeningSub')}
          </Text>
        </View>
      </View>
    </Animated.View>
    </TouchableOpacity>
  );
};

export default QuranStatsCard;
