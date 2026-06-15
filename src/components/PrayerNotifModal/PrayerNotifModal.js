import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, Modal, TouchableOpacity, ScrollView,
  Switch, StatusBar, Alert, Animated, Dimensions, TouchableWithoutFeedback
} from 'react-native';
import { PanGestureHandler, State, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles, cardStyles } from './PrayerNotifModal.styles';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';

const NOTIF_KEY = '@sajdeen_prayer_notif';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

const PRAYERS_CONFIG = [
  { id: 'fajr',    nameEn: 'Fajr',    nameAr: 'الفجر',  icon: 'moon-outline',         timeLabel: '~5:00 AM',  gradient: ['#1A2A3E', '#2E4A6E'] },
  { id: 'dhuhr',   nameEn: 'Dhuhr',   nameAr: 'الظهر',  icon: 'sunny-outline',        timeLabel: '~12:30 PM', gradient: ['#3E2A00', '#8B6914'] },
  { id: 'asr',     nameEn: 'Asr',     nameAr: 'العصر',  icon: 'partly-sunny',         timeLabel: '~3:45 PM',  gradient: ['#3E1A00', '#8B4500'] },
  { id: 'maghrib', nameEn: 'Maghrib', nameAr: 'المغرب', icon: 'cloudy-night-outline', timeLabel: '~6:20 PM',  gradient: ['#1A003E', '#4A1580'] },
  { id: 'isha',    nameEn: 'Isha',    nameAr: 'العشاء', icon: 'star-outline',         timeLabel: '~7:50 PM',  gradient: ['#0C0C1E', '#1A1A3E'] },
];

const SOUNDS = [
  { id: 'adhan_classic',  labelEn: 'Classic Adhan',    labelAr: 'أذان كلاسيكي',    icon: 'musical-notes-outline' },
  { id: 'adhan_makkah',   labelEn: 'Makkah Adhan',     labelAr: 'أذان مكة',        icon: 'musical-note-outline' },
  { id: 'adhan_madinah',  labelEn: 'Madinah Adhan',    labelAr: 'أذان المدينة',    icon: 'musical-note-outline' },
  { id: 'beep',           labelEn: 'Simple Beep',      labelAr: 'صوت بسيط',        icon: 'radio-button-on-outline' },
  { id: 'silent',         labelEn: 'Silent',            labelAr: 'صامت',            icon: 'notifications-off-outline' },
];

const OFFSETS = [
  { value: 0,   labelEn: 'At prayer time',    labelAr: 'عند الأذان' },
  { value: -5,  labelEn: '5 min before',      labelAr: 'قبل ٥ دقائق' },
  { value: -10, labelEn: '10 min before',     labelAr: 'قبل ١٠ دقائق' },
  { value: -15, labelEn: '15 min before',     labelAr: 'قبل ١٥ دقائق' },
];

const DEFAULT_SETTINGS = PRAYERS_CONFIG.reduce((acc, p) => {
  acc[p.id] = { enabled: true, sound: 'adhan_classic', offset: 0 };
  return acc;
}, {});

