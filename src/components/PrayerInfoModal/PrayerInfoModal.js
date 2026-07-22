import React, { useRef } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  Animated, ScrollView, StatusBar,
} from 'react-native';
import { styles } from './PrayerInfoModal.styles';

/* Safe rgba() — avoids 8-digit hex crashes */
const hexToRgba = (hex, alpha) => {
  const h = String(hex).replace('#', '');
  if (h.length !== 6) return 'rgba(0,0,0,' + alpha + ')';
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
};

const HERO_HEIGHT = 300;
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import useTimeFormat from '../../utils/useTimeFormat';
import { formatNumber } from '../../utils/formatUtils';

/* ══════════════════════════════════════
   Prayer data — info, hadith, sunnah steps, benefits
   ══════════════════════════════════════ */
const PRAYER_INFO = {
  subuh: {
    gradient: ['#0A0A1A', '#1A1A3E', '#2B2B6E'],
    icon: 'moon-outline',
  },
  fajr: {
    gradient: ['#0F1A2E', '#1A3A5E', '#2E6B9E'],
    icon: 'weather-sunset-up',
  },
  dhuhr: {
    gradient: ['#2C1A00', '#6B4400', '#C07800'],
    icon: 'weather-sunny',
  },
  asr: {
    gradient: ['#3E1200', '#8B3A00', '#D4600A'],
    icon: 'weather-sunset',
  },
  maghrib: {
    gradient: ['#1A003E', '#4A1580', '#8B30CC'],
    icon: 'weather-sunset-down',
  },
  isha: {
    gradient: ['#0C0C1E', '#1A1A3E', '#2B2B6E'],
    icon: 'weather-night',
  },
};

/* Canonical key aliases — maps legacy keys to standard entries */
PRAYER_INFO.dzuhr = PRAYER_INFO.dhuhr;
PRAYER_INFO.ashr = PRAYER_INFO.asr;

/* ══════════════════════════════════════
   Modal Component
   ══════════════════════════════════════ */
