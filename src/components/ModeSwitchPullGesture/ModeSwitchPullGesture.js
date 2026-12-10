/**
 * ModeSwitchPullGesture — Pull-down gesture overlay that enables switching
 * between Reading Mode and Memorization Mode on the Quran Surah screen.
 *
 * Uses the v1 PanGestureHandler API with simultaneousHandlers for proper
 * gesture composition with RNGH's FlatList.
 *
 * Features:
 *  - Progressive haptic feedback that intensifies as the user drags further
 *  - Rubber-banding pull with smooth spring-back animation
 *  - Dynamic "release now" text when threshold is reached
 *
 * Props:
 *   isAtTop        {SharedValue<boolean>}  — whether the FlatList is scrolled to top
 *   currentMode    {'reading'|'memorization'}
 *   onModeSwitch   {function}              — called when threshold is met and user releases
 *   scrollRef      {React.RefObject}       — ref to the RNGH FlatList (for simultaneousHandlers)
 *   children       {ReactNode}             — the RNGH FlatList
 */
import React, { useCallback, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { PanGestureHandler, State } from 'react-native-gesture-handler';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_W } = Dimensions.get('window');
const ACTIVATION_THRESHOLD = 220; // raw px of pull needed to trigger switch
const MAX_PULL = 300;             // visual cap (dampened) for the indicator

// Pre-compute the dampened value at the activation threshold
const THRESHOLD_DAMPENED = MAX_PULL * (1 - Math.exp(-(ACTIVATION_THRESHOLD * 1.2) / MAX_PULL));

// Haptic timing: fires continuously while dragging, interval decreases as
// pull increases (tighter rumble near threshold)
const HAPTIC_INTERVAL_MAX = 50;  // ms between ticks at low pull
const HAPTIC_INTERVAL_MIN = 25;  // ms between ticks near threshold

