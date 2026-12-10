/**
 * notificationService.js
 * ─────────────────────────────────────────────────────────────
 * Centralized notification manager for the Sajdeen app.
 *
 * Features:
 *   1. Prayer (Azan) notifications – daily, one per prayer
 *   2. Khatma (Quran completion) reminders – user-chosen time
 *   3. Surah Al-Kahf reminder – every Friday morning
 *
 * Uses expo-notifications with local scheduling (no server needed).
 * ─────────────────────────────────────────────────────────────
 */
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// ─── Storage keys ─────────────────────────────────────────────
const KEYS = {
  SETTINGS: '@notif_settings_v2',
};

// ─── Default settings ─────────────────────────────────────────
export const DEFAULT_NOTIF_SETTINGS = {
  // Prayer notifications
  prayerEnabled: true,
  prayers: {
    fajr:    true,
    dhuhr:   true,
    asr:     true,
    maghrib: true,
    isha:    true,
  },

  // Athan sound selection
  azanSound: 'default',

  // Khatma reminders
  khatmaEnabled: false,
  khatmaHour:   20,   // 8:00 PM default
  khatmaMinute: 0,

  // Surah Al-Kahf (every Friday)
  kahfEnabled: true,
  kahfHour:    7,    // 7:00 AM Friday morning
  kahfMinute:  0,

  // Azkar reminders
  azkarEnabled: true,
  azkarMorningHour: 7,
  azkarMorningMinute: 0,
  azkarEveningHour: 17,
  azkarEveningMinute: 0,

  // Streak reminder
  streakReminderEnabled: true,
  streakReminderHour: 21,   // 9:00 PM
  streakReminderMinute: 0,
};

// Athan sound file mapping
// These map to files in assets/sounds/ and android/app/src/main/res/raw/
const AZAN_SOUND_FILES = {
  default:  'azan_default.wav',
  makkah:   'azan_makkah.wav',
  madinah:  'azan_madinah.wav',
  mishary:  'azan_mishary.wav',
  alaqsa:   'azan_alaqsa.wav',
};

// Prayer display names / arabic names
const PRAYER_INFO = {
  fajr:    { en: 'Fajr',    ar: 'الفجر'    },
  dhuhr:   { en: 'Dhuhr',   ar: 'الظهر'    },
  asr:     { en: 'Asr',     ar: 'العصر'    },
  maghrib: { en: 'Maghrib', ar: 'المغرب'   },
  isha:    { en: 'Isha',    ar: 'العشاء'   },
};

// ─── Notification channel setup (Android) ─────────────────────
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge:  false,
  }),
});

async function ensureChannel(azanSound = 'default') {
  if (Platform.OS === 'android') {
    // Determine the sound file for the Android channel
    const soundFile = AZAN_SOUND_FILES[azanSound] || AZAN_SOUND_FILES.default;
    const channelSound = soundFile.replace('.wav', '');

    // Delete the old static channel if it exists (optional, helps cleanup)
    await Notifications.deleteNotificationChannelAsync('prayer').catch(() => {});

    await Notifications.setNotificationChannelAsync(`prayer_${channelSound}`, {
      name: 'Azan Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      sound: channelSound,
      vibrationPattern: [0, 250, 250, 250],
    });
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Quran Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      sound: 'default',
    });
  }
}

// ─── Permission request ────────────────────────────────────────
export async function requestNotificationPermission() {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

// ─── Settings persistence ─────────────────────────────────────
export async function getNotifSettings() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (raw) return { ...DEFAULT_NOTIF_SETTINGS, ...JSON.parse(raw) };
  } catch (_) {}
  return { ...DEFAULT_NOTIF_SETTINGS };
}

export async function saveNotifSettings(patch) {
  const current = await getNotifSettings();
  const updated = { ...current, ...patch };
  // Deep-merge prayers object
  if (patch.prayers) updated.prayers = { ...current.prayers, ...patch.prayers };
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(updated));
  return updated;
}

// ─── Helper: parse HH:MM string → { hour, minute } ──────────
function parseTime(timeStr) {
  const [h, m] = (timeStr || '00:00').split(':').map(Number);
  return { hour: h || 0, minute: m || 0 };
}

// ─── Cancel all scheduled notifications ───────────────────────
export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// ─── Schedule prayer notifications ────────────────────────────
/**
 * @param {Object} prayerTimes  { fajr, dhuhr, asr, maghrib, isha } HH:MM strings
 * @param {Object} settings     notification settings
 * @param {string} lang         'en' or 'ar'
 */
