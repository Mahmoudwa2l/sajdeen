import React, { useEffect, useRef, useState } from 'react';
import { View, Dimensions, Animated } from 'react-native';
import Svg, { Path, Circle, G, Line } from 'react-native-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

/* ── Prayer meta: label + background icon ── */
const PRAYER_META = [
  { key: 'fajr',    label: 'Fajr',    icon: 'weather-night',         iconColor: 'rgba(255,255,255,0.08)' },
  { key: 'dhuhr',   label: 'Dhuhr',   icon: 'white-balance-sunny',   iconColor: 'rgba(255,255,255,0.08)' },
  { key: 'asr',     label: 'Asr',     icon: 'weather-partly-cloudy', iconColor: 'rgba(255,255,255,0.08)' },
  { key: 'maghrib', label: 'Maghrib', icon: 'weather-sunset',        iconColor: 'rgba(255,255,255,0.08)' },
  { key: 'isha',    label: 'Isha',    icon: 'moon-waning-crescent',  iconColor: 'rgba(255,255,255,0.08)' },
];

/* Parse "HH:MM" → minutes since midnight */
const toMins = (hhmm) => {
  if (!hhmm || !hhmm.includes(':')) return -1;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/* Current time in minutes since midnight */
const nowMins = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
};

/* Quadratic bezier point */
const qBez = (t, p0, p1, p2) => ({
  x: (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * p1.x + t ** 2 * p2.x,
  y: (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * p1.y + t ** 2 * p2.y,
});

/* Given a target point on the bezier, build the SVG path string from p0 up to that t */
const buildPartialArc = (targetT, p0, p1, p2, steps = 40) => {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * targetT;
    const pt = qBez(t, p0, p1, p2);
    pts.push(`${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`);
  }
  return pts.join(' ');
};



/* ══════════ Main Component ══════════ */
export const SunPath = ({ colors, isRTL, currentIdx, times, isToday = true }) => {
  const pathHeight = 180;
  const svgH = pathHeight + 20;

  /* Arc control points */
  const p0 = { x: 12, y: pathHeight - 6 };
  const p1 = { x: width / 2, y: -60 };
  const p2 = { x: width - 12, y: pathHeight - 6 };

  const prayerKeys = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

  /* Dynamically calculate t-values for the 6 prayer dots based on time */
  const T_DOTS = React.useMemo(() => {
    const pMins = prayerKeys.map((k) => toMins(times?.[k]));
    if (pMins.includes(-1) || pMins.length === 0) {
      return [0.08, 0.20, 0.45, 0.65, 0.82, 0.92];
    }
    const first = pMins[0]; // Fajr
    const last = pMins[pMins.length - 1]; // Isha
    const total = last - first;
    
    if (total <= 0) return [0.08, 0.20, 0.45, 0.65, 0.82, 0.92];
    
    return pMins.map(m => {
      const progress = (m - first) / total;
      return 0.08 + progress * (0.92 - 0.08);
    });
  }, [times]);

  const dots = T_DOTS.map((t, i) => ({ ...qBez(t, p0, p1, p2), t }));

  /* ── Compute exact sun t-value based on real clock time ── */
  const computeSunT = () => {
    const pMins = prayerKeys.map((k) => toMins(times?.[k]));
    const now = nowMins();

    // Before first prayer
    if (now < pMins[0]) return T_DOTS[0] * 0.5; // before Fajr

    // After last prayer
    if (now >= pMins[pMins.length - 1]) {
      const segProgress = Math.min(1, (now - pMins[pMins.length - 1]) / 60);
      const lastT = T_DOTS[T_DOTS.length - 1];
      return lastT + segProgress * (1 - lastT);
    }

    // Between prayers: interpolate
    for (let i = 0; i < pMins.length - 1; i++) {
      if (now >= pMins[i] && now < pMins[i + 1]) {
        const segDuration = pMins[i + 1] - pMins[i];
        const elapsed = now - pMins[i];
        const progress = segDuration > 0 ? elapsed / segDuration : 0;
        return T_DOTS[i] + progress * (T_DOTS[i + 1] - T_DOTS[i]);
      }
    }
    return T_DOTS[currentIdx >= 0 && currentIdx < T_DOTS.length ? currentIdx : 2] || 0.5;
  };

  const [sunT, setSunT] = useState(computeSunT);
  const sunPos = qBez(sunT, p0, p1, p2);

  /* Update sun position every second for smooth real-time movement */
  useEffect(() => {
    setSunT(computeSunT());
    const id = setInterval(() => setSunT(computeSunT()), 1000);
    return () => clearInterval(id);
  }, [times, currentIdx]);



  /* ── Per-segment progress between dots ── */
  const segmentProgresses = T_DOTS.slice(0, -1).map((tStart, i) => {
    const tEnd = T_DOTS[i + 1];
    if (sunT <= tStart) return 0;          // sun hasn't reached this segment
    if (sunT >= tEnd) return 1;            // sun has passed this segment
    return (sunT - tStart) / (tEnd - tStart);
  });

  return (
    <View style={{ width, height: svgH + 10, overflow: 'hidden', backgroundColor: 'transparent' }}>

      <Svg width={width} height={svgH + 10} style={isRTL ? { transform: [{ scaleX: -1 }] } : undefined}>

        {/* ── Full arc — dashed grey baseline ── */}
        <Path
          d={`M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}`}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="2"
          fill="none"
          strokeDasharray="5 9"
        />

        {/* ── Solid golden arc up to sun position — today only ── */}
        {isToday && (
          <Path
            d={buildPartialArc(sunT, p0, p1, p2)}
            stroke="rgba(255,215,60,0.75)"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        )}

        {/* ── Per-segment progress ticks — today only ── */}
        {isToday && segmentProgresses.map((prog, i) => {
          if (prog <= 0 || prog >= 1) return null;
          // Draw a small perpendicular tick at the current progress position
          const segT = T_DOTS[i] + prog * (T_DOTS[i + 1] - T_DOTS[i]);
          const pt = qBez(segT, p0, p1, p2);
          return (
            <G key={`tick-${i}`}>
              {/* Glowing progress dot between two prayers */}
              <Circle cx={pt.x} cy={pt.y} r={7} fill="rgba(255,215,60,0.15)" />
              <Circle cx={pt.x} cy={pt.y} r={4} fill="rgba(255,215,60,0.4)" />
              <Circle cx={pt.x} cy={pt.y} r={2} fill="rgba(255,255,255,0.9)" />
            </G>
          );
        })}





        {/* ── Prayer dots ── */}
        {dots.map((pt, i) => {
          const isActive  = isToday && i === currentIdx;
          const isSunHere = isToday && sunT >= T_DOTS[i];

          return (
            <G key={i}>
              {isActive ? (
                /* Active dot — pulsing ring + solid fill */
                <>
                  <Circle cx={pt.x} cy={pt.y} r={13} fill="rgba(255,215,60,0.15)" />
                  <Circle cx={pt.x} cy={pt.y} r={8}  fill="rgba(255,215,60,0.3)"  />
                  <Circle cx={pt.x} cy={pt.y} r={5}  fill="#FFDA44" />
                  <Circle cx={pt.x} cy={pt.y} r={2.5} fill="#FFF" />
                </>
              ) : isSunHere ? (
                /* Past dot — small filled golden */
                <Circle cx={pt.x} cy={pt.y} r={4} fill="rgba(255,215,60,0.8)" />
              ) : (
                /* Future / other-day dot — hollow white */
                <>
                  <Circle cx={pt.x} cy={pt.y} r={5} fill="rgba(255,255,255,0.12)" />
                  <Circle cx={pt.x} cy={pt.y} r={3} fill="rgba(255,255,255,0.45)" />
                </>
              )}
            </G>
          );
        })}

        {/* ── Sun — today only ── */}
        {isToday && (() => {
          const cx = sunPos.x;
          const cy = sunPos.y;
          const R = 8;
          const rays = [];
          for (let i = 0; i < 8; i++) {
            const rad = (i * 45 * Math.PI) / 180;
            rays.push(
              <Line
                key={`r${i}`}
                x1={cx + Math.cos(rad) * (R + 3)}
                y1={cy + Math.sin(rad) * (R + 3)}
                x2={cx + Math.cos(rad) * (R + 8)}
                y2={cy + Math.sin(rad) * (R + 8)}
                stroke="rgba(255,220,60,0.6)"
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            );
          }
          return (
            <G>
              <Circle cx={cx} cy={cy} r={20} fill="rgba(255,215,0,0.08)" />
              {rays}
              <Circle cx={cx} cy={cy} r={R} fill="#FFCC33" />
              <Circle cx={cx} cy={cy} r={5} fill="#FFE080" />
            </G>
          );
        })()}


      </Svg>
    </View>
  );
};
