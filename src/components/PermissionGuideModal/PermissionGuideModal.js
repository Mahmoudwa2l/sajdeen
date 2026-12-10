import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, Modal, TouchableOpacity, StyleSheet,
  StatusBar, Animated, Dimensions, Platform, Linking,
  TouchableWithoutFeedback,
} from 'react-native';
import { PanGestureHandler, State, ScrollView as GHScrollView, GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

/**
 * PermissionGuideModal
 *
 * A swipe-to-dismiss bottom sheet (same pattern as KhatmaSetupModal & DailyActivity)
 * that shows a step-by-step guide for enabling a permission in iOS / Android settings.
 *
 * Props:
 *   visible    – boolean
 *   type       – 'location' | 'notification'
 *   onClose    – () => void
 */
const PermissionGuideModal = ({ visible, type = 'location', onClose }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  /* ── Gesture & animation refs ── */
  const [isAtTop, setIsAtTop] = useState(true);
  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const panRef = useRef(null);
  const scrollRef = useRef(null);
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const isDismissing = useRef(false);
  const scrollOffsetY = useRef(0);

  /* ── Entrance animation ── */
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
    }
  }, [visible]);

  /* ── Dismiss animation ── */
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

  /* ── Gesture handlers ── */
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

  /* ── Interpolated animations (matching KhatmaSetupModal) ── */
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

  /* ── Content based on type ── */
  const isLocation = type === 'location';
  const isIOS = Platform.OS === 'ios';

  const headerIcon = isLocation ? 'location' : 'notifications';
  const headerColor = isLocation ? colors.primary : colors.primary;

  const title = isLocation
    ? t('locGuideTitle', { defaultValue: 'Enable Location Access' })
    : t('notifGuideTitle', { defaultValue: 'Enable Notifications' });

  const subtitle = isLocation
    ? t('locGuideSubtitle', { defaultValue: 'Sajdeen needs your location to calculate accurate prayer times for your area.' })
    : t('notifGuideSubtitle', { defaultValue: 'Sajdeen needs notification access to remind you of prayer times so you never miss a prayer.' });

  const steps = isLocation
    ? isIOS
      ? [
          { icon: 'settings-outline', text: t('locStep1IOS', { defaultValue: 'Open your iPhone Settings app' }) },
          { icon: 'apps-outline', text: t('locStep2IOS', { defaultValue: 'Scroll down to "Apps" and tap "Sajdeen"' }) },
          { icon: 'location-outline', text: t('locStep3IOS', { defaultValue: 'Tap "Location"' }) },
          { icon: 'checkmark-circle-outline', text: t('locStep4IOS', { defaultValue: 'Select "While Using the App"' }) },
        ]
      : [
          { icon: 'settings-outline', text: t('locStep1Android', { defaultValue: 'Open your device Settings' }) },
          { icon: 'apps-outline', text: t('locStep2Android', { defaultValue: 'Tap "Apps" and find "Sajdeen"' }) },
          { icon: 'shield-checkmark-outline', text: t('locStep3Android', { defaultValue: 'Tap "Permissions"' }) },
          { icon: 'location-outline', text: t('locStep4Android', { defaultValue: 'Tap "Location" and select "Allow"' }) },
        ]
    : isIOS
      ? [
          { icon: 'settings-outline', text: t('notifStep1IOS', { defaultValue: 'Open your iPhone Settings app' }) },
          { icon: 'apps-outline', text: t('notifStep2IOS', { defaultValue: 'Scroll down to "Apps" and tap "Sajdeen"' }) },
          { icon: 'notifications-outline', text: t('notifStep3IOS', { defaultValue: 'Tap "Notifications"' }) },
          { icon: 'checkmark-circle-outline', text: t('notifStep4IOS', { defaultValue: 'Turn on "Allow Notifications"' }) },
        ]
      : [
          { icon: 'settings-outline', text: t('notifStep1Android', { defaultValue: 'Open your device Settings' }) },
          { icon: 'apps-outline', text: t('notifStep2Android', { defaultValue: 'Tap "Apps" and find "Sajdeen"' }) },
          { icon: 'notifications-outline', text: t('notifStep3Android', { defaultValue: 'Tap "Notifications"' }) },
          { icon: 'checkmark-circle-outline', text: t('notifStep4Android', { defaultValue: 'Turn on "Show notifications"' }) },
        ];

  const openSettings = () => {
    if (isIOS) {
      Linking.openURL('app-settings:');
    } else {
      Linking.openSettings();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={dismissSheet}>
      <GestureHandlerRootView style={{ flex: 1 }}>

        {/* ── Animated Backdrop ── */}
        <Animated.View style={[s.overlay, { opacity: backdropOpacity }]}>
          <TouchableWithoutFeedback onPress={dismissSheet}>
            <View style={{ flex: 1 }} />
          </TouchableWithoutFeedback>
        </Animated.View>

        {/* ── Swipeable Sheet ── */}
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
              s.sheet,
              {
                backgroundColor: colors.surface,
                paddingBottom: insets.bottom + 24,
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
            <GHScrollView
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
              {/* Handle */}
              <View style={s.handle} />

              {/* Header icon circle */}
              <View style={s.headerIconSection}>
                <View style={[s.headerCircleOuter, { backgroundColor: colors.primary + '12' }]}>
                  <View style={[s.headerCircleInner, { backgroundColor: colors.primary + '22' }]}>
                    <Ionicons name={headerIcon} size={34} color={colors.primary} />
                  </View>
                </View>
              </View>

              {/* Title & subtitle */}
              <Text style={[s.title, { color: colors.text }, isRTL && s.textRTL]}>
                {title}
              </Text>
              <Text style={[s.subtitle, { color: colors.textSecondary }, isRTL && s.textRTL]}>
                {subtitle}
              </Text>

              {/* Steps */}
              <View style={[s.stepsContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)', borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}>
                {steps.map((step, idx) => (
                  <View key={idx}>
                    <View style={[s.stepRow, isRTL && s.rowRTL]}>
                      {/* Step number */}
                      <View style={[s.stepNumCircle, { backgroundColor: colors.primary + '18' }]}>
                        <Text style={[s.stepNum, { color: colors.primary }]}>{idx + 1}</Text>
                      </View>

                      {/* Icon */}
                      <View style={[s.stepIconCircle, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}>
                        <Ionicons name={step.icon} size={18} color={colors.primary} />
                      </View>

                      {/* Text */}
                      <Text style={[s.stepText, { color: colors.text }, isRTL && s.textRTL, { flex: 1 }]}>
                        {step.text}
                      </Text>
                    </View>

                    {/* Connector line (except last) */}
                    {idx < steps.length - 1 && (
                      <View style={[s.connectorWrap, isRTL && { alignItems: 'flex-end' }]}>
                        <View style={[s.connector, { backgroundColor: colors.primary + '25' }]} />
                      </View>
                    )}
                  </View>
                ))}
              </View>

              {/* Action buttons */}
              <View style={s.btnRow}>
                <TouchableOpacity
                  style={[s.cancelBtn, { borderColor: colors.textSecondary + '40' }]}
                  onPress={dismissSheet}
                  activeOpacity={0.7}
                >
                  <Text style={[s.cancelText, { color: colors.textSecondary }]}>
                    {t('maybeLater', { defaultValue: 'Maybe Later' })}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.primaryBtn, { backgroundColor: colors.primary }]}
                  activeOpacity={0.7}
                  onPress={() => { openSettings(); dismissSheet(); }}
                >
                  <Ionicons name="settings-outline" size={18} color="#FFF" style={{ marginRight: isRTL ? 0 : 4, marginLeft: isRTL ? 4 : 0 }} />
                  <Text style={s.primaryBtnText}>
                    {t('openSettings', { defaultValue: 'Open Settings' })}
                  </Text>
                </TouchableOpacity>
              </View>
            </GHScrollView>
          </Animated.View>
        </PanGestureHandler>

      </GestureHandlerRootView>
    </Modal>
  );
};

/* ══════════════════ Styles ══════════════════ */
const s = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(128,128,128,0.3)',
    alignSelf: 'center',
    marginBottom: 20,
  },

  /* Header */
  headerIconSection: {
    alignItems: 'center',
    marginBottom: 18,
  },
  headerCircleOuter: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCircleInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 22,
    paddingHorizontal: 8,
  },
  textRTL: { textAlign: 'right' },
  rowRTL: { flexDirection: 'row-reverse' },

  /* Steps */
  stepsContainer: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  stepNumCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNum: {
    fontSize: 13,
    fontWeight: '800',
  },
  stepIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  connectorWrap: {
    paddingLeft: 14,
    height: 12,
  },
  connector: {
    width: 2,
    height: 12,
    borderRadius: 1,
  },

  /* Buttons — same as KhatmaSetupModal */
  btnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 25,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  primaryBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 25,
    gap: 4,
  },
  primaryBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

export default PermissionGuideModal;
