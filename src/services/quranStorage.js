/**
 * quranStorage.js — AsyncStorage helpers for caching Quran data & user preferences
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { surahs } from '../data/surahs';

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
const bookmarkListeners = new Set();

export const subscribeToBookmarks = (listener) => {
  if (typeof listener === 'function') {
    bookmarkListeners.add(listener);
    return () => {
      bookmarkListeners.delete(listener);
    };
  }
  return () => {};
};

const notifyBookmarkListeners = (bookmarks) => {
  bookmarkListeners.forEach((fn) => {
    try { fn(bookmarks); } catch (_) {}
  });
};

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
  const surahId = Number(bookmark.surahId);
  const ayahNumber = Number(bookmark.ayahNumber);
  const exists = bookmarks.some((b) => Number(b.surahId) === surahId && Number(b.ayahNumber) === ayahNumber);
  const updated = exists
    ? bookmarks.filter((b) => !(Number(b.surahId) === surahId && Number(b.ayahNumber) === ayahNumber))
    : [...bookmarks, { ...bookmark, surahId, ayahNumber, savedAt: Date.now() }];
  await AsyncStorage.setItem(KEYS.BOOKMARKS, JSON.stringify(updated));
  notifyBookmarkListeners(updated);
  return updated;
};

export const removeBookmark = async (bookmark) => {
  const bookmarks = await getBookmarks();
  const surahId = Number(bookmark.surahId);
  const ayahNumber = Number(bookmark.ayahNumber);
  const updated = bookmarks.filter((b) => !(Number(b.surahId) === surahId && Number(b.ayahNumber) === ayahNumber));
  await AsyncStorage.setItem(KEYS.BOOKMARKS, JSON.stringify(updated));
  notifyBookmarkListeners(updated);
  return updated;
};

export const isBookmarked = (bookmarks, surahId, ayahNumber) =>
  (bookmarks || []).some((b) => Number(b.surahId) === Number(surahId) && Number(b.ayahNumber) === Number(ayahNumber));

// ─── Last Read ───────────────────────────────
export const getLastRead = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.LAST_READ);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
};

export const setLastRead = async ({ surahId, surahName, surahNameArabic, ayahNumber, juz }) => {
  try {
    const foundSurah = (surahs || []).find((s) => s.number === Number(surahId));
    const finalSurahName = surahName || foundSurah?.name || `Surah ${surahId}`;
    const finalSurahNameArabic = surahNameArabic || foundSurah?.arabicName || finalSurahName;
    const totalAyahs = foundSurah?.ayahs || 1;
    const currentAyah = ayahNumber || 1;
    const progress = Math.min(1.0, Math.max(0.0, currentAyah / totalAyahs));

    const data = {
      surahId: Number(surahId) || 1,
      surahName: finalSurahName,
      surahNameArabic: finalSurahNameArabic,
      ayahNumber: currentAyah,
      juz: juz || 1,
      progress,
      readAt: Date.now(),
    };

    await AsyncStorage.setItem(KEYS.LAST_READ, JSON.stringify(data));

    // Automatically sync updated reading position to Continue Reading Widget
    try {
      const { updateLastReadWidget } = require('./PrayerWidgetBridge');
      await updateLastReadWidget({
        surahName: finalSurahName,
        surahNameArabic: finalSurahNameArabic,
        ayahNumber: currentAyah,
        juzNumber: juz || 1,
        progress,
      });
    } catch (_) {}
  } catch (err) {
    console.warn('[quranStorage] setLastRead error:', err.message);
  }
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
