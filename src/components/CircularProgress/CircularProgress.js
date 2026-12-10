/**
 * CircularProgress — Reusable circular progress ring using react-native-svg.
 *
 * Props:
 *   progress     {number}   — 0 to 1
 *   size         {number}   — diameter in points (default 48)
 *   strokeWidth  {number}   — ring thickness (default 3)
 *   color        {string}   — fill color
 *   trackColor   {string}   — background ring color
 *   textColor    {string}   — percentage label color
 *   fontSize     {number}   — label font size (default 11)
 *   showText     {boolean}  — whether to show percentage text (default true)
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const CircularProgress = React.memo(({
  progress = 0,
  size = 48,
  strokeWidth = 3,
  color = '#1A9E8F',
  trackColor = 'rgba(0,0,0,0.08)',
  textColor = '#1A9E8F',
  fontSize = 11,
  showText = true,
}) => {
  const clampedProgress = Math.min(1, Math.max(0, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clampedProgress);
  const percentage = Math.round(clampedProgress * 100);

  return (
    <View style={[localStyles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress arc */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      {showText && (
        <Text style={[localStyles.label, { color: textColor, fontSize }]}>
          {percentage}%
        </Text>
      )}
    </View>
  );
});

const localStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    position: 'absolute',
    fontWeight: '700',
  },
});

CircularProgress.displayName = 'CircularProgress';

export default CircularProgress;
