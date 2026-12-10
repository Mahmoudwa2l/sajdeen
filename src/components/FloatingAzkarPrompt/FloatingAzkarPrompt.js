import React, { useRef, useEffect } from 'react';
import { View, Text, Animated, PanResponder, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme/ThemeContext';
import { styles } from './FloatingAzkarPrompt.styles';
import Svg, { Circle } from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = 80;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const CIRCLE_RADIUS = 14;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

const FloatingAzkarPrompt = ({ type, onPlay, onClose }) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const isRTL = Boolean(
    i18n.language?.startsWith('ar') || 
    i18n.language?.startsWith('ur') || 
    i18n.dir?.() === 'rtl' || 
    ['ar', 'ur'].includes(i18n.language)
  );

  const promptType = typeof type === 'object' && type !== null ? type.type : type;
  const prayerName = typeof type === 'object' && type !== null ? type.prayer : null;

  // We care about both horizontal and vertical movement for swiping
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const timerProgress = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Animate circular progress
    Animated.timing(timerProgress, {
      toValue: 0,
      duration: 6000,
      useNativeDriver: false,
    }).start();

    // Auto-close after 6 seconds
    const timer = setTimeout(() => {
      handleClose(isRTL ? -1 : 1, 0); // slide in natural direction to close automatically
    }, 6000);

    return () => clearTimeout(timer);
  }, [isRTL]);

  const handleClose = (dirX = 1, dirY = 0) => {
    Animated.timing(pan, {
      toValue: { 
        x: dirX !== 0 ? dirX * SCREEN_WIDTH : 0, 
        y: dirY !== 0 ? dirY * SCREEN_HEIGHT : 0 
      },
      duration: 250,
      useNativeDriver: false,
    }).start(() => onClose());
  };

  const handlePlayPress = () => {
    if (onPlay) {
      onPlay();
    } else {
      onClose();
      router.push('/duas');
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Trigger if moving horizontally OR moving downwards
        return Math.abs(gestureState.dx) > 10 || gestureState.dy > 10;
      },
      onPanResponderGrant: () => {
        pan.setOffset({
          x: pan.x._value,
          y: pan.y._value
        });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [
          null,
          { dx: pan.x, dy: pan.y }
        ],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: (evt, gestureState) => {
        pan.flattenOffset();
        
        if (gestureState.dx > SWIPE_THRESHOLD) {
          handleClose(1, 0); // Swipe Right
        } else if (gestureState.dx < -SWIPE_THRESHOLD) {
          handleClose(-1, 0); // Swipe Left
        } else if (gestureState.dy > SWIPE_THRESHOLD) {
          handleClose(0, 1); // Swipe Down
        } else {
          // Spring back to center
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            friction: 5,
            useNativeDriver: false,
          }).start();
        }
      }
    })
  ).current;

  if (!type) return null;

  const strokeDashoffset = timerProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRCLE_CIRCUMFERENCE, 0]
  });

  // Calculate Title, Icon, Description based on promptType
  const isAfterPrayers = promptType === 'after_prayers';
  const displayPrayer = prayerName ? t(prayerName, { defaultValue: prayerName }) : null;

  const titleText = isAfterPrayers
    ? (displayPrayer 
        ? t('afterSpecificPrayerDuas', { prayer: displayPrayer, defaultValue: isRTL ? `أذكار بعد صلاة ${displayPrayer}` : `Duas After ${displayPrayer}` })
        : t('afterPrayerDuaReminderTitle', { defaultValue: isRTL ? 'أذكار بعد الصلاة' : 'After Prayer Duas' }))
    : (promptType === 'morning' 
        ? (t('morningDuaReminderTitle') || 'Morning Azkar') 
        : (t('eveningDuaReminderTitle') || 'Evening Azkar'));

  const descText = isAfterPrayers
    ? t('afterPrayerDuaReminderDesc', { defaultValue: isRTL ? 'استمع واقرأ الأدعية والأذكار المأثورة بعد إتمام صلاتك.' : 'Recite and listen to the authentic supplications after completing your prayer.' })
    : (promptType === 'morning' 
        ? (t('morningDuaReminderDesc') || 'Would you like to read your morning Azkar now?') 
        : (t('eveningDuaReminderDesc') || 'Would you like to read your evening Azkar now?'));

  const iconName = isAfterPrayers ? 'sparkles' : (promptType === 'morning' ? 'partly-sunny' : 'moon');
  const accentColor = isAfterPrayers ? '#6366F1' : (promptType === 'morning' ? '#F59E0B' : '#6366F1');

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateX: pan.x }, { translateY: pan.y }],
          backgroundColor: colors.surface,
          borderColor: colors.border || '#e2e8f0',
        }
      ]}
      {...panResponder.panHandlers}
    >
      {/* Header with Title + Icon on right (in RTL) and Close/Timer on left (in RTL) */}
      <View style={[styles.header, isRTL && styles.headerRTL]}>
        <View style={[styles.headerLeft, isRTL && styles.rowRTL]}>
          <Ionicons name={iconName} size={20} color={accentColor} />
          <Text 
            style={[
              styles.title, 
              { color: colors.text }, 
              isRTL && styles.textRTL, 
              isRTL ? { marginRight: 8, marginLeft: 0 } : { marginLeft: 8, marginRight: 0 }
            ]}
          >
            {titleText}
          </Text>
        </View>
        <TouchableOpacity onPress={() => handleClose(isRTL ? -1 : 1, 0)} style={styles.closeButtonContainer} activeOpacity={0.7}>
          <Svg width="32" height="32" style={styles.timerSvg}>
            <Circle
              cx="16"
              cy="16"
              r={CIRCLE_RADIUS}
              stroke={colors.border || 'rgba(150, 150, 150, 0.2)'}
              strokeWidth="2"
              fill="transparent"
            />
            <AnimatedCircle
              cx="16"
              cy="16"
              r={CIRCLE_RADIUS}
              stroke={accentColor || colors.primary}
              strokeWidth="2"
              fill="transparent"
              strokeDasharray={CIRCLE_CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </Svg>
          <Ionicons name="close" size={16} color={colors.textSecondary} style={styles.closeButton} />
        </TouchableOpacity>
      </View>

      {/* Description Text */}
      <Text style={[styles.desc, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
        {descText}
      </Text>

      {/* Actions */}
      <View style={[styles.actions, isRTL && styles.actionsRTL]}>
        {isRTL ? (
          <>
            <TouchableOpacity 
              onPress={handlePlayPress} 
              style={[styles.btnPrimary, { backgroundColor: accentColor || colors.primary }, styles.rowRTL]}
              activeOpacity={0.8}
            >
              <Ionicons name="play" size={15} color="#FFF" style={{ marginLeft: 6 }} />
              <Text style={styles.btnPrimaryText}>
                {isAfterPrayers 
                  ? t('playAfterPrayerDuas', { defaultValue: 'تشغيل الأذكار' })
                  : (t('reciteNow') || 'اقرأ الآن')
                }
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleClose(-1, 0)} style={styles.btnSecondary} activeOpacity={0.7}>
              <Text style={[styles.btnSecondaryText, { color: colors.textSecondary }]}>
                {t('cancel') || 'لاحقاً'}
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity onPress={() => handleClose(1, 0)} style={styles.btnSecondary} activeOpacity={0.7}>
              <Text style={[styles.btnSecondaryText, { color: colors.textSecondary }]}>
                {t('cancel') || 'Later'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={handlePlayPress} 
              style={[styles.btnPrimary, { backgroundColor: accentColor || colors.primary }]}
              activeOpacity={0.8}
            >
              <Ionicons name="play" size={15} color="#FFF" style={{ marginRight: 6 }} />
              <Text style={styles.btnPrimaryText}>
                {isAfterPrayers 
                  ? t('playAfterPrayerDuas', { defaultValue: 'Play Duas' })
                  : (t('reciteNow') || 'Read Now')
                }
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </Animated.View>
  );
};

export default FloatingAzkarPrompt;
