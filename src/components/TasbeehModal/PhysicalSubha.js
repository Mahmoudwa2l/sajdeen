import React, { useRef, useState, useEffect, useMemo } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  PanResponder,
} from 'react-native';
import Svg, { Path, Circle, Ellipse, G, Defs, RadialGradient, Stop } from 'react-native-svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const STRAND_HEIGHT = 240;
const BEAD_RADIUS = 25;
const BEAD_SPACING = 54; // Spacing between adjacent bead centers
const GAP_WIDTH = 90;    // Width of the central gap where beads slide

export const BEAD_THEMES = [
  {
    id: 'emerald',
    name: 'Emerald Jade',
    icon: '🟢',
    stops: [
      { offset: '0%', color: '#FFFFFF', opacity: 0.96 },
      { offset: '16%', color: '#A7F3D0', opacity: 0.92 },
      { offset: '48%', color: '#05D6A4', opacity: 1 },
      { offset: '78%', color: '#047857', opacity: 1 },
      { offset: '100%', color: '#064E3B', opacity: 1 },
    ],
    shadow: 'rgba(6, 78, 59, 0.32)',
    threadColor: 'rgba(210, 222, 218, 0.8)',
  },
  {
    id: 'gold',
    name: 'Golden Amber',
    icon: '🟡',
    stops: [
      { offset: '0%', color: '#FFFBEB', opacity: 0.96 },
      { offset: '16%', color: '#FDE68A', opacity: 0.92 },
      { offset: '48%', color: '#F59E0B', opacity: 1 },
      { offset: '78%', color: '#D97706', opacity: 1 },
      { offset: '100%', color: '#78350F', opacity: 1 },
    ],
    shadow: 'rgba(120, 53, 15, 0.32)',
    threadColor: 'rgba(235, 222, 195, 0.8)',
  },
  {
    id: 'crystal',
    name: 'Sapphire Crystal',
    icon: '🔮',
    stops: [
      { offset: '0%', color: '#FFFFFF', opacity: 0.96 },
      { offset: '16%', color: '#BAE6FD', opacity: 0.92 },
      { offset: '48%', color: '#38BDF8', opacity: 1 },
      { offset: '78%', color: '#0284C7', opacity: 1 },
      { offset: '100%', color: '#0C4A6E', opacity: 1 },
    ],
    shadow: 'rgba(12, 74, 110, 0.32)',
    threadColor: 'rgba(215, 228, 242, 0.8)',
  },
  {
    id: 'pearl',
    name: 'Lustrous Pearl',
    icon: '⚪',
    stops: [
      { offset: '0%', color: '#FFFFFF', opacity: 0.98 },
      { offset: '20%', color: '#F8FAFC', opacity: 0.95 },
      { offset: '50%', color: '#E2E8F0', opacity: 1 },
      { offset: '80%', color: '#CBD5E1', opacity: 1 },
      { offset: '100%', color: '#64748B', opacity: 1 },
    ],
    shadow: 'rgba(100, 116, 139, 0.28)',
    threadColor: 'rgba(225, 228, 232, 0.8)',
  },
  {
    id: 'wood',
    name: 'Sandalwood',
    icon: '🟤',
    stops: [
      { offset: '0%', color: '#FEF3C7', opacity: 0.92 },
      { offset: '16%', color: '#D97706', opacity: 0.88 },
      { offset: '50%', color: '#92400E', opacity: 1 },
      { offset: '80%', color: '#78350F', opacity: 1 },
      { offset: '100%', color: '#451A03', opacity: 1 },
    ],
    shadow: 'rgba(69, 26, 3, 0.36)',
    threadColor: 'rgba(210, 190, 165, 0.8)',
  },
  {
    id: 'turquoise',
    name: 'Turquoise',
    icon: '🔵',
    stops: [
      { offset: '0%', color: '#E0F2FE', opacity: 0.96 },
      { offset: '16%', color: '#67E8F9', opacity: 0.92 },
      { offset: '48%', color: '#06B6D4', opacity: 1 },
      { offset: '78%', color: '#0E7490', opacity: 1 },
      { offset: '100%', color: '#164E63', opacity: 1 },
    ],
    shadow: 'rgba(22, 78, 99, 0.32)',
    threadColor: 'rgba(195, 228, 232, 0.8)',
  },
];

