/**
 * ummahApi.js — Service layer for Ummah API
 * High-precision Islamic data service (Prayer Times, Qibla, Hijri Date, Duas, Asma-ul-Husna)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const UMMAH_BASE_URL = 'https://ummahapi.com/api';
const UMMAH_API_KEY = process.env.EXPO_PUBLIC_UMMAH_API_KEY || '';

const defaultHeaders = {
  'x-api-key': UMMAH_API_KEY,
  'Content-Type': 'application/json',
};

/**
 * Fetch high-precision Qibla bearing & distance to Kaaba.
 * @param {number} latitude
 * @param {number} longitude
 * @returns {Promise<{ qiblaDirection: number, distanceKm: number, compassBearing: string }>}
 */
export const fetchQibla = async (latitude, longitude) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);
  try {
    const url = `${UMMAH_BASE_URL}/qibla?latitude=${latitude}&longitude=${longitude}`;
    const res = await fetch(url, { headers: defaultHeaders, signal: controller.signal });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();

    if (json.success && json.data) {
      return {
        qiblaDirection: json.data.qibla_direction,
        distanceKm: json.data.distance_km,
        compassBearing: json.data.compass_bearing,
        kaabaCoordinates: json.data.kaaba_coordinates,
      };
    }
    throw new Error(json.error || 'Failed to fetch Qibla from Ummah API');
  } catch (err) {
    console.warn('[UmmahAPI] fetchQibla error, fallback to offline calculations:', err.message);
    return null;
  }
};

/**
 * Fetch astronomical Prayer Times & current prayer status.
 * @param {number} latitude
 * @param {number} longitude
 * @returns {Promise<object|null>}
 */
export const fetchPrayerTimes = async (latitude, longitude) => {
  try {
    const url = `${UMMAH_BASE_URL}/prayer-times?latitude=${latitude}&longitude=${longitude}`;
    const res = await fetch(url, { headers: defaultHeaders });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();

    if (json.success && json.data) {
      return {
        prayerTimes: json.data.prayer_times,
        currentStatus: json.data.current_status,
        timezone: json.data.timezone,
        date: json.data.date,
      };
    }
    throw new Error(json.error || 'Failed to fetch prayer times from Ummah API');
  } catch (err) {
    console.warn('[UmmahAPI] fetchPrayerTimes error:', err.message);
    return null;
  }
};

/**
 * Fetch Hijri Date information.
 * @returns {Promise<object|null>}
 */
export const fetchHijriDate = async () => {
  try {
    const url = `${UMMAH_BASE_URL}/hijri-date`;
    const res = await fetch(url, { headers: defaultHeaders });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();

    if (json.success && json.data) {
      return {
        hijri: json.data.hijri,
        gregorian: json.data.gregorian,
      };
    }
    throw new Error(json.error || 'Failed to fetch Hijri date');
  } catch (err) {
    console.warn('[UmmahAPI] fetchHijriDate error:', err.message);
    return null;
  }
};

/**
 * Fetch 99 Names of Allah (Asma-ul-Husna).
 * @returns {Promise<Array|null>}
 */
export const fetchAsmaUlHusna = async () => {
  try {
    const url = `${UMMAH_BASE_URL}/asma-ul-husna`;
    const res = await fetch(url, { headers: defaultHeaders });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.success && json.data) return json.data;
    return null;
  } catch (err) {
    console.warn('[UmmahAPI] fetchAsmaUlHusna error:', err.message);
    return null;
  }
};

/**
 * Fetch official list of reciters from Ummah API.
 * @returns {Promise<Array|null>}
 */
export const fetchQuranReciters = async () => {
  try {
    const url = `${UMMAH_BASE_URL}/quran`;
    const res = await fetch(url, { headers: defaultHeaders });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.success && json.data && json.data.reciters) {
      return json.data.reciters;
    }
    return null;
  } catch (err) {
    console.warn('[UmmahAPI] fetchQuranReciters error:', err.message);
    return null;
  }
};

/**
 * Fetch full Surah verses with translations & audio from Ummah API.
 * @param {number} surahId
 * @returns {Promise<object|null>}
 */
export const fetchSurahVerses = async (surahId) => {
  try {
    const url = `${UMMAH_BASE_URL}/quran/surah/${surahId}`;
    const res = await fetch(url, { headers: defaultHeaders });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.success && json.data) return json.data;
    return null;
  } catch (err) {
    console.warn('[UmmahAPI] fetchSurahVerses error:', err.message);
    return null;
  }
};

/**
 * Fetch audio URLs for all reciters for a specific Ayah from Ummah API.
 * @param {number} surahId
 * @param {number} ayahNumber
 * @returns {Promise<Array|null>}
 */
