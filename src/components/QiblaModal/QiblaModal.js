import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  StatusBar, Animated, Easing, Alert, Dimensions, TouchableWithoutFeedback
} from 'react-native';
import { PanGestureHandler, State, ScrollView as GHScrollView, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles } from './QiblaModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';

/* ── Kaaba coordinates (WGS-84) ── */
const KAABA_LAT =  21.422495;
const KAABA_LON =  39.826158;

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

/* ── Great-circle bearing: user → Kaaba (relative to TRUE north) ── */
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

const QiblaModal = ({ visible, onClose }) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  const [status, setStatus] = useState('idle'); // idle | loading | ready | error
  const [location, setLocation] = useState(null);
  const [qiblaBearing, setQiblaBearing] = useState(null);
  const [trueHeading, setTrueHeading] = useState(0);
  const [headingAccuracy, setHeadingAccuracy] = useState(null);
  const [hasVibrated, setHasVibrated] = useState(false);

  const [isAtTop, setIsAtTop] = useState(true);
  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const panRef = useRef(null);
  const scrollRef = useRef(null);
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const isDismissing = useRef(false);
  const scrollOffsetY = useRef(0);

  const needleAnim = useRef(new Animated.Value(0)).current;
  const prevAngle  = useRef(0);
  const headingSub = useRef(null);

  /* ── Shortest-path rotation animation ── */
  const animateNeedle = (target) => {
    let diff = target - prevAngle.current;
    if (diff >  180) diff -= 360;
    if (diff < -180) diff += 360;
    const next = prevAngle.current + diff;
    prevAngle.current = next;
    Animated.timing(needleAnim, {
      toValue: next,
      duration: 250,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  /* ── Main setup on open ── */
  useEffect(() => {
    if (!visible) return;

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

    setStatus('loading');
    let cancelled = false;

    (async () => {
      /* 1. Location permission */
      const { status: perm } = await Location.requestForegroundPermissionsAsync();
      if (perm !== 'granted') {
        Alert.alert(
          t('locationDenied'),
          t('locationPermissionMsg')
        );
        setStatus('error');
        return;
      }

      /* 2. GPS coordinates */
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      if (cancelled) return;

      const { latitude, longitude } = loc.coords;
      setLocation({ latitude, longitude });
      setQiblaBearing(calcQiblaBearing(latitude, longitude));

      /* 3. Heading via Location API — returns TRUE heading (declination-corrected) */
      headingSub.current = await Location.watchHeadingAsync((h) => {
        if (cancelled) return;
        /*
         * trueHeading: device top pointing direction, clockwise from TRUE north.
         * Negative means the platform could not determine it — fall back to magnetic.
         */
        const heading = h.trueHeading >= 0 ? h.trueHeading : h.magHeading;
        setTrueHeading(heading);
        setHeadingAccuracy(h.accuracy);   // 0=uncalibrated … 3=high

        // Needle angle = how much to rotate so arrow points toward Qibla
        const bearing = calcQiblaBearing(latitude, longitude);
        const angle   = (bearing - heading + 360) % 360;
        animateNeedle(angle);
      });

      setStatus('ready');
    })();

    return () => {
      cancelled = true;
      if (headingSub.current) {
        headingSub.current.remove();
        headingSub.current = null;
      }
    };
  }, [visible]);

  /* ── Close ── */
  const handleClose = () => {
    if (headingSub.current) {
      headingSub.current.remove();
      headingSub.current = null;
    }
    setStatus('idle');
    setLocation(null);
    setQiblaBearing(null);
    setTrueHeading(0);
    prevAngle.current = 0;
    needleAnim.setValue(0);
    onClose();
  };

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
    ]).start(() => handleClose());
  }, []);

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

  /* ── Derived values ── */
  const rawOff   = qiblaBearing !== null
    ? (qiblaBearing - trueHeading + 360) % 360
    : null;
  const degsOff  = rawOff !== null ? Math.min(rawOff, 360 - rawOff) : null;
  const isAligned = degsOff !== null && degsOff <= 5;

  useEffect(() => {
    if (isAligned && !hasVibrated) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setHasVibrated(true);
    } else if (!isAligned && hasVibrated) {
      setHasVibrated(false);
    }
  }, [isAligned, hasVibrated]);

  /* accuracy label */
  const accLabel = () => {
    if (headingAccuracy === null) return null;
    if (headingAccuracy >= 3) return { txt: t('highAccuracy'), color: '#50C878' };
    if (headingAccuracy >= 2) return { txt: t('mediumAccuracy'), color: '#FFB347' };
    return { txt: t('lowAccuracy'), color: '#FF6B6B' };
  };
  const acc = accLabel();

  const needleRotation = needleAnim.interpolate({
    inputRange:  [-720, 720],
    outputRange: ['-720deg', '720deg'],
  });

  return (
    <Modal visible={visible} transparent={true} animationType="none" statusBarTranslucent={true} onRequestClose={dismissSheet}>
      <GestureHandlerRootView style={{ flex: 1 }}>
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
                backgroundColor: '#071A0F',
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
            <LinearGradient
              colors={['#071A0F', '#0D3320', '#0F5046']}
              style={{ flex: 1 }}
            >
              <GHScrollView
                ref={scrollRef}
                simultaneousHandlers={panRef}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + 40, flexGrow: 1 }}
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
                  <View style={[styles.dragHandleBar, { backgroundColor: 'rgba(255,255,255,0.4)' }]} />
                </View>

                {/* ── Header ── */}
                <View style={[styles.header, isRTL && styles.row]}>
                  <TouchableOpacity onPress={dismissSheet} style={styles.closeBtn} activeOpacity={0.7}>
                    <Ionicons name="chevron-down" size={24} color="#FFFFFF" />
                  </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>{t('qiblaDirection')}</Text>
            <Text style={styles.headerSub}>{t('holyKaaba')}</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        {/* ── Loading ── */}
        {status === 'loading' && (
          <View style={styles.centered}>
            <MaterialCommunityIcons name="compass-outline" size={48} color="rgba(255,255,255,0.3)" />
            <Text style={styles.loadingText}>{t('calculatingQibla')}</Text>
          </View>
        )}

        {/* ── Error ── */}
        {status === 'error' && (
          <View style={styles.centered}>
            <Ionicons name="alert-circle-outline" size={48} color="#FF6B6B" />
            <Text style={[styles.loadingText, { color: '#FF6B6B' }]}>{t('couldNotGetLocation')}</Text>
          </View>
        )}

        {/* ── Compass ── */}
        {status === 'ready' && (
          <>
            {/* Accuracy badge */}
            {acc && (
              <View style={[styles.accBadge, { backgroundColor: acc.color + '25' }]}>
                <View style={[styles.accDot, { backgroundColor: acc.color }]} />
                <Text style={[styles.accText, { color: acc.color }]}>{acc.txt}</Text>
              </View>
            )}

            {/* Compass ring */}
            <View style={styles.compassWrap}>
              <View style={[styles.outerRing, isAligned && styles.outerRingAligned]}>

                {/* Cardinal labels rotate with compass */}
                {[
                  { lbl: t('cardinalN'), deg: 0,   isN: true },
                  { lbl: t('cardinalE'), deg: 90,  isN: false },
                  { lbl: t('cardinalS'), deg: 180, isN: false },
                  { lbl: t('cardinalW'), deg: 270, isN: false },
                ].map(({ lbl, deg, isN }) => {
                  const angle = ((deg - trueHeading) * Math.PI) / 180;
                  const r = 108;
                  return (
                    <View
                      key={lbl}
                      style={[
                        styles.cardinal,
                        {
                          transform: [
                            { translateX: Math.sin(angle) * r },
                            { translateY: -Math.cos(angle) * r },
                          ],
                        },
                      ]}
                    >
                      <Text style={[styles.cardinalTxt, isN && styles.cardinalN]}>{lbl}</Text>
                    </View>
                  );
                })}

                {/* Tick marks */}
                {Array.from({ length: 72 }).map((_, i) => {
                  const tickDeg = i * 5;
                  const angle   = ((tickDeg - trueHeading) * Math.PI) / 180;
                  const isMajor = tickDeg % 45 === 0;
                  const r       = isMajor ? 85 : 91;
                  const len     = isMajor ? 14 : 7;
                  return (
                    <View
                      key={i}
                      pointerEvents="none"
                      style={{
                        position: 'absolute',
                        width: isMajor ? 2 : 1,
                        height: len,
                        backgroundColor: isMajor
                          ? 'rgba(255,255,255,0.5)'
                          : 'rgba(255,255,255,0.18)',
                        transform: [
                          { translateX: Math.sin(angle) * r },
                          { translateY: -Math.cos(angle) * r },
                          { rotate: `${tickDeg - trueHeading}deg` },
                        ],
                      }}
                    />
                  );
                })}

                {/* Centre Kaaba icon */}
                <View style={[styles.innerCircle, isAligned && styles.innerCircleAligned]}>
                  <MaterialCommunityIcons
                    name="mosque"
                    size={32}
                    color={isAligned ? '#50C878' : '#1B9E8E'}
                  />
                </View>

                {/* Qibla needle — rotates to point at Kaaba */}
                <Animated.View
                  style={[styles.needle, { transform: [{ rotate: needleRotation }] }]}
                  pointerEvents="none"
                >
                  <View style={styles.needleHead} />
                  <View style={styles.needleTail} />
                </Animated.View>
              </View>
            </View>

            {/* Info row */}
            <View style={styles.infoPanel}>
              <View style={styles.infoCell}>
                <Text style={styles.infoVal}>{Math.round(qiblaBearing)}°</Text>
                <Text style={styles.infoLbl}>{t('qiblaLabel')}</Text>
              </View>
              <View style={styles.infoDivider} />
              <View style={styles.infoCell}>
                <Text style={styles.infoVal}>{Math.round(trueHeading)}°</Text>
                <Text style={styles.infoLbl}>{t('headingLabel')}</Text>
              </View>
              <View style={styles.infoDivider} />
              <View style={styles.infoCell}>
                <Text style={[styles.infoVal, { color: isAligned ? '#50C878' : '#1B9E8E' }]}>
                  {Math.round(degsOff)}°
                </Text>
                <Text style={styles.infoLbl}>{t('offsetLabel')}</Text>
              </View>
            </View>

            {/* Alignment banner */}
            <View style={[
              styles.banner,
              { backgroundColor: isAligned ? '#50C87822' : 'rgba(255,255,255,0.07)' },
            ]}>
              <Text style={[styles.bannerTxt, { color: isAligned ? '#50C878' : 'rgba(255,255,255,0.7)' }]}>
                {isAligned ? t('facingQibla') : t('rotateToQibla')}
              </Text>
            </View>

            {/* GPS coords */}
            {location && (
              <Text style={styles.coords}>
                {'📍 '}
                {location.latitude.toFixed(5)}°N{'  '}
                {location.longitude.toFixed(5)}°E
              </Text>
            )}

            <Text style={styles.hint}>{t('trueNorthNote')}</Text>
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