// Precompute Arc-Length parameterized Bézier curve points for 100% uniform bead spacing
const buildCurveLookup = (width) => {
  const p0 = { x: -35, y: 200 };
  const p1 = { x: width * 0.35, y: 155 };
  const p2 = { x: width * 0.70, y: 125 };
  const p3 = { x: width + 35, y: 108 };

  const evalB = (t) => {
    const u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
    };
  };

  const samples = [];
  let totalLen = 0;
  const N = 120;
  let prev = evalB(0);
  samples.push({ s: 0, pt: prev });

  for (let i = 1; i <= N; i++) {
    const t = i / N;
    const pt = evalB(t);
    totalLen += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    samples.push({ s: totalLen, pt });
    prev = pt;
  }

  const getPointAtLength = (targetS) => {
    const sClamped = Math.max(0, Math.min(totalLen, targetS));
    let low = 0;
    let high = samples.length - 1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (samples[mid].s < sClamped) low = mid + 1;
      else high = mid - 1;
    }
    const i1 = Math.max(1, Math.min(samples.length - 1, low));
    const i0 = i1 - 1;
    const s0 = samples[i0].s;
    const s1 = samples[i1].s;
    const ratio = (sClamped - s0) / (s1 - s0 || 1);
    return {
      x: samples[i0].pt.x + ratio * (samples[i1].pt.x - samples[i0].pt.x),
      y: samples[i0].pt.y + ratio * (samples[i1].pt.y - samples[i0].pt.y),
    };
  };

  return {
    p0, p1, p2, p3,
    totalLen,
    getPointAtLength,
  };
};

