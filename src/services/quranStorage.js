/**
 * quranStorage.js — AsyncStorage helpers for caching Quran data & user preferences
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  CHAPTERS: 'quran:chapters',
  VERSES_PREFIX: 'quran:verses:',   // key: surahId:reciterSlug
  BOOKMARKS: 'quran:bookmarks',
  LAST_READ: 'quran:lastRead',
  SETTINGS: 'quran:settings',
  SELECTED_RECITER: 'quran:reciter',
};

// ─── Chapters ────────────────────────────────
export const getCachedChapters = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.CHAPTERS);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Handle both old format (raw array) and new format ({data, timestamp})
    if (Array.isArray(parsed)) {
      return { data: parsed, timestamp: 0 }; // treat old cache as stale
    }
    return parsed;
  } catch { return null; }
};

export const setCachedChapters = async (chapters) => {
  try { await AsyncStorage.setItem(KEYS.CHAPTERS, JSON.stringify(chapters)); }
  catch { /* silent */ }
};

// ─── Verses ──────────────────────────────────
export const getCachedVerses = async (surahId, reciterSlug = 'ar.alafasy') => {
  try {
    const key = KEYS.VERSES_PREFIX + surahId + ':' + reciterSlug;
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
};

export const setCachedVerses = async (surahId, reciterSlug = 'ar.alafasy', verses) => {
  try {
    const key = KEYS.VERSES_PREFIX + surahId + ':' + reciterSlug;
    await AsyncStorage.setItem(key, JSON.stringify(verses));
  }
  catch { /* silent */ }
};

// ─── Bookmarks ───────────────────────────────
export const getBookmarks = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.BOOKMARKS);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
};

/**
 * Toggle a bookmark. Returns the new bookmarks array.
 * @param {{ surahId, ayahNumber, surahName, arabic }} bookmark
 */
export const toggleBookmark = async (bookmark) => {
  const bookmarks = await getBookmarks();
  const key = `${bookmark.surahId}:${bookmark.ayahNumber}`;
  const exists = bookmarks.some((b) => `${b.surahId}:${b.ayahNumber}` === key);
  const updated = exists
    ? bookmarks.filter((b) => `${b.surahId}:${b.ayahNumber}` !== key)
    : [...bookmarks, { ...bookmark, savedAt: Date.now() }];
  await AsyncStorage.setItem(KEYS.BOOKMARKS, JSON.stringify(updated));
  return updated;
};

export const isBookmarked = (bookmarks, surahId, ayahNumber) =>
  bookmarks.some((b) => b.surahId === surahId && b.ayahNumber === ayahNumber);

// ─── Last Read ───────────────────────────────
export const getLastRead = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.LAST_READ);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
};

export const setLastRead = async ({ surahId, surahName, surahNameArabic, ayahNumber, juz }) => {
  try {
    const data = { surahId, surahName, surahNameArabic, ayahNumber, juz, readAt: Date.now() };
    await AsyncStorage.setItem(KEYS.LAST_READ, JSON.stringify(data));

    // Automatically sync updated reading position to Continue Reading Widget
    try {
      const { updateLastReadWidget } = require('./PrayerWidgetBridge');
      updateLastReadWidget({
        surahName: surahName || 'Surah',
        surahNameArabic: surahNameArabic || surahName || 'السورة',
        ayahNumber: ayahNumber || 1,
        juzNumber: juz || 1,
        progress: 0.0,
      });
    } catch (_) {}
  } catch { /* silent */ }
};

// ─── Display Settings ────────────────────────
const DEFAULT_SETTINGS = {
  fontSize: 'medium',        // 'small' | 'medium' | 'large'
  showTransliteration: true,
  showTranslation: true,
  showTajweed: false,
  playbackSpeed: 1.0,
  autoPlay: true,
};

export const getSettings = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch { return DEFAULT_SETTINGS; }
};

export const saveSettings = async (partial) => {
  const current = await getSettings();
  const updated = { ...current, ...partial };
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(updated));
  return updated;
};

// ─── Reciter ─────────────────────────────────
const DEFAULT_RECITER = { id: 'ar.alafasy', name: 'Mishary Rashid Alafasy' };

export const getSelectedReciter = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SELECTED_RECITER);
    return raw ? JSON.parse(raw) : DEFAULT_RECITER;
  } catch { return DEFAULT_RECITER; }
};

export const saveSelectedReciter = async (reciter) => {
  // Normalise: always store as { id, name }
  const normalised = {
    id: reciter.id ?? reciter.identifier ?? reciter.slug ?? 'ar.alafasy',
    name: reciter.name ?? reciter.englishName ?? 'Unknown',
  };
  await AsyncStorage.setItem(KEYS.SELECTED_RECITER, JSON.stringify(normalised));
};
