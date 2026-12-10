/**
 * LiquidGlassTabBar.js
 *
 * iOS 26 "Liquid Glass" bottom tab bar for React Navigation.
 *
 * ┌─────────────────────────────────────────────────┐
 * │  iOS 26+  →  native GlassView (expo-glass-effect)│
 * │  iOS <26  →  BlurView pill with glass-like look  │
 * │  Android  →  solid elevated bar                  │
 * │  Reduce Transparency → solid opaque fallback     │
 * └─────────────────────────────────────────────────┘
 *
 * The active tab gets a translucent "bubble" indicator that
 * slides between tabs with spring physics — matching the
 * iOS 26 native tab bar behavior.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Platform,
  AccessibilityInfo,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeContext';
import { useTranslation } from 'react-i18next';

/* ── Conditionally import expo-glass-effect ── */
let GlassView = null;
let isLiquidGlassAvailable = () => false;
let isGlassEffectAPIAvailable = () => false;

try {
  const glassModule = require('expo-glass-effect');
  GlassView = glassModule.GlassView;
  isLiquidGlassAvailable = glassModule.isLiquidGlassAvailable;
  isGlassEffectAPIAvailable = glassModule.isGlassEffectAPIAvailable;
} catch (e) {
  // expo-glass-effect not available — will use fallback
}

const SCREEN_WIDTH = Dimensions.get('window').width;

/*
 * ── Geometry ──
 * Apple's iOS capsule: borderRadius = height / 2.
 * The bubble indicator is concentric: inset by BUBBLE_INSET on all sides,
 * so its radius = (BAR_HEIGHT - 2 * BUBBLE_INSET) / 2.
 */
const TAB_BAR_H = 16;
const BAR_HEIGHT = 64;
const BAR_RADIUS = BAR_HEIGHT / 2;              // 32 — perfect capsule
const BUBBLE_INSET = 6;
const BUBBLE_HEIGHT = BAR_HEIGHT - BUBBLE_INSET * 2;  // 52
const BUBBLE_RADIUS = BUBBLE_HEIGHT / 2;              // 26

/* ═══════════════════════════════════════════
   iOS Liquid Glass Floating Capsule Indicator
   Apple-spec spring physics & momentum stretch
   ═══════════════════════════════════════════ */
const GlassBubble = ({ activeIndex, tabCount, isDark, isRTL }) => {
  const paddingH = 6;
  const barInnerWidth = SCREEN_WIDTH - TAB_BAR_H * 2 - paddingH * 2;
  const tabWidth = barInnerWidth / tabCount;
  const bubbleMargin = 3;
  const bubbleWidth = tabWidth - bubbleMargin * 2;

  const visualIndex = isRTL ? tabCount - 1 - activeIndex : activeIndex;
  const prevVisualIndexRef = useRef(visualIndex);

  const translateX = useSharedValue(visualIndex * tabWidth);
  const scaleX = useSharedValue(1);
  const scaleY = useSharedValue(1);

  useEffect(() => {
    const prevIdx = prevVisualIndexRef.current;
    const currentIdx = isRTL ? tabCount - 1 - activeIndex : activeIndex;
    prevVisualIndexRef.current = currentIdx;

    const targetX = currentIdx * tabWidth;
    const distance = currentIdx - prevIdx;

    // Apple iOS fluid spring curve: crisp, responsive, zero sluggish lag
    translateX.value = withSpring(targetX, {
      damping: 24,
      stiffness: 280,
      mass: 0.8,
    });

    if (distance !== 0) {
      const absDist = Math.min(Math.abs(distance), 3);
      const stretchAmount = 1 + absDist * 0.05;
      const squishAmount = Math.max(0.92, 1 - absDist * 0.03);

      scaleX.value = withSequence(
        withTiming(stretchAmount, { duration: 130 }),
        withSpring(1, { damping: 16, stiffness: 260, mass: 0.6 })
      );
      scaleY.value = withSequence(
        withTiming(squishAmount, { duration: 130 }),
        withSpring(1, { damping: 16, stiffness: 260, mass: 0.6 })
      );
    }
  }, [activeIndex, tabWidth, isRTL, tabCount]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { scaleX: scaleX.value },
      { scaleY: scaleY.value },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.bubble,
        {
          left: paddingH + bubbleMargin,
          width: bubbleWidth,
          borderColor: isDark
            ? 'rgba(255,255,255,0.22)'
            : 'rgba(255,255,255,0.95)',
          shadowColor: '#000',
          shadowOpacity: isDark ? 0.30 : 0.12,
          shadowOffset: { width: 0, height: 2 },
          shadowRadius: 6,
          elevation: 3,
        },
        animatedStyle,
      ]}
    >
      <LinearGradient
        colors={
          isDark
            ? ['rgba(255,255,255,0.22)', 'rgba(255,255,255,0.07)']
            : ['rgba(255,255,255,0.98)', 'rgba(255,255,255,0.80)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Specular hairline reflection for 3D glass depth */}
      <View
        style={[
          styles.bubbleSpecular,
          {
            backgroundColor: isDark
              ? 'rgba(255,255,255,0.30)'
              : 'rgba(255,255,255,0.85)',
          },
        ]}
      />
    </Animated.View>
  );
};

