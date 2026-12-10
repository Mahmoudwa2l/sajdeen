import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import Svg, { Path, Circle } from 'react-native-svg';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';

const QiblaMapCard = ({
  latitude = 30.0444,
  longitude = 31.2357,
  cityName = 'Cairo',
  distanceKm = 1301,
  qiblaBearing = 135,
  colors,
  isDark = false,
  isRTL = false,
}) => {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);

  const accent = colors.primary || '#1A9B8A';
  const textCol = colors.text;
  const subCol = colors.textSecondary;

  const tileUrl = isDark
    ? 'https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png';

  /* ── Embedded Leaflet Map HTML ── */
  const mapHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
          html, body, #map {
            width: 100%;
            height: 100%;
            margin: 0;
            padding: 0;
            background: ${isDark ? '#0D1A17' : '#E8F5F2'};
          }
          .leaflet-control-attribution, .leaflet-control-zoom { display: none !important; }
          .custom-user-pin {
            width: 14px; height: 14px; background: ${accent}; border: 2px solid #FFF; border-radius: 50%; shadow: 0 2px 6px rgba(0,0,0,0.3);
          }
          .custom-kaaba-pin {
            width: 28px; height: 28px; background: #0D2B24; border: 2px solid #FFD700; border-radius: 50%;
            display: flex; align-items: center; justify-content: center; color: #FFD700; font-size: 14px; font-weight: bold;
          }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          const userLat = ${latitude};
          const userLon = ${longitude};
          const meccaLat = 21.422495;
          const meccaLon = 39.826158;

          const map = L.map('map', {
            zoomControl: false,
            attributionControl: false,
            dragging: false,
            touchZoom: false,
            doubleClickZoom: false,
            scrollWheelZoom: false
          });

          L.tileLayer('${tileUrl}', { maxZoom: 18 }).addTo(map);

          // Polyline from user to Mecca
          const line = L.polyline([[userLat, userLon], [meccaLat, meccaLon]], {
            color: '${accent}',
            weight: 3.5,
            dashArray: '6, 6'
          }).addTo(map);

          // User Marker
          const userIcon = L.divIcon({ className: 'custom-user-pin', iconSize: [14, 14], iconAnchor: [7, 7] });
          L.marker([userLat, userLon], { icon: userIcon }).addTo(map);

          // Kaaba Marker
          const kaabaIcon = L.divIcon({ className: 'custom-kaaba-pin', html: '🕋', iconSize: [28, 28], iconAnchor: [14, 14] });
          L.marker([meccaLat, meccaLon], { icon: kaabaIcon }).addTo(map);

          map.fitBounds([[userLat, userLon], [meccaLat, meccaLon]], { padding: [24, 24] });
        </script>
      </body>
    </html>
  `;

  return (
    <View style={[styles.mapCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.mapVisualArea, { backgroundColor: isDark ? '#0D1A17' : '#E8F5F2' }]}>
        {/* Real Live Map WebView */}
        {!mapError && (
          <WebView
            originWhitelist={['*']}
            source={{ html: mapHtml }}
            style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
            scrollEnabled={false}
            onLoadEnd={() => setMapLoaded(true)}
            onError={() => setMapError(true)}
          />
        )}

        {/* Fallback Vector Map if WebView is loading or offline */}
        {(!mapLoaded || mapError) && (
          <View style={StyleSheet.absoluteFill}>
            <Svg width="100%" height="100%" viewBox="0 0 320 120" style={StyleSheet.absoluteFill}>
              <Path d="M0,35 Q80,15 160,45 T320,25" stroke={isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)"} strokeWidth="12" fill="none" />
              <Path d="M70,40 Q160,25 250,75" stroke={accent} strokeWidth="3.5" strokeDasharray="6,4" fill="none" />
              <Circle cx="70" cy="40" r="7" fill={accent} />
              <Circle cx="70" cy="40" r="14" fill={accent} opacity={0.25} />
            </Svg>

            <View style={{ position: 'absolute', left: 78, top: 26, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="location" size={14} color={accent} />
              <Text style={{ fontSize: 13, fontWeight: '800', color: textCol }}>{cityName || 'Cairo'}</Text>
            </View>

            <View style={{ position: 'absolute', right: 60, bottom: 24, width: 32, height: 32, borderRadius: 16, backgroundColor: '#0D2B24', alignItems: 'center', justifyContent: 'center' }}>
              <FontAwesome5 name="kaaba" size={15} color="#FFD700" />
            </View>
          </View>
        )}
      </View>

      {/* Metrics Row */}
      <View style={[styles.mapMetricsRow, { borderColor: colors.border }, isRTL && styles.rowRTL]}>
        <View style={styles.mapMetricBlock}>
          <Text style={[styles.mapMetricValue, { color: textCol, textAlign: isRTL ? 'right' : 'left' }]}>
            {distanceKm ? `${distanceKm.toLocaleString()} KM` : '1,301.4 KM'}
          </Text>
          <Text style={[styles.mapMetricSub, { color: subCol, textAlign: isRTL ? 'right' : 'left' }]}>
            {isRTL ? 'المسافة إلى مكة المكرمة' : 'Distance from Mecca'}
          </Text>
        </View>

        <View style={{ width: 1, height: 28, backgroundColor: colors.border, marginHorizontal: 12 }} />

        <View style={styles.mapMetricBlock}>
          <Text style={[styles.mapMetricValue, { color: textCol, textAlign: isRTL ? 'right' : 'left' }]}>
            {qiblaBearing !== null ? `${Math.round(qiblaBearing)}°` : '135°'}
          </Text>
          <Text style={[styles.mapMetricSub, { color: subCol, textAlign: isRTL ? 'right' : 'left' }]}>
            {isRTL ? 'زاوية الجهاز إلى القبلة' : "Device's Angle to Qibla"}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  mapCard: {
    width: '92%',
    alignSelf: 'center',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  mapVisualArea: {
    height: 120,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  mapMetricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  mapMetricBlock: {
    flex: 1,
  },
  mapMetricValue: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
  },
  mapMetricSub: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
    marginTop: 1,
  },
});

export default QiblaMapCard;
