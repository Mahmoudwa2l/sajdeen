/**
 * PrayerAlertSheet.js
 * Bottom-sheet overlay (same pattern as TimeFormatToggle) for per-prayer
 * notification toggles and athan sound selection.
 *
 * Persists to AsyncStorage under @sajdeen_prayer_alerts.
 */
import React, { useState, useEffect } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  Pressable, StatusBar, Switch, ScrollView,
  ActivityIndicator, Animated, TouchableWithoutFeedback, Dimensions
} from 'react-native';
import { PanGestureHandler, State, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles } from './PrayerAlertSheet.styles';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { getNotifSettings, saveNotifSettings, scheduleAllNotifications } from '../../services/notificationService';
import useSharedPrayerTimes from '../../utils/PrayerTimesContext';

const STORAGE_KEY = '@sajdeen_prayer_alerts';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

const PRAYERS = [
  { key: 'fajr',    icon: 'sunny-outline' },
  { key: 'dhuhr',   icon: 'sunny-outline' },
  { key: 'asr',     icon: 'partly-sunny-outline' },
  { key: 'maghrib', icon: 'cloudy-night-outline' },
  { key: 'isha',    icon: 'moon-outline' },
];

const ATHAN_SOUNDS = [
  { id: 'default',  labelKey: 'notifAzanDefault', asset: require('../../../assets/sounds/azan_default.wav') },
  { id: 'makkah',   labelKey: 'notifAzanMakkah',  asset: require('../../../assets/sounds/azan_makkah.wav') },
  { id: 'madinah',  labelKey: 'notifAzanMadinah', asset: require('../../../assets/sounds/azan_madinah.wav') },
  { id: 'mishary',  labelKey: 'notifAzanMishary', asset: require('../../../assets/sounds/azan_mishary.wav') },
];

