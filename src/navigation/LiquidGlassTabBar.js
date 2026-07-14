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

import React, { useState, useEffect } from 'react';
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
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeContext';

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
   Animated glass bubble indicator
   Slides between tabs with spring physics
   ═══════════════════════════════════════════ */
const GlassBubble = ({ activeIndex, tabCount, colors, isDark }) => {
  const paddingH = 6;
  const barInnerWidth = SCREEN_WIDTH - TAB_BAR_H * 2 - paddingH * 2;
  const tabWidth = barInnerWidth / tabCount;
  const bubbleWidth = tabWidth * 0.78;
  const bubbleOffset = paddingH + ((tabWidth - bubbleWidth) / 2);

  const translateX = useSharedValue(activeIndex * tabWidth + bubbleOffset);

  useEffect(() => {
    translateX.value = withSpring(activeIndex * tabWidth + bubbleOffset, {
      damping: 18,
      stiffness: 200,
      mass: 0.6,
      overshootClamping: false,
    });
  }, [activeIndex, tabWidth, bubbleOffset]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.bubble,
        {
          width: bubbleWidth,
          borderColor: isDark
            ? 'rgba(255,255,255,0.14)'
            : 'rgba(255,255,255,0.9)',
          shadowColor: isDark ? '#FFF' : '#000',
          shadowOpacity: isDark ? 0.05 : 0.08,
          shadowOffset: { width: 0, height: 1 },
          shadowRadius: 8,
          overflow: 'hidden',
        },
        animatedStyle,
      ]}
    >
      <LinearGradient
        colors={
          isDark
            ? ['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.04)']
            : ['rgba(255,255,255,0.92)', 'rgba(255,255,255,0.50)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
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

  /* ── Shared tab content ── */
  const renderInner = () => (
    <View style={styles.innerBar}>
      <GlassBubble
        activeIndex={activeIndex}
        tabCount={tabs.length}
        colors={colors}
        isDark={isDark}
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
          tintColor={colors.tabBarActive}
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

  /* ── Glass bubble (active indicator) ── */
  bubble: {
    position: 'absolute',
    top: BUBBLE_INSET,
    bottom: BUBBLE_INSET,
    borderRadius: BUBBLE_RADIUS,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
  },

  /* ── Tab button ── */
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    gap: 2,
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
