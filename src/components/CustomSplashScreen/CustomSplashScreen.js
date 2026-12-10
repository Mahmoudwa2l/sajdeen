import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View, Image, Text, StatusBar } from 'react-native';
import { styles } from './CustomSplashScreen.styles';

/**
 * Clean, reliable, minimalist splash screen for Sajdeen.
 * Ensures logo is 100% visible from Frame 1, with smooth scaling,
 * background glow aura, tagline, and seamless exit transition.
 */
export default function CustomSplashScreen({ isReady, onFinish }) {
  // Container scale & opacity for smooth exit
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const containerScale = useRef(new Animated.Value(1)).current;

  // Background glow aura
  const auraScale = useRef(new Animated.Value(0.85)).current;
  const auraOpacity = useRef(new Animated.Value(0.2)).current;

  // Logo animation - starts visible so it NEVER flashes or hides
  const logoScale = useRef(new Animated.Value(0.9)).current;
  const logoOpacity = useRef(new Animated.Value(1)).current;

  // Tagline opacity
  const taglineOpacity = useRef(new Animated.Value(0)).current;

  const [hidden, setHidden] = useState(false);
  const [animationFinished, setAnimationFinished] = useState(false);

  /* ─── Entrance Animations ─── */
  useEffect(() => {
    // 1. Logo spring scale to 1.0 immediately
    Animated.spring(logoScale, {
      toValue: 1,
      tension: 50,
      friction: 7,
      useNativeDriver: true,
    }).start();

    // 2. Pulse background aura
    Animated.parallel([
      Animated.timing(auraOpacity, {
        toValue: 0.35,
        duration: 700,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(auraScale, {
        toValue: 1.15,
        duration: 900,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();

    // 3. Fade in tagline
    Animated.timing(taglineOpacity, {
      toValue: 1,
      duration: 400,
      delay: 200,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(() => {
      setAnimationFinished(true);
    });
  }, []);

  /* ─── Exit Animation When App is Ready ─── */
  useEffect(() => {
    let timer;
    if (isReady && animationFinished) {
      timer = setTimeout(() => {
        Animated.parallel([
          Animated.timing(containerOpacity, {
            toValue: 0,
            duration: 450,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(containerScale, {
            toValue: 1.05,
            duration: 450,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]).start(() => {
          setHidden(true);
          if (onFinish) onFinish();
        });
      }, 300);
    }
    return () => clearTimeout(timer);
  }, [isReady, animationFinished, containerOpacity, containerScale, onFinish]);

  /* ─── Safety Fallback Timeout ─── */
  useEffect(() => {
    let safety;
    if (isReady && !animationFinished) {
      safety = setTimeout(() => setAnimationFinished(true), 3000);
    }
    return () => clearTimeout(safety);
  }, [isReady, animationFinished]);

  if (hidden) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        { opacity: containerOpacity, transform: [{ scale: containerScale }] },
      ]}
    >
      <StatusBar barStyle="light-content" backgroundColor="#1A9B8A" />

      {/* Background Radial Glow */}
      <Animated.View
        style={[
          styles.auraGlow,
          { opacity: auraOpacity, transform: [{ scale: auraScale }] },
        ]}
        pointerEvents="none"
      />

      {/* App Logo - Always visible from frame 1 */}
      <Animated.View
        style={[
          styles.logoWrapper,
          { opacity: logoOpacity, transform: [{ scale: logoScale }] },
        ]}
      >
        <Image
          source={require('../../../assets/icon.png')}
          style={styles.logoImage}
          resizeMode="cover"
        />
      </Animated.View>

      {/* Tagline */}
      <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
        Your companion for prayer & remembrance
      </Animated.Text>
    </Animated.View>
  );
}