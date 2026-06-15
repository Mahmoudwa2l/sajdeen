import React, { useRef, useEffect } from 'react';
import { View, Text, Animated, PanResponder, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../theme/ThemeContext';
import { styles } from './FloatingAzkarPrompt.styles';
import Svg, { Circle } from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = 80;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const CIRCLE_RADIUS = 14;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

const FloatingAzkarPrompt = ({ type, onClose }) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const navigation = useNavigation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  // We care about both horizontal and vertical movement for swiping
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const timerProgress = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Animate circular progress
    Animated.timing(timerProgress, {
      toValue: 0,
      duration: 5000,
      useNativeDriver: false,
    }).start();

    // Auto-close after 5 seconds
    const timer = setTimeout(() => {
      handleClose(1, 0); // slide right to close automatically
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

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

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Trigger if moving horizontally OR moving downwards
        // Prevent scrolling up from triggering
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
      <View style={styles.header}>
        <View style={[styles.headerLeft, isRTL && styles.rowRTL]}>
          <Ionicons name={type === 'morning' ? 'partly-sunny' : 'moon'} size={20} color={type === 'morning' ? '#F59E0B' : '#6366F1'} />
          <Text style={[styles.title, { color: colors.text }, isRTL && styles.textRTL, isRTL && { marginLeft: 0, marginRight: 8 }]}>
            {type === 'morning' ? (t('morningDuaReminderTitle') || 'Morning Azkar') : (t('eveningDuaReminderTitle') || 'Evening Azkar')}
          </Text>
        </View>
        <TouchableOpacity onPress={() => handleClose(1, 0)} style={styles.closeButtonContainer} activeOpacity={0.7}>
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
              stroke={colors.primary}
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
      <Text style={[styles.desc, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
        {type === 'morning' ? (t('morningDuaReminderDesc') || 'Would you like to read your morning Azkar now?') : (t('eveningDuaReminderDesc') || 'Would you like to read your evening Azkar now?')}
      </Text>
      <View style={[styles.actions, isRTL && styles.rowRTL]}>
        <TouchableOpacity onPress={() => handleClose(1, 0)} style={styles.btnSecondary}>
          <Text style={[styles.btnSecondaryText, { color: colors.textSecondary }]}>{t('cancel') || 'Later'}</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => {
            onClose();
            navigation.navigate('Duas');
          }} 
          style={[styles.btnPrimary, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.btnPrimaryText}>{t('reciteNow') || 'Read Now'}</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default FloatingAzkarPrompt;
