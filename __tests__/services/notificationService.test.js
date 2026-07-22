import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { schedulePrayerNotifications, DEFAULT_NOTIF_SETTINGS } from '../../src/services/notificationService';

describe('notificationService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Platform.OS = 'android'; // test android channel behavior
  });

  it('creates Android channel with correct sound name based on azanSound setting (Test 7.17 & 7.18)', async () => {
    const prayerTimes = { fajr: '05:00', dhuhr: '12:00' };
    const settings = {
      ...DEFAULT_NOTIF_SETTINGS,
      prayerEnabled: true,
      prayers: { fajr: true, dhuhr: true, asr: false, maghrib: false, isha: false },
      azanSound: 'makkah', // Expect 'azan_makkah' channel
    };

    await schedulePrayerNotifications(prayerTimes, settings);

    expect(Notifications.setNotificationChannelAsync).toHaveBeenCalledWith(
      'prayer_azan_makkah',
      expect.objectContaining({
        sound: 'azan_makkah',
        importance: expect.any(Number),
      })
    );
  });

  it('schedules notifications with the correct channelId for Android', async () => {
    const prayerTimes = { asr: '15:30' };
    const settings = {
      ...DEFAULT_NOTIF_SETTINGS,
      prayerEnabled: true,
      prayers: { asr: true },
      azanSound: 'mishary', 
    };

    await schedulePrayerNotifications(prayerTimes, settings);

    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        identifier: 'prayer_asr',
        content: expect.objectContaining({
          channelId: 'prayer_azan_mishary',
          sound: 'default' // Since android uses channel sound, the individual notif uses default or is ignored
        }),
        trigger: expect.objectContaining({
          hour: 15,
          minute: 30,
        })
      })
    );
  });

  it('uses correct sound filename on iOS (Test 7.19)', async () => {
    Platform.OS = 'ios';
    const prayerTimes = { maghrib: '18:45' };
    const settings = {
      ...DEFAULT_NOTIF_SETTINGS,
      prayerEnabled: true,
      prayers: { maghrib: true },
      azanSound: 'alaqsa', 
    };

    await schedulePrayerNotifications(prayerTimes, settings);

    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        identifier: 'prayer_maghrib',
        content: expect.objectContaining({
          sound: 'azan_alaqsa.wav' // iOS needs the full filename in content
        }),
      })
    );
  });
});
