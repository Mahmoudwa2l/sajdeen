import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  Pressable, StatusBar, Animated, TouchableWithoutFeedback, Dimensions
} from 'react-native';
import { PanGestureHandler, State, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles } from './TimeFormatToggle.styles';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useTimeFormat, { TIME_FORMATS } from '../../utils/useTimeFormat';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

const TimeFormatToggle = () => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const { timeFormat, setTimeFormat } = useTimeFormat();

  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const FORMAT_OPTIONS = [
    { code: 'system', label: isRTL ? 'نظام الجهاز' : 'System Default', icon: 'settings-outline' },
    { code: '12h',    label: isRTL ? '١٢ ساعة (ص/م)' : '12-Hour (AM/PM)', icon: 'time-outline' },
    { code: '24h',    label: isRTL ? '٢٤ ساعة' : '24-Hour', icon: 'timer-outline' },
  ];

  const current = FORMAT_OPTIONS.find((f) => f.code === timeFormat) || FORMAT_OPTIONS[0];

  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const isDismissing = useRef(false);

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
    ]).start(() => setOpen(false));
  }, []);

  const dismissRef = useRef(dismissSheet);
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

  const handleSelect = async (fmtCode) => {
    dismissSheet();
    if (fmtCode !== timeFormat) {
      await setTimeFormat(fmtCode);
    }
  };

  return (
    <>
      <TouchableOpacity
        style={[styles.pill, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => setOpen(true)}
        activeOpacity={0.7}
      >
        <Text style={[styles.pillCode, { color: colors.text }, isRTL && { letterSpacing: 0 }]}>
          {current.code === 'system' ? (isRTL ? ' نظام ' : 'System') : current.code.toUpperCase()}
        </Text>
        <Ionicons name="chevron-down" size={12} color={colors.textSecondary} />
      </TouchableOpacity>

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
            {isRTL ? 'تنسيق الوقت' : 'Time Format'}
          </Text>

          <View style={styles.optionList}>
            {FORMAT_OPTIONS.map((opt) => {
              const selected = opt.code === timeFormat;
              return (
                <TouchableOpacity
                  key={opt.code}
                  onPress={() => handleSelect(opt.code)}
                  activeOpacity={0.7}
                  style={[
                    styles.optRow,
                    isRTL && styles.rowRTL,
                    {
                      backgroundColor: selected ? colors.primary + '15' : 'transparent',
                      borderColor: selected ? colors.primary + '50' : colors.border + '40',
                    },
                  ]}
                >
                  <Ionicons name={opt.icon} size={24} color={selected ? colors.primary : colors.textSecondary} />
                  <View style={[styles.optText, isRTL && { alignItems: 'flex-end' }]}>
                    <Text style={[styles.optLabel, { color: selected ? colors.text : colors.textSecondary }]}>
                      {opt.label}
                    </Text>
                  </View>
                  {selected && (
                    <MaterialCommunityIcons
                      name="check-circle"
                      size={22}
                      color={colors.primary}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
            </Animated.View>
          </PanGestureHandler>
        </GestureHandlerRootView>
      </Modal>
    </>
  );
};


export default TimeFormatToggle;