export async function schedulePrayerNotifications(prayerTimes, settings, lang = 'en') {
  if (!settings.prayerEnabled) return;

  const azanSound = settings.azanSound || 'default';
  await ensureChannel(azanSound);

  // Determine the sound to use in the notification content
  const soundFile = AZAN_SOUND_FILES[azanSound] || AZAN_SOUND_FILES.default;
  // On iOS: use the filename directly (must be bundled in the app)
  // On Android: sound is set on the channel level, but passing 'default' here 
  // is fine or we can pass the same filename. Let's pass 'default' or null 
  // because channel handles it, but iOS needs the file.
  const notifSound = Platform.OS === 'ios' ? soundFile : 'default';
  const channelSound = soundFile.replace('.wav', '');

  for (const [key, timeStr] of Object.entries(prayerTimes)) {
    if (!settings.prayers[key]) continue;

    const { hour, minute } = parseTime(timeStr);
    const info = PRAYER_INFO[key];
    if (!info) continue;

    const isAr = lang === 'ar';
    const title = isAr ? `حان وقت ${info.ar}` : `${info.en} Prayer Time`;
    const body  = isAr
      ? `اللهم اجعلنا من المقيمين الصلاة`
      : `It's time for your ${info.en} prayer. 🕌`;

    // Cancel old notification for this prayer first
    await Notifications.cancelScheduledNotificationAsync(`prayer_${key}`).catch(() => {});

    await Notifications.scheduleNotificationAsync({
      identifier: `prayer_${key}`,
      content: {
        title,
        body,
        sound: notifSound,
        interruptionLevel: 'timeSensitive',
        data: { type: 'prayer', prayer: key },
        ...(Platform.OS === 'android' && { channelId: `prayer_${channelSound}` }),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
  }
}

// ─── Schedule Khatma reminder ──────────────────────────────────
export async function scheduleKhatmaNotification(settings, lang = 'en') {
  await Notifications.cancelScheduledNotificationAsync('khatma_reminder').catch(() => {});
  if (!settings.khatmaEnabled) return;
  await ensureChannel();

  const isAr = lang === 'ar';
  await Notifications.scheduleNotificationAsync({
    identifier: 'khatma_reminder',
    content: {
      title: isAr ? '📖 تذكير الختمة' : '📖 Khatma Reminder',
      body:  isAr
        ? 'لا تنسَ قراءة وردك اليومي من القرآن الكريم'
        : "Don't forget your daily Quran reading goal. Keep the khatma going!",
      sound: 'default',
      data: { type: 'khatma' },
      ...(Platform.OS === 'android' && { channelId: 'reminders' }),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour:   settings.khatmaHour,
      minute: settings.khatmaMinute,
    },
  });
}

// ─── Schedule Surah Al-Kahf Friday reminder ────────────────────
export async function scheduleKahfNotification(settings, lang = 'en') {
  await Notifications.cancelScheduledNotificationAsync('kahf_friday').catch(() => {});
  if (!settings.kahfEnabled) return;
  await ensureChannel();

  const isAr = lang === 'ar';
  await Notifications.scheduleNotificationAsync({
    identifier: 'kahf_friday',
    content: {
      title: isAr ? '🌟 يوم الجمعة – سورة الكهف' : '🌟 Friday – Surah Al-Kahf',
      body:  isAr
        ? 'مَن قرأ سورةَ الكهف في يوم الجمعة أضاءَ له النورُ ما بين الجمعتين'
        : 'Recite Surah Al-Kahf today. It shines Light between two Fridays. 🌙',
      sound: 'default',
      data: { type: 'kahf' },
      ...(Platform.OS === 'android' && { channelId: 'reminders' }),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: 6, // 1=Sunday … 6=Friday (Expo convention)
      hour:   settings.kahfHour,
      minute: settings.kahfMinute,
    },
  });
}

// ─── Schedule Azkar reminders ──────────────────────────────────
export async function scheduleAzkarNotifications(settings, lang = 'en') {
  await Notifications.cancelScheduledNotificationAsync('azkar_morning').catch(() => {});
  await Notifications.cancelScheduledNotificationAsync('azkar_evening').catch(() => {});
  
  if (!settings.azkarEnabled) return;
  await ensureChannel();

  const isAr = lang === 'ar';
  
  // Morning Azkar
  await Notifications.scheduleNotificationAsync({
    identifier: 'azkar_morning',
    content: {
      title: isAr ? '🌅 أذكار الصباح' : '🌅 Morning Azkar',
      body:  isAr
        ? 'ابدأ يومك بذكر الله وحصن نفسك'
        : "Start your day with the remembrance of Allah.",
      sound: 'default',
      data: { type: 'azkar', time: 'morning' },
      ...(Platform.OS === 'android' && { channelId: 'reminders' }),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour:   settings.azkarMorningHour,
      minute: settings.azkarMorningMinute,
    },
  });

  // Evening Azkar
  await Notifications.scheduleNotificationAsync({
    identifier: 'azkar_evening',
    content: {
      title: isAr ? '🌇 أذكار المساء' : '🌇 Evening Azkar',
      body:  isAr
        ? 'اختم يومك بذكر الله وحصن نفسك'
        : "End your day with the remembrance of Allah.",
      sound: 'default',
      data: { type: 'azkar', time: 'evening' },
      ...(Platform.OS === 'android' && { channelId: 'reminders' }),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour:   settings.azkarEveningHour,
      minute: settings.azkarEveningMinute,
    },
  });
}

// ─── Schedule Streak Reminder notification ─────────────────────
export async function scheduleStreakReminderNotification(settings, lang = 'en') {
  await Notifications.cancelScheduledNotificationAsync('streak_reminder').catch(() => {});
  if (!settings.streakReminderEnabled) return;
  await ensureChannel();

  const isAr = lang === 'ar';
  await Notifications.scheduleNotificationAsync({
    identifier: 'streak_reminder',
    content: {
      title: isAr ? '🔥 لا تفقد سلسلتك!' : '🔥 Don\'t lose your streak!',
      body:  isAr
        ? 'لا تزال لديك صلوات لم تُسجَّل اليوم. سجّلها للحفاظ على سلسلتك!'
        : 'You still have unlogged prayers today. Log them to keep your streak alive!',
      sound: 'default',
      data: { type: 'streak_reminder' },
      ...(Platform.OS === 'android' && { channelId: 'reminders' }),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour:   settings.streakReminderHour ?? 21,
      minute: settings.streakReminderMinute ?? 0,
    },
  });
}

// ─── Cancel streak reminder (called when all prayers logged) ───
export async function cancelStreakReminder() {
  await Notifications.cancelScheduledNotificationAsync('streak_reminder').catch(() => {});
}

// ─── Master scheduler: schedule everything at once ────────────
export async function scheduleAllNotifications(prayerTimes, settings, lang = 'en') {
  const granted = await requestNotificationPermission();
  if (!granted) return;
  await cancelAllNotifications();
  await schedulePrayerNotifications(prayerTimes, settings, lang);
  await scheduleKhatmaNotification(settings, lang);
  await scheduleKahfNotification(settings, lang);
  await scheduleAzkarNotifications(settings, lang);
  await scheduleStreakReminderNotification(settings, lang);
}

// ─── DEBUG: Test All Notifications Immediately ──────────────────
export async function testAllNotificationsNow(lang = 'en') {
  const granted = await requestNotificationPermission();
  if (!granted) return;

  await ensureChannel();
  const isAr = lang === 'ar';

  // Test Prayer Notification
  await Notifications.scheduleNotificationAsync({
    identifier: 'test_prayer',
    content: {
      title: isAr ? 'حان وقت الفجر (اختبار)' : 'Fajr Prayer Time (Test)',
      body: isAr ? 'اللهم اجعلنا من المقيمين الصلاة' : 'It\'s time for your Fajr prayer. 🕌',
      sound: 'default',
    },
    trigger: null, // Send immediately
  });

  // Test Khatma Notification
  await Notifications.scheduleNotificationAsync({
    identifier: 'test_khatma',
    content: {
      title: isAr ? '📖 تذكير الختمة (اختبار)' : '📖 Khatma Reminder (Test)',
      body: isAr ? 'لا تنسَ قراءة وردك اليومي من القرآن الكريم' : "Don't forget your daily Quran reading goal.",
      sound: 'default',
    },
    trigger: null, // Send immediately
  });

  // Test Azkar Notification
  await Notifications.scheduleNotificationAsync({
    identifier: 'test_azkar',
    content: {
      title: isAr ? '🌅 أذكار الصباح (اختبار)' : '🌅 Morning Azkar (Test)',
      body: isAr ? 'ابدأ يومك بذكر الله وحصن نفسك' : "Start your day with the remembrance of Allah.",
      sound: 'default',
    },
    trigger: null, // Send immediately
  });
}
