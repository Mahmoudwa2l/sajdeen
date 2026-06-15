import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity,
  Modal, Alert, Pressable, StatusBar, Animated, TouchableWithoutFeedback, Dimensions
} from 'react-native';
import { PanGestureHandler, State, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles } from './LanguageToggle.styles';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { applyRTL } from '../../i18n';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

/* All supported languages */
const LANGUAGES = [
  { code: 'en', label: 'English',   native: 'English',    flag: '🇬🇧', rtl: false },
  { code: 'ar', label: 'Arabic',    native: 'العربية',    flag: '🇸🇦', rtl: true  },
  { code: 'ur', label: 'Urdu',      native: 'اردو',       flag: '🇵🇰', rtl: true  },
  { code: 'es', label: 'Spanish',   native: 'Español',    flag: '🇪🇸', rtl: false },
  { code: 'fr', label: 'French',    native: 'Français',   flag: '🇫🇷', rtl: false },
  { code: 'de', label: 'German',    native: 'Deutsch',    flag: '🇩🇪', rtl: false },
];

const LanguageToggle = () => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);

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

  const current = LANGUAGES.find((l) => l.code === i18n.language) || LANGUAGES[0];

  const handleSelect = async (lang) => {
    dismissSheet();
    if (lang.code === i18n.language) return;

    // 1. Persist & apply language
    await i18n.changeLanguage(lang.code);

    // 2. The app handles RTL completely seamlessly via JS styling!
    //    Native RTL is disabled via applyRTL to prevent double-flip issues.
    applyRTL(lang.code);
  };

  return (
    <>
      {/* ── Toggle button (compact, shown in header) ── */}
      <TouchableOpacity
        style={[styles.pill, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => setOpen(true)}
        activeOpacity={0.7}
      >
        <Text style={styles.flag}>{current.flag}</Text>
        <Text style={[styles.pillCode, { color: colors.text }]}>
          {current.code.toUpperCase()}
        </Text>
        <Ionicons name="chevron-down" size={12} color={colors.textSecondary} />
      </TouchableOpacity>

      {/* ── Language picker sheet ── */}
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
          {/* Handle bar */}
          <View style={[styles.handle, { backgroundColor: colors.textSecondary + '40' }]} />

          <Text style={[styles.sheetTitle, { color: colors.text }]}>
            🌍 {t('selectLanguage')}
          </Text>

          <View style={styles.langList}>
            {LANGUAGES.map((lang) => {
              const selected = lang.code === i18n.language;
              return (
                <TouchableOpacity
                  key={lang.code}
                  onPress={() => handleSelect(lang)}
                  activeOpacity={0.7}
                  style={[
                    styles.langRow,
                    {
                      backgroundColor: selected
                        ? colors.primary + '15'
                        : 'transparent',
                      borderColor: selected
                        ? colors.primary + '50'
                        : colors.border + '40',
                    },
                  ]}
                >
                  <Text style={styles.langFlag}>{lang.flag}</Text>
                  <View style={styles.langText}>
                    <Text style={[styles.langNative, { color: colors.text }]}>
                      {lang.native}
                    </Text>
                    <Text style={[styles.langLabel, { color: colors.textSecondary }]}>
                      {lang.label}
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


export default LanguageToggle;
