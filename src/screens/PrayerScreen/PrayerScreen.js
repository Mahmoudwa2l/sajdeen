import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Animated,
  Dimensions,
} from 'react-native';
import React, { useState, useEffect, useRef } from 'react';
import { styles } from './PrayerScreen.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import Svg, { Path, Circle, G, Rect, Defs, RadialGradient as SvgRadialGradient, Stop } from 'react-native-svg';
import PrayerInfoModal from '../../components/PrayerInfoModal';
import TasbeehModal from '../../components/TasbeehModal';
import IslamicCalendarModal from '../../components/IslamicCalendarModal';
import ZakatCalculatorModal from '../../components/ZakatCalculatorModal';
import QiblaModal from '../../components/QiblaModal';
import useSharedPrayerTimes from '../../utils/PrayerTimesContext';
import useTimeFormat from '../../utils/useTimeFormat';
import {
  PRAYER_KEYS,
  PRAYER_META,
  FALLBACK_TIMES,
  getPrayerStatus,
} from '../../utils/prayerUtils';
import { formatNumber } from '../../utils/formatUtils';

/* ── Decorative Prayer Icon SVG (background) ── */
const PrayerIconBg = ({ isRTL }) => (
  <View
    style={{
      position: 'absolute',
      right: isRTL ? undefined : -20,
      left: isRTL ? -20 : undefined,
      bottom: 10,
      opacity: 0.08,
      transform: isRTL ? [{ scaleX: -1 }] : [],
    }}
    pointerEvents="none"
  >
    <Svg width={200} height={200} viewBox="0 0 200 200" fill="none">
      {/* Mosque dome */}
      <Path
        d="M100 20 Q100 20 60 80 Q50 95 50 110 L50 180 L150 180 L150 110 Q150 95 140 80 Q100 20 100 20Z"
        fill="#FFFFFF"
      />
      {/* Inner dome arch */}
      <Path
        d="M100 45 Q80 80 75 110 L125 110 Q120 80 100 45Z"
        fill="#FFFFFF"
        opacity={0.5}
      />
      {/* Minaret left */}
      <Rect x="30" y="60" width="14" height="120" rx="3" fill="#FFFFFF" />
      <Path d="M30 60 Q37 35 44 60Z" fill="#FFFFFF" />
      {/* Minaret right */}
      <Rect x="156" y="60" width="14" height="120" rx="3" fill="#FFFFFF" />
      <Path d="M156 60 Q163 35 170 60Z" fill="#FFFFFF" />
      {/* Crescent on dome */}
      <G transform="translate(100, 12)">
        <Circle cx="0" cy="0" r="6" fill="#FFFFFF" />
        <Circle cx="2" cy="-1" r="5" fill="#FFFFFF" opacity={0.3} />
      </G>
      {/* Crescent on left minaret */}
      <G transform="translate(37, 30)">
        <Circle cx="0" cy="0" r="3.5" fill="#FFFFFF" />
        <Circle cx="1.5" cy="-0.5" r="2.8" fill="#FFFFFF" opacity={0.3} />
      </G>
      {/* Crescent on right minaret */}
      <G transform="translate(163, 30)">
        <Circle cx="0" cy="0" r="3.5" fill="#FFFFFF" />
        <Circle cx="1.5" cy="-0.5" r="2.8" fill="#FFFFFF" opacity={0.3} />
      </G>
      {/* Door */}
      <Path
        d="M88 180 L88 145 Q100 130 112 145 L112 180Z"
        fill="#FFFFFF"
        opacity={0.4}
      />
      {/* Windows */}
      <Circle cx="80" cy="120" r="6" fill="#FFFFFF" opacity={0.35} />
      <Circle cx="120" cy="120" r="6" fill="#FFFFFF" opacity={0.35} />
      {/* Decorative base line */}
      <Rect x="25" y="178" width="150" height="4" rx="2" fill="#FFFFFF" opacity={0.3} />
    </Svg>
  </View>
);

