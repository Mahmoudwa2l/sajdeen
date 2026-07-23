import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  StatusBar, Animated, Easing, Alert, Dimensions, TouchableWithoutFeedback
} from 'react-native';
import { PanGestureHandler, State, ScrollView as GHScrollView, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles, RING } from './QiblaModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { fetchQibla } from '../../services/ummahApi';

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
        const { status: perm } = await Location.requestForegroundPermissionsAsync();
        if (perm !== 'granted') {
          Alert.alert(t('locationDenied'), t('locationPermissionMsg'));
          setStatus('error');
          return;
        }

        // 1. Instant Location lookup (Last known location or balanced accuracy in ~50ms)
        let loc = await Location.getLastKnownPositionAsync().catch(() => null);
        if (!loc) {
          loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        }
        if (cancelled) return;

        const { latitude, longitude } = loc.coords;
        setLocation({ latitude, longitude });

        // 2. Calculate instant local Qibla bearing
        const instantBearing = calcQiblaBearing(latitude, longitude);
        setQiblaBearing(instantBearing);
        setDistanceKm(calcDistance(latitude, longitude));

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
          setStatus('ready');
        } catch (e) {
          console.warn('Compass sensor unavailable:', e);
          setSensorError(true);
          setStatus('ready');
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
        setStatus('error');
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
              style={{ flex: 1 }}
            >
              <GHScrollView
                ref={scrollRef}
                simultaneousHandlers={panRef}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + 32, flexGrow: 1 }}
                bounces={false}
                overScrollMode="never"
                onScroll={(e) => {
                  const y = e.nativeEvent.contentOffset.y;
                  if (y <= 3 && !isAtTop) setIsAtTop(true);
                  else if (y > 3 && isAtTop) setIsAtTop(false);
                }}
                scrollEventThrottle={16}
              >
                {/* Drag handle */}
                <View style={styles.dragHandle}>
                  <View style={[styles.dragHandleBar, { backgroundColor: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)' }]} />
                </View>

                {/* Header */}
                <View style={[styles.header, isRTL && styles.rowRTL]}>
                  <TouchableOpacity onPress={dismissSheet} style={[styles.closeBtn, { backgroundColor: colors.overlay || 'rgba(255,255,255,0.12)' }]} activeOpacity={0.7}>
                    <Ionicons name="chevron-down" size={22} color={textCol} />
                  </TouchableOpacity>
                  <Text style={[styles.headerTitle, { color: textCol }]}>
                    {t('qiblaDirection')}
                  </Text>
                  <View style={{ width: 40 }} />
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

                {/* ── Compass View ── */}
                {status === 'ready' && (
                  <>
                    {/* Interactive Accuracy Badge */}
                    {acc && (
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={handleRecalibrate}
                        style={[styles.accBadge, { backgroundColor: acc.color + '20' }]}
                      >
                        <View style={[styles.accDot, { backgroundColor: acc.color }]} />
                        <Text style={[styles.accText, { color: acc.color }]}>{acc.txt}</Text>
                        <Ionicons name="refresh-outline" size={13} color={acc.color} style={{ marginLeft: 2 }} />
                      </TouchableOpacity>
                    )}

                    {/* Low-accuracy quick action banner */}
                    {headingAccuracy !== null && headingAccuracy < 2 && !showCalibModal && (
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={handleRecalibrate}
                        style={[styles.lowAccPill, { backgroundColor: '#FF6B6B18', borderColor: '#FF6B6B50' }]}
                      >
                        <Ionicons name="warning-outline" size={16} color="#FF6B6B" />
                        <Text style={[styles.lowAccText, { color: '#FF6B6B' }]}>
                          {isRTL ? 'دقة البوصلة منخفضة — اضغط للمعايرة على الطاولة 🔄' : 'Compass accuracy low — Tap to calibrate on table 🔄'}
                        </Text>
                      </TouchableOpacity>
                    )}

                    {/* ── Main compass ring wrapper ── */}
                    <View style={styles.compassWrap}>
                      <View style={[styles.outerGlow, {
                        width: RING + 40, height: RING + 40, borderRadius: (RING + 40) / 2,
                        backgroundColor: isAligned ? 'rgba(80,200,120,0.08)' : (accent + '10'),
                        borderWidth: 1.5,
                        borderColor: isAligned ? '#50C87850' : (accent + '30'),
                      }]}>

                        {/* Top Target Sight (12 o'clock device direction pointer) */}
                        <View style={styles.topSightWrap} pointerEvents="none">
                          <View style={[styles.topSightArrow, { borderTopColor: activeColor }]} />
                        </View>

                        {/* ROTATING COMPASS DIAL */}
                        <Animated.View style={[
                          styles.outerRing,
                          {
                            backgroundColor: colors.bgSubtle || (isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'),
                            borderColor: isAligned ? '#50C878' : colors.border,
                            borderWidth: isAligned ? 3 : 2,
                            transform: [{ rotate: ringRotation }],
                          },
                        ]}>

                          {/* Degree tick marks on dial */}
                          {Array.from({ length: 72 }).map((_, i) => {
                            const tickDeg = i * 5;
                            const angle = (tickDeg * Math.PI) / 180;
                            const isMajor = tickDeg % 45 === 0;
                            const isMinorMajor = tickDeg % 15 === 0;
                            const r = innerR - 4;
                            const len = isMajor ? 14 : isMinorMajor ? 9 : 5;
                            const w = isMajor ? 2.5 : isMinorMajor ? 1.5 : 1;
                            return (
                              <View
                                key={i}
                                pointerEvents="none"
                                style={{
                                  position: 'absolute',
                                  width: w,
                                  height: len,
                                  backgroundColor: isMajor
                                    ? (isDark ? 'rgba(255,255,255,0.75)' : 'rgba(0,0,0,0.5)')
                                    : isMinorMajor
                                      ? (isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.25)')
                                      : (isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)'),
                                  transform: [
                                    { translateX: Math.sin(angle) * r },
                                    { translateY: -Math.cos(angle) * r },
                                    { rotate: `${tickDeg}deg` },
                                  ],
                                }}
                              />
                            );
                          })}

                          {/* Cardinal letters (N, E, S, W) on dial */}
                          {[
                            { lbl: t('cardinalN'), deg: 0,   isN: true },
                            { lbl: t('cardinalE'), deg: 90,  isN: false },
                            { lbl: t('cardinalS'), deg: 180, isN: false },
                            { lbl: t('cardinalW'), deg: 270, isN: false },
                          ].map(({ lbl, deg, isN }) => {
                            const angle = (deg * Math.PI) / 180;
                            const r = innerR - 24;
                            return (
                              <View key={lbl} style={[styles.cardinal, {
                                transform: [{ translateX: Math.sin(angle) * r }, { translateY: -Math.cos(angle) * r }],
                              }]}>
                                <Text style={[styles.cardinalTxt, {
                                  color: isN ? '#FF6B6B' : subCol,
                                }]}>{lbl}</Text>
                              </View>
                            );
                          })}

                          {/* ── KAABA BADGE AT QIBLA BEARING ON THE DIAL ── */}
                          {qiblaBearing !== null && (() => {
                            const angle = (qiblaBearing * Math.PI) / 180;
                            const r = innerR - 10;
                            return (
                              <View
                                pointerEvents="none"
                                style={{
                                  position: 'absolute',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transform: [
                                    { translateX: Math.sin(angle) * r },
                                    { translateY: -Math.cos(angle) * r },
                                  ],
                                }}
                              >
                                <View style={{
                                  width: 34, height: 34, borderRadius: 17,
                                  backgroundColor: activeColor,
                                  alignItems: 'center', justifyContent: 'center',
                                  shadowColor: activeColor,
                                  shadowOffset: { width: 0, height: 3 },
                                  shadowOpacity: 0.5, shadowRadius: 6,
                                  elevation: 5,
                                }}>
                                  <FontAwesome5 name="kaaba" size={16} color="#FFF" />
                                </View>
                              </View>
                            );
                          })()}

                        </Animated.View>

                        {/* Stationary Center Mosque Icon */}
                        <View style={[styles.innerCircle, {
                          position: 'absolute',
                          backgroundColor: isAligned ? 'rgba(80,200,120,0.18)' : (accent + '15'),
                          borderColor: activeColor,
                        }]}>
                          <MaterialCommunityIcons
                            name="mosque"
                            size={RING * 0.14}
                            color={activeColor}
                          />
                        </View>

                        {/* ── Interactive 360° Flat Table Calibration Overlay ── */}
                        {showCalibModal && (
                          <View style={[styles.calibOverlay, { backgroundColor: isDark ? 'rgba(18, 18, 32, 0.94)' : 'rgba(255, 255, 255, 0.96)' }]}>
                            <View style={[styles.calibIconRing, { backgroundColor: accent + '20', borderColor: accent }]}>
                              <MaterialCommunityIcons name="rotate-360" size={44} color={accent} />
                            </View>
                            <Text style={[styles.calibTitle, { color: textCol }]}>
                              {isRTL ? 'معايرة البوصلة' : 'Calibrating Compass'}
                            </Text>
                            <Text style={[styles.calibSub, { color: subCol }]}>
                              {isRTL
                                ? 'ضع هاتفك بشكل مسطح على سطح الطاولة وقم بتدويره دورتين كاملتين (360 درجة) لإعادة ضبط المستشعر'
                                : 'Lay your phone flat on a table and slowly rotate it in a 360° full circle to calibrate sensor accuracy'}
                            </Text>

                            <TouchableOpacity
                              style={[styles.calibDoneBtn, { backgroundColor: accent }]}
                              onPress={() => setShowCalibModal(false)}
                            >
                              <Text style={styles.calibDoneTxt}>{isRTL ? 'تم' : 'Done'}</Text>
                            </TouchableOpacity>
                          </View>
                        )}

                      </View>
                    </View>

                    {/* ── Telemetry & Degree Display ── */}
                    <View style={styles.degreeBlock}>
                      <Text style={[styles.degreeValue, { color: isAligned ? '#50C878' : textCol }]}>
                        {qiblaBearing !== null ? `${qiblaBearing.toFixed(1)}°` : '—'}
                      </Text>
                      <Text style={[styles.degreeLabel, { color: subCol }]}>
                        {t('qiblaLabel')}
                      </Text>
                    </View>

                    {/* ── Telemetry Cards Container ── */}
                    <View style={styles.cardsContainer}>
                      {/* Distance Card */}
                      {distanceKm != null && (
                        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, isRTL && styles.rowRTL]}>
                          <View style={[styles.cardIconWrap, { backgroundColor: accent + '18' }]}>
                            <MaterialCommunityIcons name="map-marker-distance" size={24} color={accent} />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={[styles.cardTitle, { color: textCol, textAlign: isRTL ? 'right' : 'left' }]}>
                              {distanceKm.toLocaleString()} km
                            </Text>
                            <Text style={[styles.cardSub, { color: subCol, textAlign: isRTL ? 'right' : 'left' }]}>
                              {isRTL ? 'المسافة إلى الكعبة المشرفة' : 'Distance to Holy Kaaba'}
                            </Text>
                          </View>
                        </View>
                      )}

                      {/* Location & GPS Card */}
                      {(!!cityName || !!location) && (
                        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, isRTL && styles.rowRTL]}>
                          <View style={[styles.cardIconWrap, { backgroundColor: accent + '18' }]}>
                            <Ionicons name="location-sharp" size={22} color={accent} />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={[styles.cardTitle, { color: textCol, textAlign: isRTL ? 'right' : 'left' }]} numberOfLines={1}>
                              {cityName || (isRTL ? 'موقعك الحالي' : 'Current Location')}
                            </Text>
                            {location && (
                              <Text style={[styles.cardSub, { color: subCol, textAlign: isRTL ? 'right' : 'left' }]}>
                                {location.latitude.toFixed(4)}° N, {location.longitude.toFixed(4)}° E
                              </Text>
                            )}
                          </View>
                        </View>
                      )}

                      {/* Recalibration Card */}
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={handleRecalibrate}
                        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, isRTL && styles.rowRTL]}
                      >
                        <View style={[styles.cardIconWrap, { backgroundColor: accent + '18' }]}>
                          <MaterialCommunityIcons name="rotate-360" size={24} color={accent} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.cardTitle, { color: textCol, textAlign: isRTL ? 'right' : 'left' }]}>
                            {isRTL ? 'إعادة معايرة البوصلة (360°)' : 'Recalibrate Compass (360°)'}
                          </Text>
                          <Text style={[styles.cardSub, { color: subCol, textAlign: isRTL ? 'right' : 'left' }]}>
                            {isRTL ? 'تدوير الهاتف 360 درجة على سطح مستوٍ' : 'Rotate phone 360° on a flat surface'}
                          </Text>
                        </View>
                        <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={18} color={subCol} />
                      </TouchableOpacity>
                    </View>

                    {/* Sensor Warning Banner */}
                    {sensorError && (
                      <View style={[styles.banner, { backgroundColor: 'rgba(255, 107, 107, 0.15)' }, isRTL && styles.rowRTL]}>
                        <Ionicons name="warning-outline" size={20} color="#FF6B6B" style={{ marginHorizontal: 6 }} />
                        <Text style={[styles.bannerTxt, { color: '#FF6B6B' }]}>
                          {isRTL 
                            ? 'مستشعر البوصلة غير متوفر على هذا الجهاز. اتجاه القبلة المحسوب هو الموضح أعلاه.'
                            : 'Compass sensor unavailable. Calculated static Qibla bearing shown.'}
                        </Text>
                      </View>
                    )}

                    {/* Alignment Banner */}
                    <View style={[styles.banner, {
                      backgroundColor: isAligned ? 'rgba(80,200,120,0.15)' : (colors.bgSubtle || (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)')),
                      borderColor: isAligned ? '#50C87860' : colors.border,
                      borderWidth: 1,
                    }, isRTL && styles.rowRTL]}>
                      {isAligned && (
                        <Ionicons name="checkmark-circle" size={20} color="#50C878" style={{ marginHorizontal: 6 }} />
                      )}
                      <Text style={[styles.bannerTxt, { color: isAligned ? '#50C878' : subCol }]}>
                        {isAligned ? t('facingQibla') : t('rotateToQibla')}
                      </Text>
                    </View>
                  </>
                )}
              </GHScrollView>
            </LinearGradient>
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default QiblaModal;
