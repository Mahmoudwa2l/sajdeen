import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, Easing, Dimensions } from 'react-native';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { styles } from './CustomSplashScreen.styles';

const { width, height } = Dimensions.get('window');

// Generate 40 random stars for the background
const STAR_COUNT = 40;
const stars = Array.from({ length: STAR_COUNT }).map((_, i) => ({
  id: i,
  x: Math.random() * width,
  y: Math.random() * (height * 0.75), // Stars mostly in top 75%
  size: Math.random() * 3 + 1.5,
  delay: Math.random() * 2000,
  duration: Math.random() * 1000 + 1500,
}));

// Individual Twinkling Star Component
const Star = React.memo(({ x, y, size, delay, duration }) => {
  const opacity = useRef(new Animated.Value(0.1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: duration / 2,
          delay: delay,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.1,
          duration: duration / 2,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [opacity, delay, duration]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#FFFFFF',
        opacity: opacity,
        shadowColor: '#FFF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 3,
      }}
    />
  );
});

export default function CustomSplashScreen({ isReady, onFinish }) {
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.7)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;

  // Track if we should unmount completely
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    // Initial logo entrance animation
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 12,
        friction: 4,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 1000,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    let timer;
    if (isReady) {
      // Small delay so the splash screen is visible even if loading is instant
      timer = setTimeout(() => {
        Animated.timing(containerOpacity, {
          toValue: 0,
          duration: 500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }).start(() => {
          setHidden(true);
          if (onFinish) onFinish();
        });
      }, 500); // Reduce splash delay
    }
    return () => clearTimeout(timer);
  }, [isReady, containerOpacity, onFinish]);

  if (hidden) return null;

  return (
    <Animated.View style={[styles.container, { opacity: containerOpacity }]}>
      {/* 1. Twinkling Stars Background */}
      {stars.map((star) => (
        <Star key={star.id} {...star} />
      ))}

      {/* 2. Central Logo and Text */}
      <Animated.View style={[styles.content, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
        <Text style={styles.title}>Sajdeen</Text>
      </Animated.View>

      {/* 3. Mosque Skyline Silhouette at the bottom */}
      <View style={styles.skylineWrapper}>
        <Svg width="100%" height={200} viewBox="0 0 400 200" preserveAspectRatio="none">
          {/* Base Floor */}
          <Rect x="0" y="160" width="400" height="40" fill="#149470" />
          
          {/* Far Left Minaret */}
          <Rect x="25" y="70" width="10" height="90" fill="#149470" />
          <Path d="M 25 70 L 30 40 L 35 70 Z" fill="#149470" />
          <Circle cx="30" cy="35" r="2.5" fill="#149470" />

          {/* Far Right Minaret */}
          <Rect x="365" y="70" width="10" height="90" fill="#149470" />
          <Path d="M 365 70 L 370 40 L 375 70 Z" fill="#149470" />
          <Circle cx="370" cy="35" r="2.5" fill="#149470" />

          {/* Inner Left Minaret */}
          <Rect x="100" y="80" width="12" height="80" fill="#149470" />
          <Path d="M 100 80 L 106 50 L 112 80 Z" fill="#149470" />
          <Circle cx="106" cy="45" r="3" fill="#149470" />

          {/* Inner Right Minaret */}
          <Rect x="288" y="80" width="12" height="80" fill="#149470" />
          <Path d="M 288 80 L 294 50 L 300 80 Z" fill="#149470" />
          <Circle cx="294" cy="45" r="3" fill="#149470" />
          
          {/* Outer Small Domes */}
          <Path d="M 50 160 C 50 120, 95 120, 95 160 Z" fill="#149470" />
          <Path d="M 305 160 C 305 120, 350 120, 350 160 Z" fill="#149470" />

          {/* Inner Medium Domes */}
          <Path d="M 80 160 C 80 100, 145 100, 145 160 Z" fill="#149470" />
          <Path d="M 255 160 C 255 100, 320 100, 320 160 Z" fill="#149470" />

          {/* Central Large Dome */}
          <Path d="M 130 160 C 130 60, 270 60, 270 160 Z" fill="#149470" />
          
          {/* Central Spire */}
          <Rect x="198" y="50" width="4" height="25" fill="#149470" />
          {/* Crescent Moon */}
          <Path d="M 200 35 A 8 8 0 1 1 193 42 A 9 9 0 1 0 200 35 Z" fill="#149470" />
        </Svg>
      </View>
    </Animated.View>
  );
}