/* ── Decorative stars pattern ── */
const StarsPattern = () => (
  <View
    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
    pointerEvents="none"
  >
    <Svg width="100%" height="100%" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" fill="none">
      {/* Stars scattered across the header */}
      <Circle cx="50" cy="30" r="1.2" fill="#FFFFFF" opacity={0.25} />
      <Circle cx="120" cy="55" r="0.8" fill="#FFFFFF" opacity={0.18} />
      <Circle cx="200" cy="20" r="1" fill="#FFFFFF" opacity={0.22} />
      <Circle cx="280" cy="45" r="0.9" fill="#FFFFFF" opacity={0.2} />
      <Circle cx="340" cy="25" r="1.1" fill="#FFFFFF" opacity={0.15} />
      <Circle cx="80" cy="80" r="0.7" fill="#FFFFFF" opacity={0.12} />
      <Circle cx="160" cy="40" r="0.6" fill="#FFFFFF" opacity={0.2} />
      <Circle cx="310" cy="70" r="0.85" fill="#FFFFFF" opacity={0.16} />
      <Circle cx="370" cy="55" r="0.5" fill="#FFFFFF" opacity={0.18} />
      <Circle cx="30" cy="60" r="0.6" fill="#FFFFFF" opacity={0.14} />
      {/* Larger glowing stars */}
      <Circle cx="90" cy="45" r="1.5" fill="#FFFFFF" opacity={0.1} />
      <Circle cx="250" cy="35" r="1.8" fill="#FFFFFF" opacity={0.08} />
      <Circle cx="350" cy="40" r="1.3" fill="#FFFFFF" opacity={0.1} />
    </Svg>
  </View>
);

/* ── Build display list from computed times ── */
const buildPrayers = (times) =>
  PRAYER_KEYS.map((key) => ({
    key,
    icon:  PRAYER_META[key].icon,
    time:  times[key] || '--:--',
    color: PRAYER_META[key].color,
  }));

/* ─────────────────────────────────────────
   Single prayer row — DuaScreen card style
   ───────────────────────────────────────── */
