import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  AppState,
  Linking,
  Platform,
} from 'react-native';
import React, { useState, useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';
import { styles } from './PrayerScreen.styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import PrayerInfoModal from '../../components/PrayerInfoModal';
import TasbeehModal from '../../components/TasbeehModal';
import IslamicCalendarModal from '../../components/IslamicCalendarModal';
import ZakatCalculatorModal from '../../components/ZakatCalculatorModal';
import QiblaModal from '../../components/QiblaModal';
import PrayerAlertSheet from '../../components/PrayerAlertSheet';
import PermissionGuideModal from '../../components/PermissionGuideModal';
import { SunPath } from '../../components/SunPath/SunPath';
import { DateSelector } from '../../components/DateSelector/DateSelector';
import { toHijri, HIJRI_MONTHS } from '../../utils/hijriUtils';
import { calcPrayerTimes, PRAYER_KEYS, PRAYER_META, FALLBACK_TIMES, getPrayerStatus } from '../../utils/prayerUtils';
import useSharedPrayerTimes from '../../utils/PrayerTimesContext';
import useTimeFormat from '../../utils/useTimeFormat';
import { formatNumber } from '../../utils/formatUtils';

/* ── Prayer icon colours per prayer ── */
const PRAYER_ICON_META = {
  fajr:    { icon: 'weather-night',        color: '#6366F1', bg: 'rgba(99,102,241,0.12)' },
  sunrise: { icon: 'weather-sunset-up',    color: '#FBBF24', bg: 'rgba(251,191,36,0.12)' },
  dhuhr:   { icon: 'weather-sunny',        color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
  asr:     { icon: 'weather-partly-cloudy',color: '#10B981', bg: 'rgba(16,185,129,0.12)' },
  maghrib: { icon: 'weather-sunset',       color: '#F97316', bg: 'rgba(249,115,22,0.12)' },
  isha:    { icon: 'moon-waning-crescent', color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)' },
};

/* ── Build list from computed times ── */
const buildPrayers = (times) =>
  PRAYER_KEYS.map((key) => ({
    key,
    time: times[key] || '--:--',
    ...PRAYER_ICON_META[key],
  }));

/* ── Individual prayer row ── */
const PrayerRow = React.memo(({ prayer, isCurrent, isRTL, t, onPress, formatPrayerTime, colors }) => {
  const activeBg = isCurrent ? colors.primaryLight || 'rgba(26,158,143,0.08)' : colors.surface;
  return (
    <TouchableOpacity activeOpacity={0.75} onPress={onPress}>
      <View style={[
        styles.prayerRow,
        { backgroundColor: activeBg },
        isCurrent && styles.prayerRowActive,
        isCurrent && { borderColor: colors.primary },
        isRTL && styles.rowRTL,
      ]}>
        {/* Left: icon + name */}
        <View style={[styles.prayerLeft, isRTL && styles.rowRTL]}>
          <View style={[styles.prayerIconCircle, { backgroundColor: isCurrent ? colors.primary + '20' : prayer.bg }]}>
            <MaterialCommunityIcons
              name={prayer.icon}
              size={20}
              color={isCurrent ? colors.primary : prayer.color}
            />
          </View>
          <View>
            <Text style={[styles.prayerName, { color: isCurrent ? colors.primary : colors.text }, isCurrent && styles.prayerNameActive, isRTL && { textAlign: 'right' }]}>
              {t(prayer.key)}
            </Text>
            {isCurrent && (
              <Text style={[styles.prayerSubtitle, { color: colors.primary, opacity: 0.7 }, isRTL && { textAlign: 'right' }]}>
                {t('currentPrayer', { defaultValue: 'Current Prayer' })}
              </Text>
            )}
          </View>
        </View>

        {/* Right: time */}
        <View style={[styles.prayerRight, isRTL && styles.rowRTL]}>
          <Text style={[styles.prayerTime, { color: isCurrent ? colors.primary : colors.textSecondary }, isCurrent && styles.prayerTimeActive]}>
            {formatNumber(formatPrayerTime(prayer.time), isRTL)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

/* ── Tool card ── */
const ToolCard = React.memo(({ label, sub, icon, pack, onPress, colors, isRTL }) => (
  <TouchableOpacity
    style={[styles.toolCard, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}
    activeOpacity={0.7}
    onPress={onPress}
  >
    <View style={[styles.toolCardInner, isRTL && styles.rowRTL]}>
      <View style={[styles.toolIcon, { backgroundColor: colors.primaryLight || colors.primary + '18' }]}>
        {pack === 'ion'
          ? <Ionicons name={icon} size={22} color={colors.primary} />
          : <MaterialCommunityIcons name={icon} size={22} color={colors.primary} />
        }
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
  const { formatPrayerTime } = useTimeFormat();

  /* Prayer times */
  const { prayerTimes: globalTimes, locationName, coords } = useSharedPrayerTimes();
  const [status, setStatus] = useState(() => getPrayerStatus(FALLBACK_TIMES));
  const [selectedDate, setSelectedDate] = useState(new Date());

  /* Notification permission state */
  const [notifDenied, setNotifDenied] = useState(false);
  const [notifDismissed, setNotifDismissed] = useState(false);

  /* Location permission state */
  const [locDenied, setLocDenied] = useState(false);
  const [locDismissed, setLocDismissed] = useState(false);

  const appState = useRef(AppState.currentState);

  const checkPermissions = async () => {
    try {
      const { status: notifStatus } = await Notifications.getPermissionsAsync();
      setNotifDenied(notifStatus !== 'granted');
    } catch (e) {}
    try {
      const { status: locStatus } = await Location.getForegroundPermissionsAsync();
      setLocDenied(locStatus !== 'granted');
    } catch (e) {}
  };

  useEffect(() => {
    checkPermissions();
    const sub = AppState.addEventListener('change', (nextState) => {
      if (appState.current.match(/inactive|background/) && nextState === 'active') {
        checkPermissions();
      }
      appState.current = nextState;
    });
    return () => sub.remove();
  }, []);

  const handleEnableNotifications = async () => {
    const { status: permStatus, canAskAgain } = await Notifications.getPermissionsAsync();
    if (permStatus === 'denied' && !canAskAgain) {
      setGuideType('notification');
    } else {
      const { status: newStatus } = await Notifications.requestPermissionsAsync();
      setNotifDenied(newStatus !== 'granted');
    }
  };

  const handleEnableLocation = async () => {
    const { status: permStatus, canAskAgain } = await Location.getForegroundPermissionsAsync();
    if (permStatus === 'denied' && !canAskAgain) {
      setGuideType('location');
    } else {
      const { status: newStatus } = await Location.requestForegroundPermissionsAsync();
      setLocDenied(newStatus !== 'granted');
    }
  };

  const isToday = selectedDate.toDateString() === new Date().toDateString();

  const displayTimes = (!isToday && coords)
    ? calcPrayerTimes(coords.latitude, coords.longitude, selectedDate)
    : globalTimes;

  useEffect(() => {
    if (isToday) {
      setStatus(getPrayerStatus(globalTimes));
      const id = setInterval(() => setStatus(getPrayerStatus(globalTimes)), 60000);
      return () => clearInterval(id);
    } else {
      setStatus({ currentIdx: -1, nextIdx: -1 });
    }
  }, [globalTimes, isToday]);

  const handlePrevDay = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 1);
    setSelectedDate(prev);
  };
  const handleNextDay = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 1);
    setSelectedDate(next);
  };
  const handleToday = () => setSelectedDate(new Date());

  const gregorianStr = selectedDate.toLocaleDateString(
    ['ar', 'ur'].includes(i18n.language) ? 'ar-EG' : 'en-GB',
    { weekday: 'long', day: 'numeric', month: 'long' }
  );
  const hijri = toHijri(selectedDate);
  const currentMonth = HIJRI_MONTHS[hijri.month - 1] || HIJRI_MONTHS[0];
  const hijriStr = `${t(currentMonth.id)} ${hijri.day}, ${hijri.year} AH`;

  /* Modal states */
  const [selectedPrayer, setSelectedPrayer] = useState(null);
  const [tasbeehVisible,  setTasbeehVisible]  = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [zakatVisible,    setZakatVisible]    = useState(false);
  const [qiblaVisible,    setQiblaVisible]    = useState(false);
  const [guideType,       setGuideType]       = useState(null);

  const PRAYERS = buildPrayers(displayTimes);

  const TOOLS = [
    { key: 'tasbeeh', label: t('tasbeehLabel'), sub: t('tasbeehSub'), icon: 'counter', pack: 'mci', onPress: () => setTasbeehVisible(true) },
    { key: 'calendar', label: t('calendarLabel'), sub: t('calendarSub'), icon: 'calendar-star', pack: 'mci', onPress: () => setCalendarVisible(true) },
    { key: 'zakat', label: t('zakatLabel'), sub: t('zakatSub'), icon: 'calculator-outline', pack: 'ion', onPress: () => setZakatVisible(true) },
    { key: 'qibla', label: t('qibla'), sub: t('qiblaSub'), icon: 'compass-outline', pack: 'ion', onPress: () => setQiblaVisible(true) },
  ];

  const NEXT_PRAYER = status.nextIdx >= 0 ? PRAYERS[status.nextIdx] : null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar translucent barStyle="light-content" backgroundColor="transparent" />

      <ScrollView
        style={[styles.container, { backgroundColor: 'transparent' }]}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* ═══════ HEADER ═══════ */}
        <View style={{ backgroundColor: colors.primary, paddingTop: insets.top, overflow: 'hidden' }}>

          {/* ── Background Icon (Top Right) ── */}
          <View style={{
            position: 'absolute',
            top: insets.top - 20,
            right: isRTL ? undefined : -30,
            left: isRTL ? -30 : undefined,
            opacity: 0.08,
            pointerEvents: 'none',
          }}>
            <MaterialCommunityIcons
              name={status.currentIdx >= 0 ? PRAYERS[status.currentIdx].icon : 'weather-sunny'}
              size={180}
              color="#FFF"
            />
          </View>

          {/* Title + location row */}
          <View style={[
            { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 32, paddingBottom: 0 },
            isRTL && styles.rowRTL,
          ]}>
            <View style={[{ flex: 1 }, isRTL && { alignItems: 'flex-end' }]}>
              <Text style={{ fontSize: 26, fontWeight: '800', color: '#FFF' }}>
                {t('prayerTimesTitle', { defaultValue: 'Prayer Times' })}
              </Text>
              {!!locationName && (
                <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }, isRTL && styles.rowRTL]}>
                  <Ionicons name="location-sharp" size={12} color="rgba(255,255,255,0.7)" />
                  <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '500' }}>
                    {locationName}
                  </Text>
                </View>
              )}
            </View>
            <PrayerAlertSheet triggerVariant="icon" />
          </View>

          {/* ── Sun Path & Date Selector Overlay ── */}
          <View style={{ position: 'relative', marginTop: -20 }}>
            <SunPath colors={colors} isRTL={isRTL} currentIdx={status.currentIdx} times={displayTimes} isToday={isToday} />

            <View style={{ position: 'absolute', bottom: 15, left: 0, right: 0 }}>
              <DateSelector
                selectedDate={selectedDate}
                onPrevDay={handlePrevDay}
                onNextDay={handleNextDay}
                onToday={handleToday}
                isToday={isToday}
                isRTL={isRTL}
                t={t}
                colors={colors}
                gregorianStr={gregorianStr}
                hijriStr={hijriStr}
                inHeader={true}
              />
            </View>
          </View>
        </View>

        {/* ═══════ CONTENT ═══════ */}
        <View style={[styles.content, { backgroundColor: colors.background }]}>

          {/* Notification permission reminder */}
          {notifDenied && !notifDismissed && (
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
                <Ionicons name="notifications-off" size={22} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{
                  fontSize: 13, fontWeight: '700', color: colors.text,
                  textAlign: isRTL ? 'right' : 'left',
                }}>
                  {t('notifDisabledTitle', { defaultValue: 'Notifications Disabled' })}
                </Text>
                <Text style={{
                  fontSize: 11, color: colors.textSecondary, marginTop: 2,
                  textAlign: isRTL ? 'right' : 'left',
                }}>
                  {t('notifDisabledMsg', { defaultValue: 'Enable notifications to never miss a prayer time.' })}
                </Text>
              </View>
              <View style={{ alignItems: 'center', gap: 6 }}>
                <TouchableOpacity
                  onPress={handleEnableNotifications}
                  style={{
                    backgroundColor: colors.primary,
                    borderRadius: 12,
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#FFF' }}>
                    {t('enableNotif', { defaultValue: 'Enable' })}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setNotifDismissed(true)} activeOpacity={0.6}>
                  <Text style={{ fontSize: 10, color: colors.textSecondary }}>
                    {t('dismiss', { defaultValue: 'Dismiss' })}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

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

          {/* Prayer rows */}
          <View style={styles.prayerList}>
            {PRAYERS.map((prayer, i) => (
              <PrayerRow
                key={prayer.key}
                prayer={prayer}
                isCurrent={i === status.currentIdx}
                isRTL={isRTL}
                t={t}
                colors={colors}
                formatPrayerTime={formatPrayerTime}
                onPress={() => setSelectedPrayer(prayer.key)}
              />
            ))}
          </View>

          {/* Islamic Tools section */}
          <Text style={[styles.sectionLabel, { color: colors.primary }, isRTL && styles.textRTL]}>
            {t('islamicTools')}
          </Text>
          <View style={styles.toolsList}>
            {TOOLS.map((tool) => (
              <ToolCard
                key={tool.key}
                label={tool.label}
                sub={tool.sub}
                icon={tool.icon}
                pack={tool.pack}
                onPress={tool.onPress}
                colors={colors}
                isRTL={isRTL}
              />
            ))}
          </View>

        </View>
      </ScrollView>

      {/* ── Modals ── */}
      <PrayerInfoModal visible={selectedPrayer !== null} prayerKey={selectedPrayer} prayerTimes={globalTimes} onClose={() => setSelectedPrayer(null)} />
      <TasbeehModal visible={tasbeehVisible} onClose={() => setTasbeehVisible(false)} />
      <IslamicCalendarModal visible={calendarVisible} onClose={() => setCalendarVisible(false)} />
      <ZakatCalculatorModal visible={zakatVisible} onClose={() => setZakatVisible(false)} />
      <QiblaModal visible={qiblaVisible} onClose={() => setQiblaVisible(false)} />
      <PermissionGuideModal visible={guideType !== null} type={guideType || 'location'} onClose={() => setGuideType(null)} />
    </View>
  );
};

export default PrayerScreen;