/* ═══════════════════════════════════════════
   Single tab button
   ═══════════════════════════════════════════ */
const TabButton = React.memo(({ label, icon, isFocused, onPress, onLongPress, colors }) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(isFocused ? 1 : 0.55);

  useEffect(() => {
    scale.value = withSpring(isFocused ? 1.1 : 1, {
      damping: 14,
      stiffness: 250,
    });
    opacity.value = withTiming(isFocused ? 1 : 0.55, { duration: 250 });
  }, [isFocused]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const labelStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.92, { damping: 15, stiffness: 350 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(isFocused ? 1.1 : 1, { damping: 14, stiffness: 250 });
  };

  const handlePress = (e) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress(e);
  };

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={label}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onLongPress={onLongPress}
      activeOpacity={0.8}
      style={styles.tabButton}
    >
      <Animated.View style={[styles.tabIconWrap, animatedStyle]}>
        {icon}
      </Animated.View>
      <Animated.Text
        style={[
          styles.tabLabel,
          { color: isFocused ? colors.tabBarActive : colors.tabBarInactive },
          labelStyle,
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit={true}
        minimumFontScale={0.8}
      >
        {label}
      </Animated.Text>
    </TouchableOpacity>
  );
});

/* ═══════════════════════════════════════════
   Main Liquid Glass Tab Bar
   ═══════════════════════════════════════════ */
const LiquidGlassTabBar = ({ state, descriptors, navigation }) => {
  const { colors, isDark } = useTheme();
  const { i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();
  const [reduceTransparency, setReduceTransparency] = useState(false);

  /* ── Accessibility: Reduce Transparency ── */
  useEffect(() => {
    const check = async () => {
      try {
        const reduced = await AccessibilityInfo.isReduceTransparencyEnabled();
        setReduceTransparency(reduced);
      } catch { /* noop */ }
    };
    check();
    const sub = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      setReduceTransparency,
    );
    return () => sub?.remove?.();
  }, []);

  /* ── Platform capabilities ── */
  const canUseGlass =
    Platform.OS === 'ios' &&
    GlassView !== null &&
    isLiquidGlassAvailable() &&
    isGlassEffectAPIAvailable() &&
    !reduceTransparency;

  const useBlurFallback =
    Platform.OS === 'ios' && !canUseGlass && !reduceTransparency;

  const activeIndex = state.index;

  /* ── Build tabs from navigation state ── */
  const tabs = state.routes.map((route, index) => {
    const { options } = descriptors[route.key];
    const label =
      options.tabBarLabel ?? options.title ?? route.name;
    const isFocused = state.index === index;
    const icon = options.tabBarIcon?.({
      focused: isFocused,
      color: isFocused ? colors.tabBarActive : colors.tabBarInactive,
      size: 22,
    });
    const onPress = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name, route.params);
      }
    };
    const onLongPress = () => {
      navigation.emit({ type: 'tabLongPress', target: route.key });
    };
    return { label, icon, isFocused, onPress, onLongPress, key: route.key };
  });

  /* No manual reversal needed — flexDirection handles RTL order */

  const renderInner = () => (
    <View style={[styles.innerBar, isRTL && styles.innerBarRTL]}>
      <GlassBubble
        activeIndex={activeIndex}
        tabCount={tabs.length}
        isDark={isDark}
        isRTL={isRTL}
      />
      {tabs.map((tab) => (
        <TabButton
          key={tab.key}
          label={tab.label}
          icon={tab.icon}
          isFocused={tab.isFocused}
          onPress={tab.onPress}
          onLongPress={tab.onLongPress}
          colors={colors}
        />
      ))}
    </View>
  );

  const bottomPad = Math.max(insets.bottom - 6, 8);

  /* ════════════════════════════════
     iOS 26+ — Native Liquid Glass
     ════════════════════════════════ */
  if (canUseGlass) {
    return (
      <View style={[styles.outerWrap, { paddingBottom: bottomPad }]}>
        <GlassView
          style={styles.glassShell}
          glassEffectStyle="regular"
          isInteractive
          colorScheme={isDark ? 'dark' : 'light'}
        >
          {renderInner()}
        </GlassView>
      </View>
    );
  }

  /* ════════════════════════════════
     iOS < 26 — BlurView fallback
     Apple-style frosted glass pill
     ════════════════════════════════ */
  if (useBlurFallback) {
    return (
      <View style={[styles.outerWrap, { paddingBottom: bottomPad }]}>
        <View style={styles.blurShell}>
          {/* Base blur layer */}
          <BlurView
            tint={isDark ? 'systemChromeMaterialDark' : 'systemChromeMaterial'}
            intensity={92}
            style={StyleSheet.absoluteFill}
          />
          {/* Tint overlay for extra glass depth */}
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: isDark
                  ? 'rgba(30, 30, 48, 0.35)'
                  : 'rgba(250, 250, 255, 0.25)',
              },
            ]}
          />
          {/* Specular highlight on top edge */}
          <View
            style={[
              styles.specularHighlight,
              {
                backgroundColor: isDark
                  ? 'rgba(255,255,255,0.06)'
                  : 'rgba(255,255,255,0.55)',
              },
            ]}
          />
          {renderInner()}
        </View>
      </View>
    );
  }

  /* ════════════════════════════════
     Android / Reduce Transparency
     Solid elevated bar
     ════════════════════════════════ */
  return (
    <View style={[styles.outerWrap, { paddingBottom: bottomPad }]}>
      <View
        style={[
          styles.solidShell,
          {
            backgroundColor: colors.tabBarBackground,
            borderColor: colors.tabBarBorder,
          },
        ]}
      >
        {renderInner()}
      </View>
    </View>
  );
};

