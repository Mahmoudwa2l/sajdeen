import React from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import Svg, {
  G, Path, Circle, Text as SvgText, Defs,
  LinearGradient, RadialGradient, Stop, Polygon
} from 'react-native-svg';

export const COMPASS_SKINS = [
  { id: 'iqibla', name: 'iQibla Emerald', bg: '#FAF8F5', primary: '#1A9B8A', secondary: '#D4AF37', text: '#0D2B24' },
  { id: 'silver', name: 'Minimalist Silver', bg: '#FFFFFF', primary: '#718096', secondary: '#1A9B8A', text: '#2D3748' },
  { id: 'dark_arabesque', name: 'Dark Arabesque', bg: '#081F1A', primary: '#D4AF37', secondary: '#1A9B8A', text: '#F2FCF9' },
  { id: 'brass_minaret', name: 'Brass Minaret', bg: '#F5EEDC', primary: '#B8860B', secondary: '#1B9E8E', text: '#3E2723' },
  { id: 'royal_gold', name: 'Royal Gold', bg: '#0D0D0D', primary: '#FFD700', secondary: '#D4AF37', text: '#FFFFFF' },
];

const QiblaCompassDial = ({
  size = 230,
  ringRotation,
  qiblaBearing,
  isAligned,
  skinIndex = 0,
  accent = '#1A9B8A',
  isDark = false,
  t = (s) => s,
}) => {
  const skin = COMPASS_SKINS[skinIndex] || COMPASS_SKINS[0];
  const center = size / 2;
  const radius = size / 2;
  const outerBorderR = radius - 5;
  const innerDialR = radius - 15;
  const ticksR = innerDialR - 3;
  const numbersR = innerDialR - 18;
  const cardinalR = innerDialR - 32;

  const activeColor = isAligned ? '#50C878' : (skin.primary || accent);

  return (
    <View style={[styles.container, { width: size + 16, height: size + 16 }]}>
      {/* Top Sight Pointer Triangle (12 o'clock) */}
      <View style={styles.topPointerWrap} pointerEvents="none">
        <View style={[styles.topPointer, { borderTopColor: activeColor }]} />
      </View>

      {/* ROTATING VECTOR-PERFECT COMPASS DIAL */}
      <Animated.View
        style={[
          styles.dialWrap,
          {
            width: size,
            height: size,
            borderRadius: radius,
            transform: [{ rotate: ringRotation }],
          },
        ]}
      >
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Defs>
            {/* Smooth Emerald Gradient */}
            <LinearGradient id="emeraldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#1B9E8E" />
              <Stop offset="50%" stopColor="#1A9B8A" />
              <Stop offset="100%" stopColor="#0F5046" />
            </LinearGradient>

            {/* Smooth Gold Gradient */}
            <LinearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#FFF2B2" />
              <Stop offset="50%" stopColor="#D4AF37" />
              <Stop offset="100%" stopColor="#AA771C" />
            </LinearGradient>
          </Defs>

          {/* 1. Outer Vector Bezel Circle */}
          <Circle
            cx={center}
            cy={center}
            r={outerBorderR}
            fill="none"
            stroke={skin.id === 'iqibla' ? 'url(#emeraldGrad)' : (skin.primary || accent)}
            strokeWidth="8"
          />

          {/* 2. Concentric Inner Circle Ring */}
          <Circle
            cx={center}
            cy={center}
            r={innerDialR}
            fill={skin.bg}
            stroke={skin.secondary || '#D4AF37'}
            strokeWidth="1.5"
          />

          {/* 3. Concentric Inner Accent Ring */}
          <Circle
            cx={center}
            cy={center}
            r={innerDialR - 10}
            fill="none"
            stroke={skin.secondary || '#D4AF37'}
            strokeWidth="0.8"
            strokeDasharray="4, 4"
            opacity={0.6}
          />

          {/* 4. Precision Degree Ticks (72 ticks for 360°) */}
          {Array.from({ length: 72 }).map((_, i) => {
            const deg = i * 5;
            const rad = (deg * Math.PI) / 180;
            const isMajor = deg % 30 === 0;
            const isMedium = deg % 10 === 0;
            const len = isMajor ? 9 : isMedium ? 6 : 4;
            const strokeW = isMajor ? 1.5 : isMedium ? 1 : 0.6;
            const col = isMajor
              ? (skin.text || '#000')
              : isMedium
                ? (skin.primary || accent)
                : 'rgba(150,150,150,0.4)';

            const x1 = center + Math.sin(rad) * ticksR;
            const y1 = center - Math.cos(rad) * ticksR;
            const x2 = center + Math.sin(rad) * (ticksR - len);
            const y2 = center - Math.cos(rad) * (ticksR - len);

            return (
              <Path
                key={i}
                d={`M ${x1} ${y1} L ${x2} ${y2}`}
                stroke={col}
                strokeWidth={strokeW}
                strokeLinecap="round"
              />
            );
          })}

          {/* 5. Major Degree Numbers (0°, 30°, 60°, ..., 330°) */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const tx = center + Math.sin(rad) * numbersR;
            const ty = center - Math.cos(rad) * numbersR + 3.5;
            return (
              <SvgText
                key={deg}
                x={tx}
                y={ty}
                fontSize="8.5"
                fontWeight="700"
                fill={skin.text || '#333'}
                opacity={0.8}
                textAnchor="middle"
              >
                {`${deg}°`}
              </SvgText>
            );
          })}

          {/* 6. Cardinal Point Letters (N, NE, E, SE, S, SW, W, NW) */}
          {[
            { lbl: 'N', deg: 0, color: '#FF5555' },
            { lbl: 'NE', deg: 45, color: skin.text },
            { lbl: 'E', deg: 90, color: skin.text },
            { lbl: 'SE', deg: 135, color: skin.text },
            { lbl: 'S', deg: 180, color: skin.text },
            { lbl: 'SW', deg: 225, color: skin.text },
            { lbl: 'W', deg: 270, color: skin.text },
            { lbl: 'NW', deg: 315, color: skin.text },
          ].map(({ lbl, deg, color }) => {
            const rad = (deg * Math.PI) / 180;
            const tx = center + Math.sin(rad) * cardinalR;
            const ty = center - Math.cos(rad) * cardinalR + 4;
            return (
              <SvgText
                key={lbl}
                x={tx}
                y={ty}
                fontSize={lbl.length === 1 ? '13' : '9.5'}
                fontWeight="900"
                fill={color || skin.text}
                textAnchor="middle"
              >
                {lbl}
              </SvgText>
            );
          })}

          {/* 7. Kaaba Badge Attached to Rim at Qibla Bearing */}
          {qiblaBearing !== null && (() => {
            const rad = (qiblaBearing * Math.PI) / 180;
            const badgeR = innerDialR - 4;
            const bx = center + Math.sin(rad) * badgeR;
            const by = center - Math.cos(rad) * badgeR;
            return (
              <G transform={`translate(${bx}, ${by})`}>
                <Circle cx="0" cy="0" r="14" fill="#0D2B24" stroke="#FFD700" strokeWidth="1.8" />
                <Circle cx="0" cy="0" r="12" fill="#051411" />
                <SvgText
                  x="0"
                  y="4.5"
                  fontSize="13"
                  textAnchor="middle"
                >
                  🕋
                </SvgText>
              </G>
            );
          })()}

          {/* 8. Sharp Vector Needle Pointer (INSIDE Compass Dial) */}
          <G transform={`translate(${center}, ${center})`}>
            {/* North Tip Needle (Inside Dial) */}
            <Polygon
              points="0,-32 -5,-8 0,-12 5,-8"
              fill={skin.secondary || '#D4AF37'}
            />
            <Polygon
              points="0,-32 0,-12 5,-8"
              fill="#AA771C"
              opacity={0.8}
            />

            {/* South Tail (Inside Dial) */}
            <Polygon
              points="0,32 -4,8 0,12 4,8"
              fill={skin.primary || accent}
              opacity={0.8}
            />

            {/* Center Pivot Hub */}
            <Circle cx="0" cy="0" r="7" fill={skin.secondary || '#D4AF37'} stroke="#FFF" strokeWidth="1" />
            <Circle cx="0" cy="0" r="3" fill="#0D2B24" />
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    alignSelf: 'center',
  },
  topPointerWrap: {
    position: 'absolute',
    top: 0,
    zIndex: 10,
    alignItems: 'center',
  },
  topPointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  dialWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
});

export default QiblaCompassDial;