export const fetchAyahAudio = async (surahId, ayahNumber) => {
  try {
    const url = `${UMMAH_BASE_URL}/quran/audio/${surahId}/${ayahNumber}`;
    const res = await fetch(url, { headers: defaultHeaders });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.success && json.data && json.data.reciters) {
      return json.data.reciters;
    }
    return null;
  } catch (err) {
    console.warn('[UmmahAPI] fetchAyahAudio error:', err.message);
    return null;
  }
};

/**
 * Fetch a single verse with Arabic, transliteration, all translations, and all reciters audio.
 * @param {number} surahId
 * @param {number} ayahNumber
 * @param {string} script - uthmani | tajweed | indopak
 * @returns {Promise<object|null>}
 */
export const fetchSingleAyah = async (surahId, ayahNumber, script = 'uthmani') => {
  try {
    const url = `${UMMAH_BASE_URL}/quran/surah/${surahId}/ayah/${ayahNumber}?script=${script}`;
    const res = await fetch(url, { headers: defaultHeaders });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.success && json.data) return json.data;
    return null;
  } catch (err) {
    console.warn('[UmmahAPI] fetchSingleAyah error:', err.message);
    return null;
  }
};

const VERSE_OF_THE_DAY_KEY = '@sajdeen_daily_verse_v1';

const DAILY_VERSE_TARGETS = [
  { surahId: 94, ayah: 6 },   // Ash-Sharh 94:6
  { surahId: 65, ayah: 3 },   // At-Talaq 65:3
  { surahId: 2, ayah: 152 },  // Al-Baqarah 2:152
  { surahId: 93, ayah: 5 },   // Ad-Duha 93:5
  { surahId: 2, ayah: 201 },  // Al-Baqarah 2:201
  { surahId: 3, ayah: 139 },  // Ali Imran 3:139
  { surahId: 39, ayah: 53 },  // Az-Zumar 39:53
  { surahId: 55, ayah: 60 },  // Ar-Rahman 55:60
  { surahId: 2, ayah: 286 },  // Al-Baqarah 2:286
  { surahId: 13, ayah: 28 },  // Ar-Ra'd 13:28
];

const FALLBACK_VERSES = [
  {
    arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    english: 'Indeed, with hardship comes ease.',
    reference: 'Ash-Sharh 94:6',
    surahNumber: 94,
    ayahNumber: 6,
    surahName: 'Ash-Sharh',
  },
  {
    arabic: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    english: 'And whoever relies upon Allah – then He is sufficient for him.',
    reference: 'At-Talaq 65:3',
    surahNumber: 65,
    ayahNumber: 3,
    surahName: 'At-Talaq',
  },
  {
    arabic: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    english: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.',
    reference: 'Al-Baqarah 2:152',
    surahNumber: 2,
    ayahNumber: 152,
    surahName: 'Al-Baqarah',
  },
];

/**
 * Fetch & cache Verse of the Day from Ummah API.
 * Automatically invalidates and renews cache at the start of each new calendar day.
 */
export const fetchVerseOfTheDay = async () => {
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
  const targetIndex = dayOfYear % DAILY_VERSE_TARGETS.length;
  const target = DAILY_VERSE_TARGETS[targetIndex];

  try {
    const cachedRaw = await AsyncStorage.getItem(VERSE_OF_THE_DAY_KEY);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (cached?.dateKey === todayKey && cached?.verse?.arabic) {
        return cached.verse;
      }
    }
  } catch (_) { }

  // Fresh day or invalid cache — fetch fresh verse from Ummah API for today
  try {
    const data = await fetchSingleAyah(target.surahId, target.ayah);
    if (data && data.verse && data.surah) {
      const freshVerse = {
        arabic: (data.verse.arabic || '').trim(),
        english: (data.verse.translations?.sahih_international || data.verse.translations?.french || '').trim(),
        reference: `${data.surah.name_english} ${data.surah.number}:${data.verse.ayah}`,
        surahNameArabic: data.surah.name_arabic,
        surahNumber: data.surah.number,
        ayahNumber: data.verse.ayah,
      };

      // Renew cache for today
      await AsyncStorage.setItem(
        VERSE_OF_THE_DAY_KEY,
        JSON.stringify({ dateKey: todayKey, verse: freshVerse })
      );

      // Sync to iOS App Group Widget
      try {
        const { updateVerseOfTheDayWidget } = require('./PrayerWidgetBridge');
        updateVerseOfTheDayWidget(freshVerse);
      } catch (_) { }

      return freshVerse;
    }
  } catch (err) {
    console.warn('[UmmahAPI] fetchVerseOfTheDay network error:', err.message);
  }

  // Network failed — return fallback verse without locking cache so it retries next time online
  return FALLBACK_VERSES[dayOfYear % FALLBACK_VERSES.length];
};