/* ═══════════════════════════════
   Styles
   ═══════════════════════════════ */
const styles = StyleSheet.create({
  /* Absolute wrapper pinned to bottom */
  outerWrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    alignItems: 'center',
  },

  /* ── Glass shell (iOS 26+) ── */
  glassShell: {
    marginHorizontal: TAB_BAR_H,
    borderRadius: BAR_RADIUS,
    borderCurve: 'continuous',
    overflow: 'hidden',
    width: SCREEN_WIDTH - TAB_BAR_H * 2,
  },

  /* ── Blur shell (iOS <26) ── */
  blurShell: {
    marginHorizontal: TAB_BAR_H,
    borderRadius: BAR_RADIUS,
    borderCurve: 'continuous',
    overflow: 'hidden',
    width: SCREEN_WIDTH - TAB_BAR_H * 2,
    /* Refined Apple-like shadow */
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.20,
    shadowRadius: 30,
    /* Hairline border for crisp definition */
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.25)',
  },

  /* ── Solid shell (Android) ── */
  solidShell: {
    marginHorizontal: TAB_BAR_H,
    borderRadius: BAR_RADIUS,
    borderCurve: 'continuous',
    width: SCREEN_WIDTH - TAB_BAR_H * 2,
    borderWidth: 1,
    elevation: 20,
  },

  /* Specular highlight — thin light strip on top */
  specularHighlight: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: StyleSheet.hairlineWidth,
    borderRadius: 1,
  },

  /* ── Inner bar layout ── */
  innerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: BAR_HEIGHT,
    paddingHorizontal: 6,
  },
  innerBarRTL: {
    flexDirection: 'row-reverse',
  },

  bubble: {
    position: 'absolute',
    left: 0,
    top: BUBBLE_INSET,
    bottom: BUBBLE_INSET,
    borderRadius: BUBBLE_RADIUS,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    zIndex: 0,
  },
  bubbleSpecular: {
    position: 'absolute',
    top: 0,
    left: 10,
    right: 10,
    height: StyleSheet.hairlineWidth,
    borderRadius: 1,
  },

  /* ── Tab button ── */
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    gap: 2,
    zIndex: 1,
  },
  tabIconWrap: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    fontFamily: 'Cairo_600SemiBold',
    letterSpacing: 0.1,
  },
});

export default LiquidGlassTabBar;