const PrayerRow = React.memo(({ prayer, isCurrent, isNext, colors, isRTL, t, onPress, formatPrayerTime }) => {
  /* ── Current: scale pulse ── */
  const pulse = useRef(new Animated.Value(1)).current;

  /* ── Next: slow opacity breath ── */
  const glow = useRef(new Animated.Value(1)).current;

  /* ── Next: blinking dot ── */
  const dot = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    pulse.stopAnimation();
    glow.stopAnimation();
    dot.stopAnimation();

    if (isCurrent) {
      /* Energetic scale pulse for the active prayer */
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.03, duration: 800, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    } else if (isNext) {
      /* Slow breathe — whole row opacity */
      Animated.loop(
        Animated.sequence([
          Animated.timing(glow, { toValue: 0.65, duration: 1400, useNativeDriver: true }),
          Animated.timing(glow, { toValue: 1, duration: 1400, useNativeDriver: true }),
        ])
      ).start();

      /* Faster blink on the dot */
      Animated.loop(
        Animated.sequence([
          Animated.timing(dot, { toValue: 0.15, duration: 600, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulse.setValue(1);
      glow.setValue(1);
      dot.setValue(1);
    }

    return () => {
      pulse.stopAnimation();
      glow.stopAnimation();
      dot.stopAnimation();
    };
  }, [isCurrent, isNext]);

  /* Derive background + border per state */
  const rowBg = isCurrent
    ? colors.primaryLight
    : isNext
    ? prayer.color + '14'
    : colors.background;

  const borderColor = isCurrent
    ? colors.primary + '55'
    : isNext
    ? prayer.color + '70'
    : 'transparent';

  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
      <Animated.View
        style={[
          styles.prayerRow,
          isRTL && styles.rowRTL,
          {
            backgroundColor: rowBg,
            borderColor,
            borderWidth: (isCurrent || isNext) ? 1.5 : 0,
            borderStyle: isNext && !isCurrent ? 'dashed' : 'solid',
            /* current → scale, next → opacity breath */
            transform: isCurrent ? [{ scale: pulse }] : [],
            opacity: isNext && !isCurrent ? glow : 1,
          },
        ]}
      >
        {/* ── Vector icon ── */}
        <View
          style={[styles.prayerIcon, { backgroundColor: prayer.color + '20' }]}
        >
          <MaterialCommunityIcons name={prayer.icon} size={20} color={prayer.color} />
        </View>

        {/* Name + badge */}
        <View style={[styles.prayerMid, isRTL && styles.rowRTL]}>
          <Text
            style={[
              styles.prayerName,
              {
                color: isCurrent
                  ? colors.primary
                  : isNext
                  ? prayer.color
                  : colors.text,
              },
            ]}
          >
            {t(prayer.key)}
          </Text>

          {/* NOW badge */}
          {isCurrent && (
            <View style={[styles.badge, { backgroundColor: colors.primary }]}>
              <Text style={styles.badgeText}>{t('now')}</Text>
            </View>
          )}

          {/* NEXT badge + animated dot */}
          {isNext && !isCurrent && (
            <View style={[styles.nextGroup, isRTL && styles.rowRTL]}>
              {/* Pulsing dot */}
              <Animated.View
                style={[
                  styles.nextDot,
                  { backgroundColor: prayer.color, opacity: dot },
                ]}
              />
              <View
                style={[
                  styles.badge,
                  { backgroundColor: prayer.color + '22', borderColor: prayer.color + '80', borderWidth: 1 },
                ]}
              >
                <Text style={[styles.badgeText, { color: prayer.color }]}>{t('next')}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Time */}
        <Text
          style={[
            styles.prayerTime,
            {
              color: isCurrent
                ? colors.primary
                : isNext
                ? prayer.color
                : colors.text,
              fontWeight: isNext && !isCurrent ? '800' : '700',
            },
          ]}
        >
          {formatNumber(formatPrayerTime(prayer.time), isRTL)}
        </Text>

        {/* Chevron */}
        <Ionicons
          name={isRTL ? 'chevron-back' : 'chevron-forward'}
          size={16}
          color={isNext && !isCurrent ? prayer.color : colors.textSecondary}
          style={isRTL ? { marginRight: 4 } : { marginLeft: 4 }}
        />
      </Animated.View>
    </TouchableOpacity>
  );
});

/* ─────────────────────────────────────────
   Live Clock — isolated to prevent full-screen rerenders
   ───────────────────────────────────────── */
const LiveClock = React.memo(({ colors, isRTL, formatClock }) => {
  const [now, setNow] = useState(new Date());
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const dateStr = now.toLocaleDateString(
    ['ar', 'ur'].includes(i18n.language) ? 'ar-EG' : 'en-GB',
    { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
  );

  const timeStr = formatClock(now);
  let mainTime = timeStr;
  let period = '';
  const markers = ['صباحاً', 'مساءً', 'AM', 'PM', 'ص', 'م'];
  for (const m of markers) {
    if (mainTime.includes(m)) {
      mainTime = mainTime.replace(m, '').trim();
      period = m;
      break;
    }
  }

  return (
    <View style={[isRTL && { alignItems: 'flex-end' }]}>
      <View style={[styles.timeRow, isRTL && styles.rowRTL]}>
        <Text style={[styles.clockText, isRTL && styles.textRTL]}>{formatNumber(mainTime, isRTL)}</Text>
        {period ? <Text style={[styles.periodText, isRTL && { marginTop: 8 }]}>{period}</Text> : null}
      </View>
      <Text style={[styles.dateText, isRTL && styles.textRTL]}>{dateStr}</Text>
    </View>
  );
});

/* ─────────────────────────────────────────
   Tool card — matches QuickActions style
   ───────────────────────────────────────── */
const ToolCard = React.memo(({ label, sub, icon, pack, gradient, onPress, colors, isRTL }) => (
  <TouchableOpacity
    style={[styles.toolCard, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}
    activeOpacity={0.7}
    onPress={onPress}
  >
    <View style={[styles.toolCardInner, isRTL && styles.rowRTL]}>
      <View
        style={[styles.toolIcon, { backgroundColor: colors.primary + '20' }]}
      >
        {pack === 'ion' ? <Ionicons name={icon} size={22} color={colors.primary} /> : <MaterialCommunityIcons name={icon} size={22} color={colors.primary} />}
      </View>
      <View style={[styles.toolText, isRTL && { alignItems: 'flex-end' }]}>
        <Text style={[styles.toolLabel, { color: colors.text }]}>{label}</Text>
        <Text style={[styles.toolSub, { color: colors.textSecondary }]}>{sub}</Text>
      </View>
      <Ionicons
        name={isRTL ? 'chevron-back' : 'chevron-forward'}
        size={16}
        color={colors.textSecondary}
      />
    </View>
  </TouchableOpacity>
));

/* ══════════════════ Main Screen ══════════════════ */
const PrayerScreen = () => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const { formatPrayerTime, formatClock } = useTimeFormat();



  /* Prayer times */
  const { prayerTimes, locationName, error: locationError } = useSharedPrayerTimes();
  const [status, setStatus] = useState(() => getPrayerStatus(FALLBACK_TIMES));

  useEffect(() => {
    setStatus(getPrayerStatus(prayerTimes));
    const id = setInterval(() => setStatus(getPrayerStatus(prayerTimes)), 60000);
    return () => clearInterval(id);
  }, [prayerTimes]);

  /* Modal states */
  const [selectedPrayer, setSelectedPrayer] = useState(null);
  const [tasbeehVisible,  setTasbeehVisible]  = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [zakatVisible,    setZakatVisible]    = useState(false);
  const [qiblaVisible,    setQiblaVisible]    = useState(false);

  const PRAYERS    = buildPrayers(prayerTimes);
  const nextPrayer = PRAYERS[status.nextIdx] || PRAYERS[0];

  /* Tools list */
  const TOOLS = [
    {
      key: 'tasbeeh',
      label: t('tasbeehLabel'),
      sub: t('tasbeehSub'),
      icon: 'counter', pack: 'mci',
      gradient: ['#10B981', '#059669'],
      onPress: () => setTasbeehVisible(true),
    },
    {
      key: 'calendar',
      label: t('calendarLabel'),
      sub: t('calendarSub'),
      icon: 'calendar-star', pack: 'mci',
      gradient: ['#6366F1', '#8B5CF6'],
      onPress: () => setCalendarVisible(true),
    },
    {
      key: 'zakat',
      label: t('zakatLabel'),
      sub: t('zakatSub'),
      icon: 'calculator-outline', pack: 'ion',
      gradient: ['#F59E0B', '#F97316'],
      onPress: () => setZakatVisible(true),
    },
    {
      key: 'qibla',
      label: t('qibla'),
      sub: t('qiblaSub'),
      icon: 'compass-outline', pack: 'ion',
      gradient: ['#3B82F6', '#6366F1'],
      onPress: () => setQiblaVisible(true),
    },
  ];

  const scrollY = useRef(new Animated.Value(0)).current;

  return (
    <>
      <StatusBar translucent barStyle="light-content" backgroundColor="transparent" />

      <Animated.ScrollView
        style={styles.container}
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
          {/* ── Enhanced Header — prayer-themed gradient with mosque silhouette ── */}
        <LinearGradient
          colors={[colors.headerGradientStart, colors.headerGradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingTop: insets.top + 40 }]}
        >
          {/* Stars pattern across the sky */}
          <StarsPattern />

          {/* Mosque silhouette icon in background */}
          <PrayerIconBg isRTL={isRTL} />

          {/* Decorative circles — enhanced with more layers */}
          <View style={[styles.decCircle1, isRTL ? { right: undefined, left: -30 } : { right: -30 }]} />
          <View style={[styles.decCircle2, isRTL ? { right: undefined, left: 80 } : { right: 80 }]} />
          <View style={[styles.decCircle3, isRTL ? { right: undefined, left: 20 } : { right: 20 }]} />

          {/* Soft radial glow behind the clock */}
          <View style={[styles.glowOrb, isRTL ? { right: undefined, left: 30 } : { left: 30 }]} />

          {/* Live clock — isolated component to prevent full-tree rerenders */}
          <LiveClock colors={colors} isRTL={isRTL} formatClock={formatClock} />

          {/* Next prayer pill */}
          <View style={[styles.nextPill, isRTL && styles.rowRTL, isRTL && { alignSelf: 'flex-end' }]}>
            <Ionicons name="time-outline" size={13} color="rgba(255,255,255,0.9)" />
            <Text style={styles.nextPillText}>
              {t('next')}: {t(nextPrayer.key)}
              {"  ·  "}
              {formatNumber(status.h > 0 ? `${status.h}${t('hoursShort')} ${status.m}${t('minsShort')}` : `${status.m}${t('minsShort')}`, isRTL)}
            </Text>
          </View>

          {/* Location pill */}
          {!!(locationName || locationError) && (
            <View style={[styles.locationPill, isRTL && styles.rowRTL, isRTL && { alignSelf: 'flex-end' }]}>
              <Ionicons name="location-sharp" size={11} color="rgba(255,255,255,0.85)" />
              <Text style={styles.locationText} numberOfLines={1}>
                {' '}
                {locationError
                  ? t('locationUnavailable')
                  : locationName}
              </Text>
            </View>
          )}
        </LinearGradient>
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
            marginTop: -80, // Override the -24, pull it higher
            zIndex: 1,
            elevation: 10,
          }
        ]}>

          {/* ── Prayer times card ── */}
          <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
            {/* Card header */}
            <View style={[styles.cardHeader, isRTL && styles.rowRTL]}>
              <View style={[styles.cardHeaderLeft, isRTL && styles.rowRTL]}>
                <View style={[styles.cardIconCircle, { backgroundColor: colors.primaryLight }]}>
                  <MaterialCommunityIcons name="clock-time-five-outline" size={18} color={colors.primary} />
                </View>
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {t('prayerTimesTitle')}
                </Text>
              </View>
              <Text style={[styles.cardSub, { color: colors.textSecondary }]}>
                {t('basedOnLocation')}
              </Text>
            </View>

            {/* Prayer rows */}
            <View style={styles.prayerList}>
              {PRAYERS.map((prayer, i) => (
                <PrayerRow
                  key={prayer.key}
                  prayer={prayer}
                  isCurrent={i === status.currentIdx}
                  isNext={i === status.nextIdx}
                  colors={colors}
                  isRTL={isRTL}
                  t={t}
                  formatPrayerTime={formatPrayerTime}
                  onPress={() => setSelectedPrayer(prayer.key)}
                />
              ))}
            </View>
          </View>

          {/* ── Section label — matches DuaScreen ── */}
          <Text style={[styles.sectionLabel, { color: colors.primary }, isRTL && styles.textRTL]}>
            {t('islamicTools')}
          </Text>

          {/* ── Tools list — DuaScreen card style ── */}
          <View style={styles.toolsList}>
            {TOOLS.map((tool) => (
              <ToolCard
                key={tool.key}
                label={tool.label}
                sub={tool.sub}
                icon={tool.icon}
                pack={tool.pack}
                gradient={tool.gradient}
                onPress={tool.onPress}
                colors={colors}
                isRTL={isRTL}
              />
            ))}
          </View>

        </View>
      </Animated.ScrollView>

      {/* ── Modals ── */}
      <PrayerInfoModal
        visible={selectedPrayer !== null}
        prayerKey={selectedPrayer}
        prayerTimes={prayerTimes}
        onClose={() => setSelectedPrayer(null)}
      />
      <TasbeehModal
        visible={tasbeehVisible}
        onClose={() => setTasbeehVisible(false)}
      />
      <IslamicCalendarModal
        visible={calendarVisible}
        onClose={() => setCalendarVisible(false)}
      />
      <ZakatCalculatorModal
        visible={zakatVisible}
        onClose={() => setZakatVisible(false)}
      />
      <QiblaModal
        visible={qiblaVisible}
        onClose={() => setQiblaVisible(false)}
      />
    </>
  );
};


export default PrayerScreen;