const PrayerInfoModal = ({ visible, prayerKey, prayerTimes, onClose }) => {
  const { colors } = useTheme();
  const { i18n, t } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const { formatPrayerTime } = useTimeFormat();

  if (!prayerKey) return null;

  // Standardize the key for INFO object lookup (fajr, dhuhr, asr, maghrib, isha)
  const info = PRAYER_INFO[prayerKey];
  if (!info) return null;

  // Use real prayer time from context, fallback to static if not available
  const rawTime = prayerTimes?.[prayerKey];
  const time = rawTime ? formatNumber(formatPrayerTime(rawTime), isRTL) : '';

  // Get translated name
  const name = t(prayerKey);

  // Fetch all text data from i18n
  // Note: we use returnObjects: true for arrays. 
  // We wrap in Array.isArray to catch cases where t() returns the key string if missing.
  const descRaw = t(`prayer_info_${prayerKey}.desc`);
  const hadithRaw = t(`prayer_info_${prayerKey}.hadith`);
  const benefitsRaw = t(`prayer_info_${prayerKey}.benefits`, { returnObjects: true });
  const rakatsRaw = t(`prayer_info_${prayerKey}.rakats`);
  const stepsRaw = t(`prayer_info_${prayerKey}.steps`, { returnObjects: true });
  const surahRaw = t(`prayer_info_${prayerKey}.surah`);

  // Safe fallbacks
  const desc = typeof descRaw === 'string' ? descRaw : '';
  const hadith = typeof hadithRaw === 'string' ? hadithRaw : '';
  const benefits = Array.isArray(benefitsRaw) ? benefitsRaw : [];
  const rakats = typeof rakatsRaw === 'string' ? rakatsRaw : '';
  const steps = Array.isArray(stepsRaw) ? stepsRaw : [];
  const surah = typeof surahRaw === 'string' ? surahRaw : '';

  /* Overlay animations */
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, HERO_HEIGHT * 0.55],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const headerScale = scrollY.interpolate({
    inputRange: [-50, 0],
    outputRange: [1.04, 1],
    extrapolate: 'clamp',
  });
  const sheetRadius = scrollY.interpolate({
    inputRange: [0, HERO_HEIGHT * 0.75],
    outputRange: [28, 0],
    extrapolate: 'clamp',
  });

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />

        {/* ── Fixed hero — fades behind the rising content sheet ── */}
        <Animated.View
          style={[styles.hero, { opacity: headerOpacity, transform: [{ scale: headerScale }] }]}
          pointerEvents="none"
        >
          <LinearGradient
            colors={info.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.heroGradient, { paddingTop: insets.top + 16 }]}
          >
            <View style={styles.star1}>
              <MaterialCommunityIcons name="star-four-points" size={30} color="rgba(255,255,255,0.06)" />
            </View>
            <View style={styles.star2}>
              <MaterialCommunityIcons name="star-four-points" size={20} color="rgba(255,255,255,0.05)" />
            </View>
            <View style={[styles.heroContent, isRTL && { alignItems: 'center' }]}>

              <Text style={[styles.heroName, isRTL && { fontFamily: 'Cairo_700Bold' }]}>{name}</Text>
              <Text style={[styles.heroTime, isRTL && { fontFamily: 'Cairo_600SemiBold' }]}>{time}</Text>
              <View style={[styles.rakatPill, isRTL && styles.rowRTL]}>
                <MaterialCommunityIcons name="hands-pray" size={14} color="#FFFFFF" />
                <Text style={styles.rakatText}>{rakats}</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* ── Close — always visible ── */}
        <TouchableOpacity
          onPress={onClose}
          style={[styles.closeBtn, { top: Math.max(insets.top + 12, 44) }, isRTL ? { right: 16, left: undefined } : { left: 16 }]}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-down" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        {/* ── Scrollable content sheet ── */}
        <Animated.ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, { paddingTop: HERO_HEIGHT, paddingBottom: insets.bottom + 40 }]}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: false }
          )}
        >
          <Animated.View style={[styles.sheetWrap, {
            backgroundColor: colors.background,
            borderTopLeftRadius: sheetRadius,
            borderTopRightRadius: sheetRadius,
            paddingHorizontal: 20,
            paddingBottom: 20,
            gap: 16,
          }]}>
            <View style={[styles.sheetHandle, { backgroundColor: 'rgba(142,142,147,0.4)' }]} />
            {/* About */}
            <View style={[styles.section, { backgroundColor: colors.surface }]}>
              <View style={[styles.sectionHeader, isRTL && styles.rowRTL]}>
                <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {t('whatIsPrayer', { name })}
                </Text>
              </View>
              <Text style={[styles.bodyText, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
                {desc}
              </Text>
            </View>

            {/* Hadith */}
            <View style={[styles.hadithCard, { backgroundColor: hexToRgba(colors.primary, 0.08), borderLeftColor: colors.primary }]}>
              <MaterialCommunityIcons name="format-quote-open" size={28} color={colors.primary} style={styles.quoteIcon} />
              <Text style={[styles.hadithText, { color: colors.text }, isRTL && styles.textRTL]}>
                {hadith}
              </Text>
            </View>

            {/* How to Pray (Sunnah steps) */}
            <View style={[styles.section, { backgroundColor: colors.surface }]}>
              <View style={[styles.sectionHeader, isRTL && styles.rowRTL]}>
                <MaterialCommunityIcons name="hands-pray" size={20} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {t('howToPraySunnah')}
                </Text>
              </View>

              {steps.map((step, i) => (
                <View key={i} style={[styles.stepRow, isRTL && styles.rowRTL]}>
                  <View style={[styles.stepNum, { backgroundColor: colors.primary }]}>
                    <Text style={styles.stepNumText}>{i + 1}</Text>
                  </View>
                  <Text style={[styles.stepText, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
                    {/* strip the leading "1. " added for EN strings */}
                    {step.replace(/^\d+\.\s*/, '')}
                  </Text>
                </View>
              ))}

              {/* Surah tip */}
              <View style={[styles.surahTip, { backgroundColor: hexToRgba(colors.primary, 0.07), borderColor: hexToRgba(colors.primary, 0.22) }]}>
                <Ionicons name="book-outline" size={16} color={colors.primary} />
                <Text style={[styles.surahText, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
                  <Text style={{ color: colors.primary, fontWeight: '700' }}>
                    {t('whatToRecite') + ' '}
                  </Text>
                  {surah}
                </Text>
              </View>
            </View>

            {/* Benefits */}
            <View style={[styles.section, { backgroundColor: colors.surface }]}>
              <View style={[styles.sectionHeader, isRTL && styles.rowRTL]}>
                <Ionicons name="sparkles-outline" size={20} color={colors.primary} />
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {t('benefitsVirtues')}
                </Text>
              </View>
              {benefits.map((benefit, i) => (
                <View key={i} style={[styles.benefitRow, isRTL && styles.rowRTL]}>
                  <View style={[styles.benefitDot, { backgroundColor: colors.primary }]} />
                  <Text style={[styles.benefitText, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
                    {benefit}
                  </Text>
                </View>
              ))}
            </View>

            {/* Reminder button */}
            <TouchableOpacity
              style={[styles.reminderBtn, { backgroundColor: colors.primary }]}
              activeOpacity={0.8}
            >
              <Ionicons name="notifications-outline" size={18} color="#FFFFFF" />
              <Text style={styles.reminderBtnText}>
                {t('setReminder', { name })}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.ScrollView>
      </View>
    </Modal>
  );
};


export default PrayerInfoModal;
