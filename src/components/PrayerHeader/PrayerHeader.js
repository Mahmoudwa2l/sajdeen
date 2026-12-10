import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, ImageBackground, Image, Animated } from 'react-native';
import { styles } from './PrayerHeader.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import Svg, { Path, Rect, Circle, G } from 'react-native-svg';
import { getPrayerStatus, PRAYER_KEYS } from '../../utils/prayerUtils';
import { formatNumber } from '../../utils/formatUtils';
import useTimeFormat from '../../utils/useTimeFormat';

/* ---------------------------------------------
   All coordinates are symmetric around x = 200.
   Mirror rule: rightX = 400 - leftX
   --------------------------------------------- */
const MosqueSilhouette = ({ color }) => (
  <Svg width="100%" height={260} viewBox="0 0 400 180" preserveAspectRatio="xMidYMax meet" fill="none">
    <Circle cx="40" cy="20" r="1.1" fill={color} opacity={0.3} />
    <Circle cx="360" cy="20" r="1.1" fill={color} opacity={0.3} />
    <Circle cx="85" cy="35" r="0.8" fill={color} opacity={0.22} />
    <Circle cx="315" cy="35" r="0.8" fill={color} opacity={0.22} />
    <Circle cx="155" cy="14" r="1" fill={color} opacity={0.28} />
    <Circle cx="245" cy="14" r="1" fill={color} opacity={0.28} />
    <Circle cx="200" cy="10" r="0.8" fill={color} opacity={0.2} />
    <G opacity={0.07}>
      <Path d="M-15 148 H35 V180 H-15 Z" fill={color} />
      <Path d="M-5 125 Q10 108 25 125 Z" fill={color} />
      <Rect x="6" y="102" width="6" height="46" fill={color} />
      <Path d="M365 148 H415 V180 H365 Z" fill={color} />
      <Path d="M375 125 Q390 108 405 125 Z" fill={color} />
      <Rect x="388" y="102" width="6" height="46" fill={color} />
    </G>
    <G opacity={0.11}>
      <Path d="M52 122 Q85 90 118 122 Z" fill={color} />
      <Rect x="52" y="122" width="66" height="58" fill={color} />
      <Rect x="58" y="82" width="8" height="40" fill={color} />
      <Path d="M54 82 Q62 68 70 82 Z" fill={color} />
      <Rect x="108" y="82" width="8" height="40" fill={color} />
      <Path d="M104 82 Q112 68 120 82 Z" fill={color} />
      <Path d="M282 122 Q315 90 348 122 Z" fill={color} />
      <Rect x="282" y="122" width="66" height="58" fill={color} />
      <Rect x="334" y="82" width="8" height="40" fill={color} />
      <Path d="M330 82 Q338 68 346 82 Z" fill={color} />
      <Rect x="284" y="82" width="8" height="40" fill={color} />
      <Path d="M280 82 Q288 68 296 82 Z" fill={color} />
    </G>
    <G>
      <Rect x="100" y="162" width="200" height="18" fill={color} opacity={0.06} />
      <Path d="M118 148 Q118 118 143 110 Q168 118 168 148" fill={color} opacity={0.09} />
      <Rect x="118" y="148" width="50" height="32" fill={color} opacity={0.09} />
      <Path d="M232 148 Q232 118 257 110 Q282 118 282 148" fill={color} opacity={0.09} />
      <Rect x="232" y="148" width="50" height="32" fill={color} opacity={0.09} />
      <Rect x="130" y="128" width="140" height="52" fill={color} opacity={0.12} />
      <Path d="M145 128 Q145 74 200 54 Q255 74 255 128" fill={color} opacity={0.16} />
      <Rect x="106" y="48" width="14" height="112" fill={color} opacity={0.14} />
      <Path d="M102 48 Q113 26 124 48 Z" fill={color} opacity={0.14} />
      <Circle cx="113" cy="38" r="5" fill={color} opacity={0.22} />
      <Rect x="280" y="48" width="14" height="112" fill={color} opacity={0.14} />
      <Path d="M276 48 Q287 26 298 48 Z" fill={color} opacity={0.14} />
      <Circle cx="287" cy="38" r="5" fill={color} opacity={0.22} />
      <Path d="M182 162 Q182 148 188 145 Q194 148 194 162" fill={color} opacity={0.1} />
      <Path d="M206 162 Q206 148 212 145 Q218 148 218 162" fill={color} opacity={0.1} />
      <Circle cx="200" cy="46" r="6" fill={color} opacity={0.25} />
    </G>
  </Svg>
);