const ModeSwitchPullGesture = ({
  isAtTop,
  currentMode,
  onModeSwitch,
  scrollRef,
  children,
}) => {
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();

  const panRef = useRef(null);

  // ── Animation state (Reanimated shared values for UI-thread rendering) ──
  const pullDistance = useSharedValue(0);
  const thresholdReached = useSharedValue(false); // drives UI text change

  // ── Gesture state (JS refs — updated from JS-thread callbacks) ──
  const isActiveRef = useRef(false);
  const hasReachedThresholdRef = useRef(false);
  const lastHapticDy = useRef(0); // raw dy where the last haptic was fired

  const targetMode = currentMode === 'reading' ? 'memorization' : 'reading';
  const targetIcon = targetMode === 'memorization' ? 'brain-outline' : 'book-outline';
  const targetLabel = targetMode === 'memorization'
    ? t('switchToMemorization')
    : t('switchToReading');

  // ── JS-thread callbacks ──
  const triggerSwitch = useCallback(() => {
    onModeSwitch?.();
  }, [onModeSwitch]);

  // ── Gesture event handler (fires continuously while pan is ACTIVE) ──
  const onGestureEvent = useCallback(({ nativeEvent }) => {
    if (!isActiveRef.current) return;

    const rawDy = Math.max(0, nativeEvent.translationY);
    // Rubber-banding: diminishing returns for Instagram-like feel (increased resistance)
    const dampened = MAX_PULL * (1 - Math.exp(-(rawDy * 0.8) / MAX_PULL));
    pullDistance.value = dampened;

    // ── Continuous haptic feedback (distance-based) ──
    // Fires selectionAsync() every 10px of movement for a smooth, steady rumble.
    const delta = Math.abs(rawDy - lastHapticDy.current);
    if (delta >= 10) {
      lastHapticDy.current = rawDy;
      Haptics.selectionAsync().catch(() => {});
    }

    // ── Threshold detection ──
    if (rawDy >= ACTIVATION_THRESHOLD) {
      if (!hasReachedThresholdRef.current) {
        hasReachedThresholdRef.current = true;
        thresholdReached.value = true;
      }
    } else {
      if (hasReachedThresholdRef.current) {
        hasReachedThresholdRef.current = false;
        thresholdReached.value = false;
      }
    }
  }, [pullDistance, thresholdReached]);

  // ── State change handler ──
  const onHandlerStateChange = useCallback(({ nativeEvent }) => {
    if (nativeEvent.state === State.ACTIVE) {
      // Pan just activated — only engage if the list is scrolled to top
      isActiveRef.current = isAtTop.value;
      hasReachedThresholdRef.current = false;
      lastHapticDy.current = 0;
      thresholdReached.value = false;
    }

    if (nativeEvent.oldState === State.ACTIVE) {
      // Pan just ended or was cancelled
      if (isActiveRef.current) {
        if (hasReachedThresholdRef.current) {
          // Threshold reached → switch mode with smooth collapse
          pullDistance.value = withTiming(0, { duration: 200 });
          // Final strong haptic on release
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          triggerSwitch();
        } else {
          // Below threshold → spring back
          pullDistance.value = withSpring(0, {
            damping: 20,
            stiffness: 400,
            mass: 0.6,
          });
        }
      }
      isActiveRef.current = false;
      hasReachedThresholdRef.current = false;
      lastHapticDy.current = 0;
      thresholdReached.value = false;
    }
  }, [isAtTop, pullDistance, triggerSwitch, thresholdReached]);

  // ── Clone children to inject simultaneousHandlers={panRef} ──
  const enhancedChildren = React.Children.map(children, (child) => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, {
        simultaneousHandlers: panRef,
      });
    }
    return child;
  });

  // ─── Animated styles (run on UI thread) ─────────────────────

  // Indicator slides down from above the screen
  const indicatorStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      pullDistance.value,
      [0, THRESHOLD_DAMPENED * 0.5, MAX_PULL * 0.6],
      [-100, 0, 24],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      pullDistance.value,
      [0, 25, THRESHOLD_DAMPENED * 0.4],
      [0, 0.5, 1],
      Extrapolation.CLAMP,
    );
    const scale = interpolate(
      pullDistance.value,
      [0, THRESHOLD_DAMPENED * 0.5],
      [0.7, 1],
      Extrapolation.CLAMP,
    );
    return {
      transform: [{ translateY }, { scale }],
      opacity,
    };
  });

  // Content area shifts down following the pull
  const contentShiftStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pullDistance.value }],
  }));

  // Progress bar fill
  const progressStyle = useAnimatedStyle(() => {
    const progress = interpolate(
      pullDistance.value,
      [0, THRESHOLD_DAMPENED],
      [0, 1],
      Extrapolation.CLAMP,
    );
    return { width: `${progress * 100}%` };
  });

  // Icon scale bounce + rotation
  const iconStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      pullDistance.value,
      [THRESHOLD_DAMPENED - 20, THRESHOLD_DAMPENED, THRESHOLD_DAMPENED + 10],
      [1, 1.3, 1.15],
      Extrapolation.CLAMP,
    );
    const rotate = interpolate(
      pullDistance.value,
      [0, THRESHOLD_DAMPENED],
      [0, 360],
      Extrapolation.CLAMP,
    );
    return {
      transform: [{ scale }, { rotate: `${rotate}deg` }],
    };
  });

  // Glow backdrop when threshold is reached
  const glowStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      pullDistance.value,
      [THRESHOLD_DAMPENED - 12, THRESHOLD_DAMPENED],
      [0, 0.5],
      Extrapolation.CLAMP,
    );
    return { opacity };
  });

  // "Release now" label — opacity goes from 0 to 1 at threshold
  const releaseTextStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      pullDistance.value,
      [THRESHOLD_DAMPENED - 15, THRESHOLD_DAMPENED],
      [0, 1],
      Extrapolation.CLAMP,
    );
    const scale = interpolate(
      pullDistance.value,
      [THRESHOLD_DAMPENED - 15, THRESHOLD_DAMPENED, THRESHOLD_DAMPENED + 5],
      [0.8, 1.05, 1],
      Extrapolation.CLAMP,
    );
    return {
      opacity,
      transform: [{ scale }],
    };
  });

  // "Pull down" hint — visible before threshold, fades out at threshold
  const hintTextStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      pullDistance.value,
      [THRESHOLD_DAMPENED - 30, THRESHOLD_DAMPENED],
      [1, 0],
      Extrapolation.CLAMP,
    );
    return { opacity };
  });

  return (
    <View style={localStyles.wrapper}>
      {/* ── Mode Switch Indicator (positioned above content) ── */}
      <Animated.View
        style={[localStyles.indicatorContainer, indicatorStyle]}
        pointerEvents="none"
      >
        {/* Glow background */}
        <Animated.View
          style={[
            localStyles.glowBg,
            { backgroundColor: colors.primary },
            glowStyle,
          ]}
        />

        {/* Icon */}
        <Animated.View style={[localStyles.iconWrap, iconStyle]}>
          <View style={[localStyles.iconCircle, {
            backgroundColor: colors.primary + '20',
            borderColor: colors.primary + '40',
          }]}>
            {targetMode === 'memorization' ? (
              <MaterialCommunityIcons name="brain" size={28} color={colors.primary} />
            ) : (
              <Ionicons name="book-outline" size={28} color={colors.primary} />
            )}
          </View>
        </Animated.View>

        {/* Mode label */}
        <Text style={[localStyles.label, { color: colors.text }]}>
          {targetLabel}
        </Text>

        {/* Dynamic sublabel: "Pull down..." before threshold, "Release now!" at threshold */}
        <View style={localStyles.sublabelContainer}>
          <Animated.Text
            style={[
              localStyles.sublabel,
              { color: colors.textSecondary, position: 'absolute' },
              hintTextStyle,
            ]}
          >
            {t('releaseToSwitch')}
          </Animated.Text>
          <Animated.Text
            style={[
              localStyles.releaseNowText,
              { color: colors.primary },
              releaseTextStyle,
            ]}
          >
            ✓ {t('releaseNow', { defaultValue: 'Release now!' })}
          </Animated.Text>
        </View>

        {/* Progress bar */}
        <View style={[localStyles.progressTrack, { backgroundColor: colors.border + '40' }]}>
          <Animated.View
            style={[
              localStyles.progressFill,
              { backgroundColor: colors.primary },
              progressStyle,
            ]}
          />
        </View>
      </Animated.View>

      {/* ── Content with PanGestureHandler ── */}
      <PanGestureHandler
        ref={panRef}
        simultaneousHandlers={scrollRef}
        onGestureEvent={onGestureEvent}
        onHandlerStateChange={onHandlerStateChange}
        activeOffsetY={[-1000, 10]}
        failOffsetX={[-20, 20]}
      >
        <Animated.View style={[localStyles.contentWrap, contentShiftStyle]}>
          {enhancedChildren}
        </Animated.View>
      </PanGestureHandler>
    </View>
  );
};

const localStyles = StyleSheet.create({
  wrapper: {
    flex: 1,
    overflow: 'hidden',
  },
  indicatorContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  glowBg: {
    ...StyleSheet.absoluteFillObject,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  iconWrap: {
    marginBottom: 8,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 2,
  },
  sublabelContainer: {
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  sublabel: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  releaseNowText: {
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  progressTrack: {
    width: SCREEN_W * 0.5,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  contentWrap: {
    flex: 1,
  },
});

export default ModeSwitchPullGesture;
