/**
 * prayerUtils.js
 * ─────────────────────────────────────────────────────────────
 * Pure-JS Islamic prayer time calculator.
 * Implements the Muslim World League (MWL) method:
 *   Fajr angle  = 18°
 *   Isha angle  = 17°
 *   Asr factor  = 1 (Shafi'i)
 *
 * Inputs : latitude, longitude, UTC offset in minutes (from JS Date)
 * Returns: { fajr, dhuhr, asr, maghrib, isha }
 *          each is a "HH:MM" string in LOCAL time.
 * ─────────────────────────────────────────────────────────────
 */

const TO_RAD = Math.PI / 180;
const TO_DEG = 180 / Math.PI;

/* Julian Day from Gregorian calendar */
function julianDay(year, month, day) {
  if (month <= 2) { year -= 1; month += 12; }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
}

/* Sun's equation of time and declination (in degrees) */
function sunPosition(jd) {
  const D = jd - 2451545.0;           // days since J2000.0
  const g = (357.529 + 0.98560028 * D) % 360;
  const q = (280.459 + 0.98564736 * D) % 360;
  const L = (q + 1.915 * Math.sin(g * TO_RAD) + 0.02 * Math.sin(2 * g * TO_RAD)) % 360;
  const e = 23.439 - 0.0000004 * D;
  const declination = Math.asin(Math.sin(e * TO_RAD) * Math.sin(L * TO_RAD)) * TO_DEG;
  const RA = Math.atan2(Math.cos(e * TO_RAD) * Math.sin(L * TO_RAD), Math.cos(L * TO_RAD)) * TO_DEG / 15;
  const eqTime = q / 15 - ((RA + 360) % 24);
  return { declination, eqTime };
}

/* Time of zenith crossing (solar noon in UTC hours) */
function computeNoon(lng, eqTime, utcOffsetMin) {
  return 12 - lng / 15 - eqTime + utcOffsetMin / 60;
}

/* Hour angle for a given altitude angle */
function hourAngle(lat, dec, angle) {
  const cos_ha = (Math.sin(angle * TO_RAD) - Math.sin(lat * TO_RAD) * Math.sin(dec * TO_RAD))
    / (Math.cos(lat * TO_RAD) * Math.cos(dec * TO_RAD));
  if (cos_ha < -1 || cos_ha > 1) return null;   // polar day/night
  return Math.acos(cos_ha) * TO_DEG / 15;        // hours
}

/* Asr shadow factor → altitude angle */
function asrAngle(lat, dec, shadowFactor) {
  const x = Math.sin(Math.atan(1 / (shadowFactor + Math.tan(Math.abs(lat - dec) * TO_RAD))));
  return Math.asin(x) * TO_DEG;
}

/* Convert decimal hours → "HH:MM" */
function toHHMM(h) {
  if (h == null) return '??:??';
  const total = Math.round(h * 60);
  const hh = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/**
 * Calculate the 5 prayer times for a given date + location.
 *
 * @param {number} lat           Latitude  (degrees)
 * @param {number} lng           Longitude (degrees)
 * @param {Date}   [date]        Defaults to today
 * @param {number} [utcOffsetMin] Defaults to local timezone offset from JS
 * @returns {{ fajr, dhuhr, asr, maghrib, isha }}  each "HH:MM" local time
 */
export function calcPrayerTimes(lat, lng, date = new Date(), utcOffsetMin = null) {
  // Use negative of getTimezoneOffset because JS returns offset as -(UTC+n)
  const offset = utcOffsetMin !== null ? utcOffsetMin : -date.getTimezoneOffset();

  const year  = date.getFullYear();
  const month = date.getMonth() + 1;
  const day   = date.getDate();

  const jd = julianDay(year, month, day);
  const { declination: dec, eqTime } = sunPosition(jd);
  const noon = computeNoon(lng, eqTime, offset);

  const fajrHA    = hourAngle(lat, dec, -18);   // MWL Fajr   18°
  const maghribHA = hourAngle(lat, dec, -0.833); // Sunset std
  const ishaHA    = hourAngle(lat, dec, -17);    // MWL Isha   17°
  const asrAlt    = asrAngle(lat, dec, 1);       // Shafi'i shadow factor 1
  const asrHA     = hourAngle(lat, dec, asrAlt);

  const sunriseHA = maghribHA;

  return {
    fajr:    toHHMM(fajrHA    != null ? noon - fajrHA    : null),
    sunrise: toHHMM(sunriseHA != null ? noon - sunriseHA : null),
    dhuhr:   toHHMM(noon),
    asr:     toHHMM(asrHA     != null ? noon + asrHA     : null),
    maghrib: toHHMM(maghribHA != null ? noon + maghribHA : null),
    isha:    toHHMM(ishaHA    != null ? noon + ishaHA    : null),
  };
}

/**
 * Build the 5-prayer array used throughout the app, with real times.
 * Falls back to default times if location is unavailable.
 */
export const PRAYER_KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const PRAYER_META = {
  fajr:    { icon: 'weather-night-partly-cloudy', color: '#6366F1', infoKey: 'fajr'    },
  sunrise: { icon: 'weather-sunset-up',   color: '#F59E0B', infoKey: 'sunrise' },
  dhuhr:   { icon: 'weather-sunny',       color: '#EF4444', infoKey: 'dhuhr'   },
  asr:     { icon: 'weather-sunset',       color: '#10B981', infoKey: 'asr'     },
  maghrib: { icon: 'weather-sunset-down', color: '#F97316', infoKey: 'maghrib' },
  isha:    { icon: 'weather-night',       color: '#8B5CF6', infoKey: 'isha'    },
};

/* Icon map for Ionicons (used in compact row) */
export const PRAYER_ION_ICON = {
  fajr:    'moon-outline',
  sunrise: 'partly-sunny-outline',
  dhuhr:   'sunny',
  asr:     'sunny-outline',
  maghrib: 'moon-outline',
  isha:    'moon',
};

/* Fallback times when no location */
export const FALLBACK_TIMES = {
  fajr:    '05:00',
  sunrise: '06:15',
  dhuhr:   '12:30',
  asr:     '15:45',
  maghrib: '18:20',
  isha:    '19:50',
};

/**
 * Given a times object { fajr, dhuhr, ... } (HH:MM strings),
 * return { currentIdx, nextIdx, countdown } based on current local time.
 */
export function getPrayerStatus(times) {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const nowSecTotal = nowMin * 60 + now.getSeconds();

  const mins = PRAYER_KEYS.map((k) => {
    const [h, m] = (times[k] || '00:00').split(':').map(Number);
    return h * 60 + m;
  });

  let currentIdx = -1;
  for (let i = mins.length - 1; i >= 0; i--) {
    if (nowMin >= mins[i]) { currentIdx = i; break; }
  }

  // If before Fajr, the current prayer is still technically Isha
  if (currentIdx === -1) {
    currentIdx = PRAYER_KEYS.indexOf('isha');
  }
  const nextIdx = (currentIdx + 1) % PRAYER_KEYS.length;

  const nextMin = mins[nextIdx];
  let diffSec = nextMin * 60 - nowSecTotal;
  if (diffSec < 0) diffSec += 1440 * 60;   // wrap midnight

  const h = Math.floor(diffSec / 3600);
  const m = Math.floor((diffSec % 3600) / 60);
  const s = diffSec % 60;

  const countdown = h > 0
    ? `${h}h ${String(m).padStart(2, '0')}m`
    : `${m}m`;

  const timerString = `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

  return { currentIdx, nextIdx, countdown, timerString, diffMin: Math.floor(diffSec / 60), h, m, s };
}
