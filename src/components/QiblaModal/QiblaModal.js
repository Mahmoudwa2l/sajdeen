import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, Modal, TouchableOpacity, StyleSheet,
  StatusBar, Animated, Easing, Alert, Dimensions, TouchableWithoutFeedback
} from 'react-native';
import { PanGestureHandler, State, ScrollView as GHScrollView, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles, RING } from './QiblaModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { fetchQibla } from '../../services/ummahApi';
import Svg, { Path, Circle, Line, Rect } from 'react-native-svg';
import QiblaCompassDial, { COMPASS_SKINS } from './QiblaCompassDial';
import QiblaMapCard from './QiblaMapCard';

/* ── Kaaba coordinates (WGS-84) ── */
const KAABA_LAT = 21.422495;
const KAABA_LON = 39.826158;

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

/* ── Great-circle bearing ── */
const calcQiblaBearing = (lat1, lon1) => {
  const toRad = (d) => (d * Math.PI) / 180;
  const φ1 = toRad(lat1);
  const φ2 = toRad(KAABA_LAT);
  const Δλ = toRad(KAABA_LON - lon1);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
};

/* ── Great-circle distance km ── */
const calcDistance = (lat1, lon1) => {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(KAABA_LAT - lat1);
  const dLon = toRad(KAABA_LON - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(KAABA_LAT)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

/* ══════════════════════════════════════════
   Main Component
══════════════════════════════════════════ */
const QiblaModal = ({ visible, onClose }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  const [status, setStatus] = useState('idle');
  const [location, setLocation] = useState(null);
  const [cityName, setCityName] = useState('');
  const [qiblaBearing, setQiblaBearing] = useState(null);
  const [trueHeading, setTrueHeading] = useState(0);
  const [headingAccuracy, setHeadingAccuracy] = useState(null);
  const [distanceKm, setDistanceKm] = useState(null);

  const [isAtTop, setIsAtTop] = useState(true);
  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const panRef = useRef(null);
  const scrollRef = useRef(null);
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const isDismissing = useRef(false);

  const ringAnim  = useRef(new Animated.Value(0)).current;
  const prevAngle = useRef(0);
  const headingSub = useRef(null);
  const lastHeadingRef = useRef(null);
  const [isAligned, setIsAligned] = useState(false);
  const [sensorError, setSensorError] = useState(false);
  const [showCalibModal, setShowCalibModal] = useState(false);
  const [skinIndex, setSkinIndex] = useState(0);

  /* ── Dynamic branding theme colors ── */
  const textCol = colors.text;
  const subCol  = colors.textSecondary;
  const accent  = colors.primary;
  const activeColor = isAligned ? '#50C878' : accent;

  /* ── Ring animation: counter-rotates by -heading so dial tracks geographic North ── */
  const animateRing = (heading) => {
    const target = -heading;
    let diff = target - prevAngle.current;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    const next = prevAngle.current + diff;
    prevAngle.current = next;
    Animated.timing(ringAnim, {
      toValue: next, duration: 160, easing: Easing.out(Easing.ease), useNativeDriver: true,
    }).start();
  };

  /* ── Low-pass filter for smooth sensor updates ── */
  const processHeadingUpdate = (h) => {
    let raw = h.trueHeading >= 0 ? h.trueHeading : h.magHeading;
    if (raw < 0 || raw == null) return;

    if (lastHeadingRef.current === null) {
      lastHeadingRef.current = raw;
    } else {
      let delta = raw - lastHeadingRef.current;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      lastHeadingRef.current = (lastHeadingRef.current + delta * 0.25 + 360) % 360;
    }

    const smoothed = lastHeadingRef.current;
    setTrueHeading(smoothed);
    setHeadingAccuracy(h.accuracy);
    animateRing(smoothed);

    /* Auto-close calibration overlay when accuracy reaches high */
    if (h.accuracy && h.accuracy >= 3 && showCalibModal) {
      setShowCalibModal(false);
    }
  };

  /* ── Open logic ── */
  useEffect(() => {
    if (!visible) return;
    isDismissing.current = false;
    lastHeadingRef.current = null;
    setIsAligned(false);
    setSensorError(false);
    setShowCalibModal(false);
    panY.setValue(SCREEN_HEIGHT);
    Animated.parallel([
      Animated.spring(panY, { toValue: 0, damping: 28, stiffness: 300, mass: 1, useNativeDriver: true }),
      Animated.timing(backdropAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();

    setStatus('loading');
    let cancelled = false;

    (async () => {
      try {
        let latitude = 30.0444;
        let longitude = 31.2357;

        const { status: perm } = await Location.requestForegroundPermissionsAsync().catch(() => ({ status: 'denied' }));
        if (perm === 'granted') {
          let loc = await Location.getLastKnownPositionAsync().catch(() => null);
          if (!loc) {
            loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(() => null);
          }
          if (loc && loc.coords) {
            latitude = loc.coords.latitude;
            longitude = loc.coords.longitude;
          }
        }
        if (cancelled) return;

        setLocation({ latitude, longitude });

        // 2. Calculate instant local Qibla bearing
        const instantBearing = calcQiblaBearing(latitude, longitude);
        setQiblaBearing(instantBearing);
        setDistanceKm(calcDistance(latitude, longitude));
        setStatus('ready');

        // 3. Start Compass sensor immediately (0ms delay for smooth needle rotation)
        try {
          const sub = await Location.watchHeadingAsync((h) => {
            if (cancelled) return;
            processHeadingUpdate(h);
          });

          if (cancelled) {
            if (sub) { try { sub.remove(); } catch (_) {} }
            return;
          }

          headingSub.current = sub;
        } catch (e) {
          console.warn('Compass sensor unavailable:', e);
          setSensorError(true);
        }

        // 4. Non-blocking background fetch for Ummah API & City Reverse Geocoding
        (async () => {
          try {
            const ummahData = await fetchQibla(latitude, longitude);
            if (!cancelled && ummahData && typeof ummahData.qiblaDirection === 'number') {
              setQiblaBearing(ummahData.qiblaDirection);
              setDistanceKm(Math.round(ummahData.distanceKm));
            }
          } catch (_) {}

          try {
            const [geo] = await Location.reverseGeocodeAsync({ latitude, longitude });
            if (!cancelled && geo) setCityName(geo.city || geo.subregion || geo.region || '');
          } catch (_) {}
        })();
      } catch (err) {
        setStatus('ready');
      }
    })();

    return () => {
      cancelled = true;
      if (headingSub.current) {
        try { headingSub.current.remove(); } catch (_) {}
        headingSub.current = null;
      }
    };
  }, [visible]);

  /* ── Close ── */
  const handleClose = () => {
    if (headingSub.current) { headingSub.current.remove(); headingSub.current = null; }
    setStatus('idle');
    setLocation(null);
    setQiblaBearing(null);
    setTrueHeading(0);
    setCityName('');
    setShowCalibModal(false);
    prevAngle.current = 0;
    lastHeadingRef.current = null;
    ringAnim.setValue(0);
    onClose();
  };

  const dismissSheet = useCallback(() => {
    if (isDismissing.current) return;
    isDismissing.current = true;
    Animated.parallel([
      Animated.spring(panY, { toValue: SCREEN_HEIGHT, damping: 30, stiffness: 250, mass: 1, overshootClamping: true, useNativeDriver: true }),
      Animated.timing(backdropAnim, { toValue: 0, duration: 280, useNativeDriver: true }),
    ]).start(() => handleClose());
  }, []);

  const dismissRef = useRef(dismissSheet);
  dismissRef.current = dismissSheet;

  const onGestureEvent = (e) => {
    const { translationY } = e.nativeEvent;
    if (translationY > 0) panY.setValue(translationY);
  };
  const onHandlerStateChange = (e) => {
    if (e.nativeEvent.oldState === State.ACTIVE) {
      const { translationY, velocityY } = e.nativeEvent;
      if (translationY > DISMISS_THRESHOLD || velocityY > 500) {
        dismissRef.current();
      } else {
        Animated.spring(panY, { toValue: 0, damping: 22, stiffness: 400, mass: 0.8, useNativeDriver: true }).start();
      }
    }
  };

  const sheetOpacity = panY.interpolate({ inputRange: [0, SCREEN_HEIGHT * 0.6], outputRange: [1, 0.92], extrapolate: 'clamp' });
  const sheetScale  = panY.interpolate({ inputRange: [0, SCREEN_HEIGHT], outputRange: [1, 0.95], extrapolate: 'clamp' });
  const borderRad   = panY.interpolate({ inputRange: [0, 60], outputRange: [28, 36], extrapolate: 'clamp' });
  const backdropDragOp = panY.interpolate({ inputRange: [0, SCREEN_HEIGHT], outputRange: [1, 0], extrapolate: 'clamp' });
  const backdropOpacity = Animated.multiply(backdropAnim, backdropDragOp);

  /* ── Alignment Hysteresis ── */
  const rawOff = qiblaBearing !== null ? (qiblaBearing - trueHeading + 360) % 360 : null;
  const degsOff = rawOff !== null ? Math.min(rawOff, 360 - rawOff) : null;

  const handleRecalibrate = () => {
    lastHeadingRef.current = null;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setShowCalibModal(true);
  };

  useEffect(() => {
    if (degsOff === null) return;
    if (!isAligned && degsOff <= 3) {
      setIsAligned(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else if (isAligned && degsOff > 6) {
      setIsAligned(false);
    }
  }, [degsOff, isAligned]);

  const accLabel = () => {
    if (headingAccuracy === null) return null;
    if (headingAccuracy >= 3) return { txt: t('highAccuracy'), color: '#50C878' };
    if (headingAccuracy >= 2) return { txt: t('mediumAccuracy'), color: '#FFB347' };
    return { txt: t('lowAccuracy'), color: '#FF6B6B' };
  };
  const acc = accLabel();

  // Dial Rotation
  const ringRotation = ringAnim.interpolate({ inputRange: [-720, 720], outputRange: ['-720deg', '720deg'] });
  const innerR = RING / 2 - 10;

  return (
    <Modal visible={visible} transparent={true} animationType="none" statusBarTranslucent={true} onRequestClose={dismissSheet}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar barStyle="light-content" />

        {/* Backdrop */}
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <TouchableWithoutFeedback onPress={dismissSheet}>
            <View style={styles.backdropTouch} />
          </TouchableWithoutFeedback>
        </Animated.View>

        {/* Sheet */}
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
                top: Math.max(insets.top + 10, 48),
                backgroundColor: colors.background,
                opacity: sheetOpacity,
                transform: [{ translateY: panY }, { scale: sheetScale }],
                borderTopLeftRadius: borderRad,
                borderTopRightRadius: borderRad,
              },
            ]}
          >
            <LinearGradient
              colors={[colors.background, colors.surface]}
              style={{ flex: 1, paddingBottom: insets.bottom + 12 }}
            >
              <View style={{ flex: 1, justifyContent: 'space-between' }}>
                {/* Drag handle */}
                <View style={styles.dragHandle}>
                  <View style={[styles.dragHandleBar, { backgroundColor: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)' }]} />
                </View>

                {/* Header (Image 1 Style) */}
                <View style={[styles.header, isRTL && styles.rowRTL]}>
                  <TouchableOpacity onPress={dismissSheet} style={[styles.closeBtn, { backgroundColor: colors.overlay || 'rgba(255,255,255,0.12)' }]} activeOpacity={0.7}>
                    <Ionicons name="chevron-down" size={22} color={textCol} />
                  </TouchableOpacity>
                  <Text style={[styles.headerTitle, { color: textCol }]}>
                    {t('qiblaDirection')}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <TouchableOpacity onPress={handleRecalibrate} style={[styles.closeBtn, { backgroundColor: colors.overlay || 'rgba(255,255,255,0.12)' }]} activeOpacity={0.7}>
                      <Ionicons name="help-circle-outline" size={20} color={textCol} />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* ── Loading ── */}
                {status === 'loading' && (
                  <View style={styles.centered}>
                    <MaterialCommunityIcons name="compass-outline" size={54} color={accent} />
                    <Text style={[styles.loadingText, { color: subCol }]}>{t('calculatingQibla')}</Text>
                  </View>
                )}

                {/* ── Error ── */}
                {status === 'error' && (
                  <View style={styles.centered}>
                    <Ionicons name="alert-circle-outline" size={54} color="#FF6B6B" />
                    <Text style={[styles.loadingText, { color: '#FF6B6B' }]}>{t('couldNotGetLocation')}</Text>
                  </View>
                )}

                {/* ── Compass View (Map Card + Crisp Vector Compass + Skins) ── */}
                {status === 'ready' && (
                  <View style={{ flex: 1, justifyContent: 'space-between', alignItems: 'center', paddingVertical: 2 }}>

                    {/* ── TOP MAP CARD (LIVE INTERACTIVE MAP) ── */}
                    <QiblaMapCard
                      latitude={location ? location.latitude : 30.0444}
                      longitude={location ? location.longitude : 31.2357}
                      cityName={cityName}
                      distanceKm={distanceKm}
                      qiblaBearing={qiblaBearing}
                      colors={colors}
                      isDark={isDark}
                      isRTL={isRTL}
                    />

                    {/* ── MAIN COMPASS RING WRAPPER (CRISP VECTOR DIAL) ── */}
                    <QiblaCompassDial
                      size={RING}
                      ringRotation={ringRotation}
                      qiblaBearing={qiblaBearing}
                      isAligned={isAligned}
                      skinIndex={skinIndex}
                      accent={accent}
                      isDark={isDark}
                      t={t}
                    />

                    {/* ── TELEMETRY READOUT BLOCK ── */}
                    <View style={{ alignItems: 'center', marginVertical: 2 }}>
                      {/* Large Bold Degree Readout */}
                      <Text style={{ fontSize: 28, fontWeight: '900', color: isAligned ? '#50C878' : textCol, letterSpacing: -0.5 }}>
                        {qiblaBearing !== null ? `${qiblaBearing.toFixed(1)}°` : '135.0°'}
                      </Text>

                      {/* Distance Subtitle */}
                      <Text style={{ fontSize: 11, fontWeight: '600', color: subCol, marginTop: 1 }}>
                        {distanceKm
                          ? (isRTL ? `المسافة ${distanceKm.toLocaleString()} كم من الكعبة المشرفة` : `There are ${distanceKm.toLocaleString()} km from the Kaaba.`)
                          : 'There are 1,301.4 km from the Kaaba.'}
                      </Text>
                    </View>

                    {/* ── BOTTOM COMPASS SKIN SELECTOR CAROUSEL ── */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 4 }}>
                      {COMPASS_SKINS.map((item, idx) => {
                        const isSelected = skinIndex === idx;
                        return (
                          <TouchableOpacity
                            key={item.id}
                            activeOpacity={0.8}
                            onPress={() => setSkinIndex(idx)}
                            style={{
                              width: 40,
                              height: 40,
                              borderRadius: 20,
                              backgroundColor: item.bg,
                              borderWidth: isSelected ? 3 : 1.5,
                              borderColor: isSelected ? accent : (isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)'),
                              alignItems: 'center',
                              justifyContent: 'center',
                              shadowColor: '#000',
                              shadowOffset: { width: 0, height: 2 },
                              shadowOpacity: 0.12,
                              shadowRadius: 3,
                              elevation: 2,
                            }}
                          >
                            <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: item.primary, borderWidth: 1, borderColor: item.secondary }} />
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                )}
              </View>

              {/* ── Calibration Overlay ── */}
              {showCalibModal && (
                <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center', zIndex: 999, padding: 30, borderRadius: 28 }]}>
                  <MaterialCommunityIcons name="axis-z-rotate-counterclockwise" size={80} color={accent} style={{ marginBottom: 20 }} />
                  <Text style={{ color: '#FFF', fontSize: 22, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' }}>
                    {t('calibrateCompass', { defaultValue: 'Calibrate Compass' })}
                  </Text>
                  <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 15, textAlign: 'center', marginBottom: 30, lineHeight: 22 }}>
                    {t('calibrateInstructions', { defaultValue: 'Wave your device in a figure 8 motion to recalibrate the compass sensor.' })}
                  </Text>
                  <TouchableOpacity 
                    onPress={() => setShowCalibModal(false)}
                    style={{ backgroundColor: accent, paddingHorizontal: 30, paddingVertical: 14, borderRadius: 25 }}
                  >
                    <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 16 }}>{t('done', { defaultValue: 'Done' })}</Text>
                  </TouchableOpacity>
                </View>
              )}
            </LinearGradient>
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default QiblaModal;
