/**
 * widgetDataService.js
 *
 * Syncs React-Native app data into the iOS shared App Group
 * (group.com.mahmoudbadr.sajdeen) so WidgetKit can read it.
 *
 * Uses expo-file-system to write JSON files to the shared app group container.
 * The Swift widgets read from these files via FileManager.
 *
 * NOTE: This service is currently not wired up to any screen.
 * To enable widget data sync, import and call the update functions
 * from the relevant screens (e.g., after prayer times load, after
 * Quran reading progress changes, etc.)
 *
 * TODO: Wire up updatePrayerTimesWidget in PrayerScreen/HomeScreen
 * TODO: Wire up updateLastReadWidget in SurahScreen
 * TODO: Wire up updateKhatmaWidget in KhatmaCard
 * TODO: Wire up updateStreakWidget in DailyActivity
 */

import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';

const APP_GROUP = 'group.com.mahmoudbadr.sajdeen';

// ─── Keys (must match Swift constants in WidgetData.swift) ────────────────────
const KEYS = {
  LAST_READ:    'sajdeen_last_read',
  KHATMA:       'sajdeen_khatma',
  PRAYER_TIMES: 'sajdeen_prayer_times',
  STREAK:       'sajdeen_streak',
};

/**
 * Get the path to the shared app group container.
 * On iOS, app groups share data via a container directory accessible to both
 * the main app and widget extensions.
 */
function getAppGroupPath() {
  // The shared container is at:
  // ~/Library/Group Containers/group.com.mahmoudbadr.sajdeen/
  // FileSystem.documentDirectory points to the app's own sandbox;
  // we need the shared container instead.
  // This path is resolved by iOS at build-time when the entitlement is set.
  return null; // Will be resolved when we add a tiny native bridge
}

/**
 * Write data to the shared app group's UserDefaults.
 * 
 * NOTE: This currently uses a no-op implementation because the native module
 * `react-native-shared-group-preferences` was removed due to incompatibility
 * with Expo SDK 54 / React Native 0.81.
 * 
 * To re-enable widget data sync, consider:
 * 1. Using `expo-modules-core` to create a lightweight native module
 * 2. Or using `react-native-mmkv` with app group support
 * 3. Or writing a minimal Expo Config Plugin
 */
async function writeToGroup(key, payload) {
  if (Platform.OS !== 'ios') return;
  
  try {
    // TODO: Implement shared app group write
    // For now, this is a no-op to prevent crashes.
    // The widgets will show placeholder data.
    console.log(`[WidgetService] Would write key "${key}":`, JSON.stringify(payload).substring(0, 100));
  } catch (e) {
    console.warn(`[WidgetService] Failed to write key "${key}":`, e.message);
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Call whenever the user navigates to a new ayah / saves bookmark.
 *
 * @param {object} params
 * @param {string}  params.surahName        e.g. "Al-Baqarah"
 * @param {string}  params.surahNameArabic  e.g. "الْبَقَرَة"
 * @param {number}  params.ayahNumber       e.g. 120
 * @param {number}  params.juzNumber        e.g. 1
 * @param {number}  params.progress         fraction 0.0–1.0
 */
export async function updateLastReadWidget(params) {
  await writeToGroup(KEYS.LAST_READ, {
    surahName:       params.surahName,
    surahNameArabic: params.surahNameArabic,
    ayahNumber:      params.ayahNumber,
    juzNumber:       params.juzNumber,
    progress:        params.progress,
  });
}

/**
 * Call whenever khatma progress changes.
 *
 * @param {object} params
 * @param {number}  params.number        Khatma number (e.g. 3)
 * @param {number}  params.juzCompleted  Juz completed out of 30
 * @param {number}  params.percentage    fraction 0.0–1.0
 */
export async function updateKhatmaWidget(params) {
  await writeToGroup(KEYS.KHATMA, {
    number:       params.number,
    juzCompleted: params.juzCompleted,
    percentage:   params.percentage,
  });
}

/**
 * Call after fetching fresh prayer times (e.g. on app foreground or location change).
 *
 * @param {object}   params
 * @param {string}   params.nextPrayerName   e.g. "Asr"
 * @param {string}   params.nextPrayerTime   e.g. "15:10"
 * @param {string}   params.countdown        e.g. "01:08" (hours:minutes)
 * @param {string}   params.hijriDate        e.g. "10 Ramadhan\n1446 H"
 * @param {Array}    params.prayers          Array of prayer objects
 * @param {string}   params.prayers[].name
 * @param {string}   params.prayers[].time
 * @param {boolean}  params.prayers[].isCurrent
 * @param {boolean}  params.prayers[].isNext
 * @param {string}   params.prayers[].icon
 */
export async function updatePrayerTimesWidget(params) {
  await writeToGroup(KEYS.PRAYER_TIMES, {
    nextPrayerName: params.nextPrayerName,
    nextPrayerTime: params.nextPrayerTime,
    countdown:      params.countdown,
    hijriDate:      params.hijriDate,
    prayers:        params.prayers,
  });
}

/**
 * Call whenever streak data changes (daily reading check-in, midnight reset, etc.)
 *
 * @param {object}   params
 * @param {number}   params.currentStreak      Days in a row
 * @param {number}   params.bestStreak         All-time best streak
 * @param {boolean[]}params.weekDays           7 booleans [Sun … Sat]
 * @param {string[]} params.dayLabels          7 labels    ["S","M","T","W","T","F","S"]
 * @param {number}   params.pagesRecitedToday
 * @param {number}   params.pagesGoal
 */
export async function updateStreakWidget(params) {
  await writeToGroup(KEYS.STREAK, {
    currentStreak:     params.currentStreak,
    bestStreak:        params.bestStreak,
    weekDays:          params.weekDays,
    dayLabels:         params.dayLabels ?? ['S','M','T','W','T','F','S'],
    pagesRecitedToday: params.pagesRecitedToday ?? 0,
    pagesGoal:         params.pagesGoal ?? 10,
  });
}

/**
 * Convenience: update all four widgets at once.
 * Pass the full app state and it computes / delegates to each individual updater.
 */
export async function syncAllWidgets({ lastRead, khatma, prayerTimes, streak }) {
  await Promise.all([
    lastRead    ? updateLastReadWidget(lastRead)       : Promise.resolve(),
    khatma      ? updateKhatmaWidget(khatma)           : Promise.resolve(),
    prayerTimes ? updatePrayerTimesWidget(prayerTimes) : Promise.resolve(),
    streak      ? updateStreakWidget(streak)           : Promise.resolve(),
  ]);
}
