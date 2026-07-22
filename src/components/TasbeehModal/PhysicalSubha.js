import React, { useRef, useEffect } from 'react';
import { View, Animated, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Circle, G, Defs, RadialGradient, Stop } from 'react-native-svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HEIGHT = 210;
const APEX_Y = 115; // Lowest point of string curve
const START_Y = 15;

/* ── Quadratic Bezier Catenary Curve Math ── */
const getCurvePoint = (t, W = SCREEN_WIDTH) => {
  const p0 = { x: -30, y: START_Y };
  const p1 = { x: W / 2, y: APEX_Y };
  const p2 = { x: W + 30, y: START_Y };

  const oneMinusT = 1 - t;
  const x = oneMinusT * oneMinusT * p0.x + 2 * oneMinusT * t * p1.x + t * t * p2.x;
  const y = oneMinusT * oneMinusT * p0.y + 2 * oneMinusT * t * p1.y + t * t * p2.y;
  return { x, y };
};

const PhysicalSubha = ({ count, totalCount, onCount, color = '#10B981', isRTL }) => {
  const slideAnim = useRef(new Animated.Value(0)).current;
  const tasselSway = useRef(new Animated.Value(0)).current;
  const dipAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      // Smooth bead slide along curve
      Animated.spring(slideAnim, {
        toValue: totalCount,
        tension: 140,
        friction: 10,
        useNativeDriver: true,
      }),
      // Pendulum tassel sway
      Animated.sequence([
        Animated.timing(tasselSway, { toValue: isRTL ? -16 : 16, duration: 80, useNativeDriver: true }),
        Animated.spring(tasselSway, { toValue: 0, friction: 3, tension: 100, useNativeDriver: true }),
      ]),
      // Gravity dip when bead passes center
      Animated.sequence([
        Animated.timing(dipAnim, { toValue: 5, duration: 60, useNativeDriver: true }),
        Animated.spring(dipAnim, { toValue: 0, friction: 4, tension: 150, useNativeDriver: true }),
      ]),
    ]).start();
  }, [totalCount]);

  const tasselRotation = tasselSway.interpolate({
    inputRange: [-45, 45],
    outputRange: ['-45deg', '45deg'],
  });

  // Catenary curve path string
  const curvePath = `M -30 ${START_Y} Q ${SCREEN_WIDTH / 2} ${APEX_Y} ${SCREEN_WIDTH + 30} ${START_Y}`;
  const VISIBLE_BEADS = 26;

  return (
    <TouchableOpacity
      activeOpacity={0.92}
      onPress={onCount}
      style={styles.container}
    >
      <View style={{ width: SCREEN_WIDTH, height: HEIGHT, alignItems: 'center' }}>

        {/* ── BACKGROUND CATENARY THREAD STRING & BEADS ── */}
        <Svg width={SCREEN_WIDTH} height={HEIGHT} style={StyleSheet.absoluteFill}>
          <Defs>
            {/* Glossy 3D Bead Gradient */}
            <RadialGradient id="beadGloss" cx="30%" cy="30%" r="70%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <Stop offset="35%" stopColor={color} stopOpacity="0.95" />
              <Stop offset="100%" stopColor="#082A24" stopOpacity="1" />
            </RadialGradient>

            {/* Glowing Active Bead Gradient */}
            <RadialGradient id="beadActiveGloss" cx="30%" cy="30%" r="70%">
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <Stop offset="45%" stopColor="#A7F3D0" stopOpacity="1" />
              <Stop offset="100%" stopColor={color} stopOpacity="1" />
            </RadialGradient>
          </Defs>

          {/* Hanging Thread Path from Left to Right */}
          <Path
            d={curvePath}
            stroke="rgba(255, 255, 255, 0.5)"
            strokeWidth="3"
            fill="none"
          />

          {/* Physical Thread Knot Connecting to Imam Bead */}
          <Circle cx={SCREEN_WIDTH / 2} cy={APEX_Y} r={3} fill="#FFD700" />

          {/* Render Beads Array along the Bezier Catenary */}
          {Array.from({ length: VISIBLE_BEADS }).map((_, i) => {
            const t = 0.05 + (i / (VISIBLE_BEADS - 1)) * 0.9;
            const pt = getCurvePoint(t, SCREEN_WIDTH);

            // Skip middle center point so beads don't overlap the Imam bead junction
            if (Math.abs(pt.x - SCREEN_WIDTH / 2) < 14) return null;

            const numericCount = typeof count === 'number' ? count : (parseInt(count, 10) || 0);
            const activeBeads = numericCount % 33;
            const isCounted = numericCount > 0 && (activeBeads === 0 ? true : i < activeBeads);
            const isDivider = i % 11 === 0; // Fasil dividers
            const r = isDivider ? 13 : 11;

            return (
              <G key={i}>
                {/* Bead Outer Circle */}
                <Circle
                  cx={pt.x}
                  cy={pt.y}
                  r={r}
                  fill={isCounted ? "url(#beadActiveGloss)" : "url(#beadGloss)"}
                  stroke={isDivider ? "#FFD700" : "rgba(255, 255, 255, 0.7)"}
                  strokeWidth={isDivider ? 2 : 1}
                />
                {/* Specular Light Reflection Spot */}
                <Circle
                  cx={pt.x - r * 0.35}
                  cy={pt.y - r * 0.35}
                  r={r * 0.35}
                  fill="#FFFFFF"
                  opacity={0.8}
                />
              </G>
            );
          })}
        </Svg>

        {/* ── PHYSICALLY ANCHORED IMAM BEAD & SWAYING SILK TASSEL ── */}
        <Animated.View style={[
          styles.imamWrap,
          {
            top: APEX_Y - 2, // Anchored directly to the thread curve knot
            transform: [{ translateY: dipAnim }],
          },
        ]}>
          <Svg width={46} height={60} viewBox="0 0 46 60">
            {/* Thread Attachment Ring at Top of Imam Bead */}
            <Circle cx={23} cy={3} r={3.5} stroke="#FFD700" strokeWidth="1.5" fill="none" />
            
            {/* Minaret Imam Bead (الشاهد) */}
            <G transform="translate(23, 5)">
              <Path
                d="M -8,0 C -12,8 -6,16 -3,22 C -1,27 -6,32 -6,40 C -6,47 6,47 6,40 C 6,32 1,27 3,22 C 6,16 12,8 8,0 Z"
                fill={color}
                stroke="#FFD700"
                strokeWidth="1.8"
              />
              <Circle cx={0} cy={6} r={3} fill="#FFD700" />
            </G>
          </Svg>

          {/* Swaying Silk Tassel (الشرابة) */}
          <Animated.View style={{
            transform: [{ rotate: tasselRotation }],
            alignItems: 'center',
            marginTop: -16,
          }}>
            <Svg width={80} height={80} viewBox="0 0 80 80">
              <G transform="translate(40, 0)">
                {/* Gold Tassel Binding Ring */}
                <Circle cx={0} cy={5} r={6} fill="#FFD700" />
                <Path d="M -7,5 L 7,5 L 10,14 L -10,14 Z" fill="#D4AF37" />

                {/* Flowing Silk Strands */}
                {[-14, -9, -4, 0, 4, 9, 14].map((x, idx) => (
                  <Path
                    key={idx}
                    d={`M ${x * 0.5},14 Q ${x * 1.4},42 ${x * 2.1},70`}
                    stroke={idx % 2 === 0 ? "#FFD700" : "#F59E0B"}
                    strokeWidth="2.2"
                    fill="none"
                  />
                ))}
              </G>
            </Svg>
          </Animated.View>
        </Animated.View>

      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  imamWrap: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 10,
  },
});

export default PhysicalSubha;
