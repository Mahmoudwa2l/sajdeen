import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Animated,
} from 'react-native';
import { styles } from './PrayerScreen.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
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
        {/* ── Gradient icon ── */}
        <LinearGradient
          colors={[prayer.color, prayer.color + 'BB']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.prayerIcon}
        >
          <MaterialCommunityIcons name={prayer.icon} size={20} color="#FFF" />
        </LinearGradient>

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
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.toolIcon}
      >
        {pack === 'ion' ? <Ionicons name={icon} size={22} color="#FFF" /> : <MaterialCommunityIcons name={icon} size={22} color="#FFF" />}
      </LinearGradient>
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

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={colors.headerGradientStart} />
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* ── Header — same teal gradient as all other screens ── */}
        <LinearGradient
          colors={[colors.headerGradientStart, colors.headerGradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingTop: insets.top + 40 }]}
        >
          {/* Decorative circles */}
          <View style={[styles.decCircle1, isRTL ? { right: undefined, left: -30 } : { right: -30 }]} />
          <View style={[styles.decCircle2, isRTL ? { right: undefined, left: 80 } : { right: 80 }]} />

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

        {/* ── Content — same –24 overlap as HomeScreen / DuaScreen ── */}
        <View style={styles.content}>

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
      </ScrollView>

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