/* ── Prayer Notification Row ── */
const PrayerNotifCard = ({ prayer, settings, onChange, colors, isRTL }) => {
  const [expanded, setExpanded] = useState(false);
  const s = settings[prayer.id] || DEFAULT_SETTINGS[prayer.id];
  const selectedSound = SOUNDS.find((x) => x.id === s.sound) || SOUNDS[0];
  const selectedOffset = OFFSETS.find((x) => x.value === s.offset) || OFFSETS[0];

  return (
    <View style={[cardStyles.container, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
      {/* Main row */}
      <TouchableOpacity
        style={[cardStyles.mainRow, isRTL && cardStyles.rowRTL]}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        {/* Icon */}
        <View style={[cardStyles.iconCircle, { backgroundColor: colors.primary + '20' }]}>
          <Ionicons name={prayer.icon} size={22} color={colors.primary} />
        </View>

        {/* Prayer info */}
        <View style={[cardStyles.infoBlock, isRTL && { alignItems: 'flex-end' }]}>
          <Text style={[cardStyles.prayerName, { color: colors.text }]}>
            {isRTL ? prayer.nameAr : prayer.nameEn}
          </Text>
          <Text style={[cardStyles.prayerTime, { color: colors.textSecondary }]}>
            {prayer.timeLabel}
            {s.enabled
              ? ` · ${isRTL ? selectedOffset.labelAr : selectedOffset.labelEn}`
              : (isRTL ? ' · معطّل' : ' · Off')
            }
          </Text>
        </View>

        {/* Toggle */}
        <Switch
          value={s.enabled}
          onValueChange={(val) => onChange(prayer.id, { ...s, enabled: val })}
          trackColor={{ false: '#CBD5E1', true: colors.primary }}
          thumbColor="#FFFFFF"
          ios_backgroundColor="#CBD5E1"
        />

        {/* Expand chevron */}
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.textSecondary}
          style={{ marginLeft: 8 }}
        />
      </TouchableOpacity>

      {/* Expanded options */}
      {expanded && s.enabled && (
        <View style={[cardStyles.expanded, { borderTopColor: colors.divider || '#F0F0F0' }]}>

          {/* Sound Selector */}
          <Text style={[cardStyles.sectionLabel, { color: colors.textSecondary }]}>
            {isRTL ? 'صوت الأذان' : 'Notification Sound'}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={cardStyles.soundRow}>
            {SOUNDS.map((sound) => {
              const active = s.sound === sound.id;
              return (
                <TouchableOpacity
                  key={sound.id}
                  onPress={() => onChange(prayer.id, { ...s, sound: sound.id })}
                  activeOpacity={0.7}
                  style={[
                    cardStyles.soundChip,
                    {
                      backgroundColor: active ? colors.primary : (colors.primaryLight || 'rgba(27,158,142,0.1)'),
                      borderColor: active ? colors.primary : 'transparent',
                    },
                  ]}
                >
                  <Ionicons
                    name={sound.icon}
                    size={15}
                    color={active ? '#FFFFFF' : colors.textSecondary}
                  />
                  <Text style={[cardStyles.soundLabel, { color: active ? '#FFFFFF' : colors.textSecondary }]}>
                    {isRTL ? sound.labelAr : sound.labelEn}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Timing Selector */}
          <Text style={[cardStyles.sectionLabel, { color: colors.textSecondary }]}>
            {isRTL ? 'توقيت الإشعار' : 'Reminder Timing'}
          </Text>
          <View style={cardStyles.offsetGrid}>
            {OFFSETS.map((offset) => {
              const active = s.offset === offset.value;
              return (
                <TouchableOpacity
                  key={offset.value}
                  onPress={() => onChange(prayer.id, { ...s, offset: offset.value })}
                  activeOpacity={0.7}
                  style={[
                    cardStyles.offsetChip,
                    {
                      backgroundColor: active ? colors.primary : (colors.primaryLight || 'rgba(27,158,142,0.1)'),
                      borderColor: active ? colors.primary : 'transparent',
                    },
                  ]}
                >
                  <Text style={[cardStyles.offsetLabel, { color: active ? '#FFFFFF' : colors.textSecondary }]}>
                    {isRTL ? offset.labelAr : offset.labelEn}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
};


/* ══════════════════════════════════════
   Main Modal
   ══════════════════════════════════════ */
const PrayerNotifModal = ({ visible, onClose }) => {
  const { colors } = useTheme();
  const { i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [globalEnabled, setGlobalEnabled] = useState(true);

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
      loadSettings();
    }
  }, [visible]);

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

  const loadSettings = async () => {
    try {
      const raw = await AsyncStorage.getItem(NOTIF_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const validated = {};
          for (const key of Object.keys(DEFAULT_SETTINGS)) {
            validated[key] = {
              ...DEFAULT_SETTINGS[key],
              ...(parsed[key] && typeof parsed[key] === 'object' ? parsed[key] : {})
            };
          }
          setSettings(validated);
        } else {
          setSettings(DEFAULT_SETTINGS);
        }
      } else {
        setSettings(DEFAULT_SETTINGS);
      }
    } catch (e) {
      setSettings(DEFAULT_SETTINGS);
    }
  };

  const handleChange = async (prayerId, newVal) => {
    const updated = { ...settings, [prayerId]: newVal };
    setSettings(updated);
    try {
      await AsyncStorage.setItem(NOTIF_KEY, JSON.stringify(updated));
    } catch (e) {}
  };

  const handleGlobalToggle = async (val) => {
    setGlobalEnabled(val);
    const updated = {};
    for (const [k, v] of Object.entries(settings || DEFAULT_SETTINGS)) {
      updated[k] = { ...v, enabled: val };
    }
    setSettings(updated);
    try {
      await AsyncStorage.setItem(NOTIF_KEY, JSON.stringify(updated));
    } catch (e) {}
  };

  const handleSave = () => {
    Alert.alert(
      isRTL ? 'تم الحفظ' : 'Settings Saved',
      isRTL
        ? 'سيتم تفعيل الإشعارات عند ربط التطبيق بمواقيت الصلاة'
        : 'Notification settings saved. They will activate once live prayer times are connected.',
      [{ text: isRTL ? 'حسنًا' : 'OK', onPress: onClose }]
    );
  };

  const enabledCount = Object.values(settings || DEFAULT_SETTINGS).filter((s) => s && s.enabled).length;

  return (
    <Modal visible={visible} transparent={true} animationType="none" statusBarTranslucent={true} onRequestClose={dismissSheet}>
      <GestureHandlerRootView style={styles.container}>
        <StatusBar barStyle="light-content" />

        {/* ── Backdrop ── */}
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <TouchableWithoutFeedback onPress={dismissSheet}>
            <View style={styles.backdropTouch} />
          </TouchableWithoutFeedback>
        </Animated.View>

        {/* ── Sheet ── */}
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
              styles.sheet,
              {
                backgroundColor: colors.background,
                opacity: sheetOpacity,
                transform: [{ translateY: panY }, { scale: sheetScale }],
                borderTopLeftRadius: borderRadius,
                borderTopRightRadius: borderRadius,
                shadowOpacity: shadowOpacity,
                shadowRadius: 20,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -4 },
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              {/* Scrollable content (Everything inside) */}
              <ScrollView
                ref={scrollRef}
                simultaneousHandlers={panRef}
                style={styles.list}
                contentContainerStyle={{ paddingBottom: insets.bottom + 30 }}
                showsVerticalScrollIndicator={false}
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
                <View style={styles.dragHandle}>
                  <View style={[styles.dragHandleBar, { backgroundColor: colors.textSecondary + '40' }]} />
                </View>

                {/* ── Header ── */}
                <View style={[styles.header, isRTL && styles.rowRTL]}>
                  <TouchableOpacity
                    onPress={dismissSheet}
                    style={[styles.headerBtn, { backgroundColor: colors.surface }]}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="chevron-down" size={22} color={colors.text} />
                  </TouchableOpacity>

                  <View style={styles.headerCenter}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>
                      {isRTL ? 'إشعارات الصلاة' : 'Prayer Notifications'}
                    </Text>
                    <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
                      {enabledCount}/{PRAYERS_CONFIG.length} {isRTL ? 'مفعّل' : 'enabled'}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={handleSave}
                    style={[styles.saveBtn, { backgroundColor: colors.primary }]}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.saveBtnText}>{isRTL ? 'حفظ' : 'Save'}</Text>
                  </TouchableOpacity>
                </View>

                {/* ── Global toggle ── */}
                <View style={[styles.globalRow, { backgroundColor: colors.surface }, isRTL && styles.rowRTL]}>
                  <View style={[styles.globalLeft, isRTL && styles.rowRTL]}>
                    <Ionicons name="notifications-outline" size={20} color={colors.primary} />
                    <Text style={[styles.globalLabel, { color: colors.text }]}>
                      {isRTL ? 'تفعيل جميع الإشعارات' : 'Enable All Notifications'}
                    </Text>
                  </View>
                  <Switch
                    value={globalEnabled}
                    onValueChange={handleGlobalToggle}
                    trackColor={{ false: '#CBD5E1', true: colors.primary }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="#CBD5E1"
                  />
                </View>
          <Text style={[styles.listLabel, { color: colors.textSecondary }]}>
            {isRTL ? 'إعدادات كل صلاة' : 'Per-prayer settings'}
          </Text>

          {PRAYERS_CONFIG.map((prayer) => (
            <PrayerNotifCard
              key={prayer.id}
              prayer={prayer}
              settings={settings || DEFAULT_SETTINGS}
              onChange={handleChange}
              colors={colors}
              isRTL={isRTL}
            />
          ))}

          {/* Info note */}
          <View style={[styles.infoNote, { backgroundColor: colors.surface }]}>
            <Ionicons name="information-circle-outline" size={18} color={colors.textSecondary} />
            <Text style={[styles.infoText, { color: colors.textSecondary }]}>
              {isRTL
                ? 'سيتم تفعيل الإشعارات تلقائيًا عند ربط التطبيق بمواقيت الصلاة الفعلية.'
                : 'Actual notifications will trigger once live prayer times are connected to the app.'
              }
            </Text>
          </View>
              </ScrollView>
            </View>
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default PrayerNotifModal;
