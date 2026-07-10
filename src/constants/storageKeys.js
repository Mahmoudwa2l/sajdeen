/**
 * storageKeys.js — Single source of truth for ALL AsyncStorage keys.
 *
 * Prevents accidental key collisions and makes it easy to audit
 * what data the app persists.
 */

export const STORAGE_KEYS = {
  // ─── Theme ────────────────────────────────────────────
  THEME:           '@sajdeen_theme',
  THEME_ID:        '@sajdeen_theme_id',

  // ─── Premium ──────────────────────────────────────────
  PREMIUM:         '@sajdeen_premium',

  // ─── Prayer & Streak ─────────────────────────────────
  PRAYER_LOG:      '@sajdeen_prayer_log',
  STREAK:          '@sajdeen_streak',

  // ─── Khatma ───────────────────────────────────────────
  KHATMA:          '@sajdeen_khatma',

  // ─── Notifications ────────────────────────────────────
  NOTIF_SETTINGS:  '@notif_settings_v2',

  // ─── Quran Data ───────────────────────────────────────
  QURAN_CHAPTERS:  'quran:chapters',
  QURAN_VERSES:    'quran:verses:',     // prefix — append surahId:reciterSlug
  QURAN_BOOKMARKS: 'quran:bookmarks',
  QURAN_LAST_READ: 'quran:lastRead',
  QURAN_SETTINGS:  'quran:settings',
  QURAN_RECITER:   'quran:reciter',

  // ─── Dua Data ─────────────────────────────────────────
  DUA_BOOKMARKS:   'dua:bookmarks',

  // ─── User Preferences ────────────────────────────────
  LANGUAGE:        '@sajdeen_language',
  TIME_FORMAT:     '@sajdeen_time_format',

  // ─── Daily Activity ───────────────────────────────────
  DAILY_ACTIVITY:  '@sajdeen_daily_activity',
};