const DEFAULT_STATE = {
  enabled: {
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
  sound: 'default',
};

const PrayerAlertSheet = ({ triggerVariant = 'pill' }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const { prayerTimes } = useSharedPrayerTimes();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState(DEFAULT_STATE);

  const [playingId, setPlayingId] = useState(null);
  const [loadingId, setLoadingId] = useState(null);
  const soundRef = React.useRef(null);

  const [isAtTop, setIsAtTop] = useState(true);
  const panY = React.useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const panRef = React.useRef(null);
  const scrollRef = React.useRef(null);
  const backdropAnim = React.useRef(new Animated.Value(0)).current;
  const isDismissing = React.useRef(false);
  const scrollOffsetY = React.useRef(0);

  useEffect(() => {
    if (open) {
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
    }
  }, [open]);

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
    ]).start(() => setOpen(false));
  }, []);

  const dismissRef = React.useRef(dismissSheet);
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
    outputRange: [28, 36],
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
    outputRange: [0.12, 0.05],
    extrapolate: 'clamp',
  });

  // Load persisted state
  useEffect(() => {
    (async () => {
      try {
        const settings = await getNotifSettings();
        setState({
          enabled: settings.prayers,
          sound: settings.azanSound || 'default'
        });
      } catch {}
    })();
  }, []);

  const persist = async (next) => {
    setState(next);
    try {
      const updatedSettings = await saveNotifSettings({
        prayers: next.enabled,
        azanSound: next.sound,
      });
      const lang = ['ar', 'ur'].includes(i18n.language) ? 'ar' : 'en';
      await scheduleAllNotifications(prayerTimes, updatedSettings, lang);
    } catch {}
  };

  const togglePrayer = (key) => {
    const next = {
      ...state,
      enabled: { ...state.enabled, [key]: !state.enabled[key] },
    };
    persist(next);
  };

  const stopAudio = React.useCallback(async () => {
    if (soundRef.current) {
      try {
        soundRef.current.pause();
        soundRef.current.remove();
      } catch (e) {}
      soundRef.current = null;
    }
    setPlayingId(null);
    setLoadingId(null);
  }, []);

  useEffect(() => {
    if (!open) stopAudio();
  }, [open, stopAudio]);

  const selectSound = async (soundItem) => {
    // Always select the sound
    const next = { ...state, sound: soundItem.id };
    persist(next);

    // If already playing this sound, stop it
    if (playingId === soundItem.id) {
      await stopAudio();
      return;
    }

    // Stop any currently playing sound first
    await stopAudio();
    setLoadingId(soundItem.id);

    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: false,
        interruptionMode: 'doNotMix',
      });

      const player = createAudioPlayer(soundItem.asset);
      
      player.addListener('playbackStatusUpdate', (status) => {
        if (status.didJustFinish) {
          setPlayingId(null);
          setLoadingId(null);
        }
      });
      
      soundRef.current = player;
      
      // Small delay to let the player initialize before playing
      setTimeout(() => {
        try {
          player.play();
          setPlayingId(soundItem.id);
          setLoadingId(null);
        } catch (err) {
          console.error('Failed to play Azan:', err);
          setLoadingId(null);
          setPlayingId(null);
        }
      }, 100);
    } catch (e) {
      console.error('Failed to create Azan player:', e);
      setLoadingId(null);
      setPlayingId(null);
    }
  };

  // Count how many prayers are enabled
  const enabledCount = Object.values(state.enabled).filter(Boolean).length;
  const pillLabel = enabledCount === 5
    ? (isRTL ? ' الكل ' : 'All')
    : enabledCount === 0
      ? (isRTL ? ' إيقاف ' : 'Off')
      : `${enabledCount}/5`;

  return (
    <>
      {triggerVariant === 'icon' ? (
        <TouchableOpacity
          style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' }}
          onPress={() => setOpen(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="notifications-outline" size={20} color="#FFF" />
        </TouchableOpacity>
      ) : triggerVariant === 'logBtn' ? (
        <TouchableOpacity
          onPress={() => setOpen(true)}
          style={{ width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.textSecondary + '20' }}
          activeOpacity={0.7}
        >
          <Ionicons name="notifications-outline" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={[styles.pill, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => setOpen(true)}
          activeOpacity={0.7}
        >
          <Text style={[styles.pillText, { color: enabledCount > 0 ? colors.primary : colors.textSecondary }, isRTL && { letterSpacing: 0 }]}>
            {pillLabel}
          </Text>
          <Ionicons name="chevron-down" size={12} color={colors.textSecondary} />
        </TouchableOpacity>
      )}

      {/* Bottom-sheet modal */}
      <Modal visible={open} transparent animationType="none" statusBarTranslucent={true} onRequestClose={dismissSheet}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
            <TouchableWithoutFeedback onPress={dismissSheet}>
              <View style={{ flex: 1 }}>
                <StatusBar barStyle="light-content" />
              </View>
            </TouchableWithoutFeedback>
          </Animated.View>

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
                  backgroundColor: colors.surface,
                  paddingBottom: insets.bottom + 20,
                  shadowColor: colors.cardShadow,
                  opacity: sheetOpacity,
                  transform: [{ translateY: panY }, { scale: sheetScale }],
                  borderTopLeftRadius: borderRadius,
                  borderTopRightRadius: borderRadius,
                  shadowOpacity: shadowOpacity,
                },
              ]}
            >


          <View style={[styles.handle, { backgroundColor: colors.textSecondary + '40' }]} />

          <Text style={[styles.sheetTitle, { color: colors.text }]}>
            {t('notifPrayerAlerts')}
          </Text>
          <Text style={[styles.sheetSubtitle, { color: colors.textSecondary }]}>
            {t('notifChoosePrayers')}
          </Text>

          <ScrollView
            ref={scrollRef}
            simultaneousHandlers={panRef}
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
            {/* ── Per-prayer toggles ── */}
            <Text style={[styles.sectionLabel, { color: colors.primary }, isRTL && { textAlign: 'right' }]}>
              {t('prayers')}
            </Text>

            {PRAYERS.map((p) => {
              const on = state.enabled[p.key];
              return (
                <View
                  key={p.key}
                  style={[
                    styles.prayerRow,
                    isRTL && styles.rowRTL,
                    {
                      backgroundColor: on ? colors.primary + '0D' : 'transparent',
                      borderColor: on ? colors.primary + '30' : colors.border + '40',
                    },
                  ]}
                >
                  <View style={[styles.prayerIcon, { backgroundColor: on ? colors.primary + '20' : colors.border + '20' }]}>
                    <Ionicons name={p.icon} size={18} color={on ? colors.primary : colors.textSecondary} />
                  </View>
                  <Text
                    style={[
                      styles.prayerName,
                      { color: on ? colors.text : colors.textSecondary },
                      isRTL && { textAlign: 'right' },
                    ]}
                  >
                    {t(p.key)}
                  </Text>
                  <Switch
                    value={on}
                    onValueChange={() => togglePrayer(p.key)}
                    trackColor={{ false: '#E0E0E0', true: colors.primary }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor="#E0E0E0"
                  />
                </View>
              );
            })}

            {/* ── Athan sound selector ── */}
            <View style={styles.soundSection}>
              <Text style={[styles.sectionLabel, { color: colors.primary }, isRTL && { textAlign: 'right' }]}>
                {t('notifAzanSound')}
              </Text>

              <View style={[styles.soundRow, isRTL && styles.rowRTL]}>
                {ATHAN_SOUNDS.map((s) => {
                  const sel = state.sound === s.id;
                  const isPlaying = playingId === s.id;
                  const isLoading = loadingId === s.id;
                  return (
                    <TouchableOpacity
                      key={s.id}
                      onPress={() => selectSound(s)}
                      activeOpacity={0.7}
                      style={[
                        styles.soundChip,
                        {
                          backgroundColor: sel ? colors.primary + '15' : 'transparent',
                          borderColor: sel ? colors.primary : colors.border + '60',
                        },
                      ]}
                    >
                      {isLoading ? (
                        <ActivityIndicator size="small" color={sel ? colors.primary : colors.textSecondary} />
                      ) : isPlaying ? (
                        <Ionicons name="stop" size={16} color={colors.primary} />
                      ) : sel ? (
                        <MaterialCommunityIcons name="check-circle" size={16} color={colors.primary} />
                      ) : (
                        <Ionicons name="play-circle-outline" size={16} color={colors.textSecondary} />
                      )}
                      <Text style={[styles.soundChipLabel, { color: sel ? colors.primary : colors.textSecondary }]}>
                        {t(s.labelKey)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* ── Done button ── */}
            <TouchableOpacity
              style={[styles.doneBtn, { backgroundColor: colors.primary }]}
              onPress={dismissSheet}
              activeOpacity={0.8}
            >
              <Text style={styles.doneBtnText}>{t('ok')}</Text>
            </TouchableOpacity>
          </ScrollView>
            </Animated.View>
          </PanGestureHandler>
        </GestureHandlerRootView>
      </Modal>
    </>
  );
};

export default PrayerAlertSheet;