/* --- Marquee Text (auto-scroll for overflowing text) --- */
const MarqueeText = ({ children, style, containerWidth = 110, isRTL = false }) => {
  const scrollX = useRef(new Animated.Value(0)).current;
  const [textWidth, setTextWidth] = useState(0);
  const animRef = useRef(null);

  const onTextLayout = useCallback((e) => {
    setTextWidth(e.nativeEvent.layout.width);
  }, []);

  useEffect(() => {
    if (animRef.current) {
      animRef.current.stop();
      animRef.current = null;
    }

    const overflow = textWidth - containerWidth;
    if (overflow > 0) {
      // RTL: start from -overflow (text shifted left so end shows), scroll to 0
      // LTR: start from 0 (text at start), scroll to -overflow
      const startValue = isRTL ? -overflow : 0;
      const endValue = isRTL ? 0 : -overflow;
      scrollX.setValue(startValue);

      const speed = 25; // pixels per second
      const duration = (overflow / speed) * 1000;
      const pauseDuration = 1500;

      const anim = Animated.loop(
        Animated.sequence([
          Animated.delay(pauseDuration),
          Animated.timing(scrollX, {
            toValue: endValue,
            duration,
            useNativeDriver: true,
          }),
          Animated.delay(pauseDuration),
          Animated.timing(scrollX, {
            toValue: startValue,
            duration,
            useNativeDriver: true,
          }),
        ])
      );
      animRef.current = anim;
      anim.start();
    } else {
      scrollX.setValue(0);
    }

    return () => {
      if (animRef.current) {
        animRef.current.stop();
      }
    };
  }, [textWidth, containerWidth, isRTL]);

  const needsScroll = textWidth > containerWidth;

  return (
    <View style={{ width: containerWidth, overflow: 'hidden' }}>
      <Animated.Text
        style={[
          style,
          { writingDirection: isRTL ? 'rtl' : 'ltr', textAlign: isRTL ? 'right' : 'left' },
          needsScroll && { transform: [{ translateX: scrollX }] },
        ]}
        numberOfLines={1}
        onLayout={onTextLayout}
      >
        {children}
      </Animated.Text>
    </View>
  );
};

/* --- Header Component --- */
const PrayerHeader = ({ children, prayerTimes, locationName }) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  /* Live clock */
  const [now, setNow] = useState(new Date());
  const { formatClock, formatPrayerTime } = useTimeFormat();

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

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

  /* Next prayer countdown */
  const status = prayerTimes ? getPrayerStatus(prayerTimes) : null;
  const nextKey = status != null ? PRAYER_KEYS[status.nextIdx] : null;

  let hijriStr = '';
  try {
    hijriStr = now.toLocaleDateString(
      ['ar', 'ur'].includes(i18n.language) ? 'ar-u-ca-islamic' : 'en-u-ca-islamic',
      { year: 'numeric', month: 'long', day: 'numeric' }
    );
  } catch (e) {
    // Fallback if the JS engine (like Hermes) doesn't support Islamic calendar formats
    hijriStr = now.toLocaleDateString(
      ['ar', 'ur'].includes(i18n.language) ? 'ar' : 'en',
      { year: 'numeric', month: 'long', day: 'numeric' }
    );
  }

  const displayLocation = locationName || (['ar', 'ur'].includes(i18n.language) ? 'جارٍ التحديد...' : 'Locating...');

  /* Calculating state */
  if (!status || !nextKey) {
    return (
      <View
        style={[styles.container, { paddingTop: Math.max(insets.top + 56, 100) }]}
      >
        <View style={[styles.mosqueContainer, isRTL ? { transform: [{ scaleX: -1 }] } : null]} pointerEvents="none">
          <Image source={require('../../../assets/mosquebg.png')} style={{ width: '100%', height: 260, opacity: 0.10 }} resizeMode="cover" />
        </View>
        <View style={[styles.headerTop, isRTL && styles.rowRTL]}>
          <View style={[styles.clockBlock, isRTL && { alignItems: 'flex-end' }]}>
            <View style={[styles.timeRow, isRTL && styles.rowRTL]}>
              <Text style={styles.timeText}>{isRTL ? 'جارٍ الحساب...' : 'Calculating...'}</Text>
            </View>
            <View style={styles.countdownRow}>
              <Text style={styles.countdownText}>
                {formatNumber(mainTime, isRTL)} {period}
              </Text>
            </View>
          </View>
        </View>
        {children}
      </View>
    );
  }

  const displayCountdown = isRTL
    ? (status.h > 0 ? `${status.h}س ${status.m}د` : `${status.m}د`)
    : status.countdown;

  return (
    <ImageBackground
      /* source={require('../../../assets/hero_bg.png')} */
      style={[styles.container, { paddingTop: Math.max(insets.top + 56, 100) }]}
      imageStyle={{ opacity: 0.20 }}
      resizeMode="cover"
    >
      <View style={[styles.mosqueContainer, isRTL ? { transform: [{ scaleX: -1 }] } : null]} pointerEvents="none">
        <Image source={require('../../../assets/mosquebg.png')} style={{ width: '100%', height: 260, opacity: 0.10 }} resizeMode="cover" />
      </View>

      <View style={styles.headerTop}>
        <View style={styles.clockBlock}>
          <View style={{ alignSelf: 'flex-start' }}>
            <View style={[styles.nextPrayerLabelRow, isRTL && styles.rowRTL, { alignSelf: isRTL ? 'flex-end' : 'flex-start' }]}>
              <Text style={styles.nextPrayerLabel}>
                {isRTL
                  ? `${t(nextKey)} ${'بعد'}`
                  : `${t(nextKey)} ${'in'}`}
              </Text>
            </View>
            <View style={styles.timeRow}>
              <Text 
                style={[
                  styles.timeText, 
                  { textAlign: 'left' }
                ]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {`${status.h}:${String(status.m).padStart(2, '0')}`}
                <Text style={{ fontSize: 30, color: 'rgba(255,255,255,0.85)' }}>
                  :{String(status.s).padStart(2, '0')}
                </Text>
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.dateBlock}>
          <Text style={styles.hijriDate}>{hijriStr}</Text>
          <View style={styles.locationPill}>
            <Ionicons name="location-sharp" size={11} color="#FFFFFF" />
            <MarqueeText style={[styles.locationText, { maxWidth: undefined }]} containerWidth={100} isRTL={isRTL}>
              {'  '}{displayLocation}
            </MarqueeText>
          </View>
        </View>
      </View>

      {children}
    </ImageBackground>
  );
};

export default PrayerHeader;
