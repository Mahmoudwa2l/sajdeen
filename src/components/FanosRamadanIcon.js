import React from 'react';
import Svg, { Path, Circle, Line } from 'react-native-svg';

/**
 * FanosRamadanIcon — Traditional Egyptian / Islamic Ramadan Lantern (فانوس رمضان)
 * Designed with authentic hanging ring, domed canopy, glass pane struts, glowing flame,
 * and flared ornamental pedestal base.
 */
const FanosRamadanIcon = ({ size = 20, color = '#8B5CF6', style }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={style}>
      {/* Top Hanging Ring */}
      <Circle
        cx="12"
        cy="2.4"
        r="1.5"
        stroke={color}
        strokeWidth="1.2"
        fill="none"
      />

      {/* Pointed Canopy Dome */}
      <Path
        d="M 12 4.2 L 7.6 8 L 16.4 8 Z"
        fill={color}
      />

      {/* Upper Collar / Gallery */}
      <Path
        d="M 7.2 8 L 5.8 10.5 L 18.2 10.5 L 16.8 8 Z"
        fill="none"
        stroke={color}
        strokeWidth="1.1"
      />

      {/* Main Glass Lantern Body */}
      <Path
        d="M 5.8 10.5 L 7.4 16.5 L 16.6 16.5 L 18.2 10.5 Z"
        fill="none"
        stroke={color}
        strokeWidth="1.2"
      />

      {/* Glass Pane Struts */}
      <Line
        x1="9.8"
        y1="10.5"
        x2="10.4"
        y2="16.5"
        stroke={color}
        strokeWidth="0.9"
      />
      <Line
        x1="14.2"
        y1="10.5"
        x2="13.6"
        y2="16.5"
        stroke={color}
        strokeWidth="0.9"
      />

      {/* Radiant Candle Flame in Center */}
      <Path
        d="M 12 11.6 C 12.8 12.7 12.8 14.1 12 14.8 C 11.2 14.1 11.2 12.7 12 11.6 Z"
        fill={color}
      />

      {/* Flared Pedestal Base */}
      <Path
        d="M 7.4 16.5 L 5.2 21 L 18.8 21 L 16.6 16.5 Z"
        fill="none"
        stroke={color}
        strokeWidth="1.2"
      />
      <Line
        x1="4.2"
        y1="21.2"
        x2="19.8"
        y2="21.2"
        stroke={color}
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Base Scallop Feet */}
      <Line
        x1="5.6"
        y1="21.2"
        x2="5.6"
        y2="22.6"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <Line
        x1="12"
        y1="21.2"
        x2="12"
        y2="22.6"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <Line
        x1="18.4"
        y1="21.2"
        x2="18.4"
        y2="22.6"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </Svg>
  );
};

export default FanosRamadanIcon;
