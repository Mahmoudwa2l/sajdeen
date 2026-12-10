/**
 * memorizationStorage.js — AsyncStorage helpers for Quran memorization progress.
 *
 * Schema:
 *   memorization:progress → { [surahId]: { memorized: boolean, progress: number (0-1) } }
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import juzData from '../data/juzData';

const KEYS = {
  PROGRESS: 'memorization:progress',
};

// ─── Get all surah progress ──────────────────
export const getAllProgress = async () => {
  try {
    const raw = await AsyncStorage.getItem(KEYS.PROGRESS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

// ─── Get progress for a single surah ─────────
export const getSurahProgress = async (surahId) => {
  const all = await getAllProgress();
  return all[surahId] || { memorized: false, progress: 0 };
};

// ─── Set progress for a single surah ─────────
export const setSurahProgress = async (surahId, { memorized, progress }) => {
  const all = await getAllProgress();
  all[surahId] = {
    memorized: memorized ?? false,
    progress: Math.min(1, Math.max(0, progress ?? 0)),
  };
  await AsyncStorage.setItem(KEYS.PROGRESS, JSON.stringify(all));
  return all;
};

// ─── Toggle surah memorized status ───────────
export const toggleSurahMemorized = async (surahId) => {
  const all = await getAllProgress();
  const current = all[surahId] || { memorized: false, progress: 0 };
  const newMemorized = !current.memorized;
  all[surahId] = {
    memorized: newMemorized,
    progress: newMemorized ? 1 : current.progress,
  };
  await AsyncStorage.setItem(KEYS.PROGRESS, JSON.stringify(all));
  return { allProgress: all, memorized: newMemorized };
};

// ─── Get aggregated Juz progress ─────────────
export const getJuzProgress = (allProgress, juzNumber) => {
  const juz = juzData.find((j) => j.juz === juzNumber);
  if (!juz || !juz.surahs.length) return 0;

  let totalProgress = 0;
  juz.surahs.forEach((surahId) => {
    const p = allProgress[surahId];
    if (p) {
      totalProgress += p.memorized ? 1 : (p.progress || 0);
    }
  });

  return totalProgress / juz.surahs.length;
};

// ─── Mark all surahs in a Juz as memorized ───
export const markJuzMemorized = async (juzNumber) => {
  const juz = juzData.find((j) => j.juz === juzNumber);
  if (!juz) return {};
  const all = await getAllProgress();
  juz.surahs.forEach((surahId) => {
    all[surahId] = { memorized: true, progress: 1 };
  });
  await AsyncStorage.setItem(KEYS.PROGRESS, JSON.stringify(all));
  return all;
};

// ─── Reset all progress for a Juz ────────────
export const resetJuzProgress = async (juzNumber) => {
  const juz = juzData.find((j) => j.juz === juzNumber);
  if (!juz) return {};
  const all = await getAllProgress();
  juz.surahs.forEach((surahId) => {
    delete all[surahId];
  });
  await AsyncStorage.setItem(KEYS.PROGRESS, JSON.stringify(all));
  return all;
};