const PhysicalSubha = ({ count, totalCount, onCount, theme = BEAD_THEMES[0], isRTL }) => {
  const activeTheme = theme || BEAD_THEMES[0];
  const curve = useMemo(() => buildCurveLookup(SCREEN_WIDTH), []);

  // Geometry references along the curve
  const s_gap_center = curve.totalLen * 0.52;
  const s_left_edge = s_gap_center - GAP_WIDTH / 2;
  const s_right_edge = s_gap_center + GAP_WIDTH / 2;
  const s_left_front = s_left_edge - BEAD_SPACING / 2;
  const s_right_front = s_right_edge + BEAD_SPACING / 2;
  const travelDist = s_right_front - s_left_front;

  // Continuous animation progress tracker
  const [animProgress, setAnimProgress] = useState(count);
  const currentPos = useRef(count);
  const targetPos = useRef(count);
  const animFrameId = useRef(null);
  const isDragging = useRef(false);
  const dragStartPos = useRef(0);

  // Smooth time-based fluid animation loop
  const animateToTarget = (target) => {
    if (animFrameId.current) {
      cancelAnimationFrame(animFrameId.current);
    }

    const startVal = currentPos.current;
    const endVal = target;
    const dist = endVal - startVal;

    if (Math.abs(dist) < 0.001) {
      currentPos.current = endVal;
      setAnimProgress(endVal);
      return;
    }

    const startTime = Date.now();
    // Dynamic duration: fast tapping naturally glides faster without backlog
    const duration = Math.max(130, Math.min(240, 220 / Math.max(1, Math.abs(dist))));

    const step = () => {
      const elapsed = Date.now() - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth cubic ease-out
      const ease = 1 - Math.pow(1 - t, 3);
      const val = startVal + dist * ease;
      currentPos.current = val;
      setAnimProgress(val);

      if (t < 1) {
        animFrameId.current = requestAnimationFrame(step);
      } else {
        currentPos.current = endVal;
        setAnimProgress(endVal);
        animFrameId.current = null;
      }
    };

    animFrameId.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    if (!isDragging.current) {
      // If reset to 0 from a high count, reset immediately without reverse animation
      if (count === 0 && Math.abs(currentPos.current) > 1) {
        if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
        currentPos.current = 0;
        targetPos.current = 0;
        setAnimProgress(0);
        return;
      }
      targetPos.current = count;
      animateToTarget(count);
    }
  }, [count]);

  useEffect(() => {
    return () => {
      if (animFrameId.current) {
        cancelAnimationFrame(animFrameId.current);
      }
    };
  }, []);

  // PanResponder to allow natural dragging of beads along the string
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8,
      onPanResponderGrant: () => {
        isDragging.current = true;
        if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
        dragStartPos.current = currentPos.current;
      },
      onPanResponderMove: (_, g) => {
        // Dragging left moves bead across the gap
        const dragFraction = -g.dx / (travelDist * 0.75);
        const liveVal = Math.max(dragStartPos.current, dragStartPos.current + dragFraction);
        currentPos.current = liveVal;
        setAnimProgress(liveVal);
      },
      onPanResponderRelease: (_, g) => {
        isDragging.current = false;
        const dragFraction = -g.dx / (travelDist * 0.75);
        if (dragFraction > 0.42 || -g.vx > 0.45) {
          // Count confirmed!
          onCount();
        } else {
          // Spring back
          animateToTarget(dragStartPos.current);
        }
      },
    })
  ).current;

  // Derive fractional cycle and progress
  const cycle = Math.floor(animProgress);
  const p = animProgress - cycle;

  // Render a 3D Sphere Bead at curve position s
  const renderBeadAtS = (key, sPos) => {
    const { x, y } = curve.getPointAtLength(sPos);

    return (
      <G key={key}>
        {/* Soft Drop Shadow Underneath */}
        <Ellipse
          cx={x}
          cy={y + BEAD_RADIUS * 0.44}
          rx={BEAD_RADIUS * 0.96}
          ry={BEAD_RADIUS * 0.36}
          fill={activeTheme.shadow}
        />

        {/* 3D Spherical Bead Body */}
        <Circle
          cx={x}
          cy={y}
          r={BEAD_RADIUS}
          fill="url(#physicalBeadGrad)"
        />

        {/* Specular Curved Gloss Highlight (Studio Light Reflection) */}
        <Ellipse
          cx={x - BEAD_RADIUS * 0.32}
          cy={y - BEAD_RADIUS * 0.32}
          rx={BEAD_RADIUS * 0.30}
          ry={BEAD_RADIUS * 0.17}
          fill="rgba(255, 255, 255, 0.88)"
          transform={`rotate(-26, ${x - BEAD_RADIUS * 0.32}, ${y - BEAD_RADIUS * 0.32})`}
        />

        {/* Ambient Rim Highlight */}
        <Circle
          cx={x}
          cy={y}
          r={BEAD_RADIUS}
          fill="none"
          stroke="rgba(255, 255, 255, 0.32)"
          strokeWidth={0.9}
        />
      </G>
    );
  };

  // Mathematically continuous bead positions:
  // 1. Moving bead (transitions from ready position on right to landed position on left)
  const movingBeadS = s_right_front - p * travelDist;

  // 2. Left beads (shift leftward by p * BEAD_SPACING to make room)
  const leftIndices = [0, 1, 2, 3];

  // 3. Right beads (shift leftward by p * BEAD_SPACING to become next ready bead)
  const rightIndices = [1, 2, 3];

  return (
    <View
      style={styles.container}
      {...panResponder.panHandlers}
    >
      <TouchableOpacity
        testID="tasbeeh-press-area"
        activeOpacity={1}
        onPress={onCount}
        style={styles.touchArea}
      >
        <Svg width={SCREEN_WIDTH} height={STRAND_HEIGHT} style={StyleSheet.absoluteFill}>
          <Defs>
            {/* Multi-Stop Realistic Radial Gradient */}
            <RadialGradient
              id="physicalBeadGrad"
              cx="32%"
              cy="26%"
              r="68%"
              fx="30%"
              fy="24%"
            >
              {activeTheme.stops.map((s, idx) => (
                <Stop
                  key={idx}
                  offset={s.offset}
                  stopColor={s.color}
                  stopOpacity={s.opacity}
                />
              ))}
            </RadialGradient>
          </Defs>

          {/* Smooth Curved Misbaha Thread Line */}
          <Path
            d={`M ${curve.p0.x} ${curve.p0.y} C ${curve.p1.x} ${curve.p1.y}, ${curve.p2.x} ${curve.p2.y}, ${curve.p3.x} ${curve.p3.y}`}
            stroke={activeTheme.threadColor}
            strokeWidth={2.5}
            strokeLinecap="round"
            fill="none"
          />

          {/* Left Counted Beads */}
          {leftIndices.map((i) => {
            const s = s_left_front - (i + p) * BEAD_SPACING;
            return renderBeadAtS(`left_${i}`, s);
          })}

          {/* Moving Bead (glides across the gap seamlessly) */}
          {renderBeadAtS('moving', movingBeadS)}

          {/* Right Waiting Beads */}
          {rightIndices.map((i) => {
            const s = s_right_front + (i - p) * BEAD_SPACING;
            return renderBeadAtS(`right_${i}`, s);
          })}
        </Svg>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: SCREEN_WIDTH,
    height: STRAND_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  touchArea: {
    width: '100%',
    height: '100%',
  },
});

export default PhysicalSubha;
