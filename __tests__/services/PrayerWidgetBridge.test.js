import {
  calculateWidgetData,
  updatePrayerWidget,
  updateLastReadWidget,
  updateKhatmaWidget,
  updateStreakWidget,
} from '../../src/services/PrayerWidgetBridge';

describe('PrayerWidgetBridge Service', () => {
  const mockLat = 30.0444; // Cairo latitude
  const mockLng = 31.2357; // Cairo longitude

  it('calculates valid 5 prayer times and location info', () => {
    const data = calculateWidgetData(mockLat, mockLng, 'Egypt', 'Cairo');

    expect(data).toBeDefined();
    expect(data.fajr).toMatch(/^\d{2}:\d{2}$/);
    expect(data.dhuhr).toMatch(/^\d{2}:\d{2}$/);
    expect(data.asr).toMatch(/^\d{2}:\d{2}$/);
    expect(data.maghrib).toMatch(/^\d{2}:\d{2}$/);
    expect(data.isha).toMatch(/^\d{2}:\d{2}$/);

    expect(data.locationName).toBe('Cairo');
    expect(data.updatedAt).toBeDefined();
    expect(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']).toContain(data.nextPrayerName);
  });

  it('handles fallback calculation method gracefully', () => {
    const data = calculateWidgetData(mockLat, mockLng, 'InvalidMethod', 'Alexandria');

    expect(data).toBeDefined();
    expect(data.fajr).toMatch(/^\d{2}:\d{2}$/);
    expect(data.locationName).toBe('Alexandria');
  });

  it('executes updatePrayerWidget without throwing errors', async () => {
    const result = await updatePrayerWidget(mockLat, mockLng, 'Egypt', 'Cairo');
    expect(result).toBeTruthy();
  });

  it('executes updateLastReadWidget without throwing errors', async () => {
    const result = await updateLastReadWidget({
      surahName: 'Al-Baqarah',
      surahNameArabic: 'البقرة',
      ayahNumber: 255,
      juzNumber: 3,
      progress: 0.5,
    });
    expect(result).toBeTruthy();
  });

  it('executes updateKhatmaWidget without throwing errors', async () => {
    const result = await updateKhatmaWidget({
      number: 2,
      juzCompleted: 15,
      percentage: 0.5,
    });
    expect(result).toBeTruthy();
  });

  it('executes updateStreakWidget without throwing errors', async () => {
    const result = await updateStreakWidget({
      currentStreak: 7,
      bestStreak: 14,
      weekDays: [true, true, true, true, true, false, false],
      dayLabels: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
      pagesRecitedToday: 5,
      pagesGoal: 10,
    });
    expect(result).toBeTruthy();
  });

  it('executes updateHijriWidget without throwing errors', async () => {
    const { updateHijriWidget, getHijriDateDetails } = require('../../src/services/PrayerWidgetBridge');
    const details = getHijriDateDetails();
    expect(details.hijriDay).toBeDefined();
    expect(details.hijriMonth).toBeDefined();
    const result = await updateHijriWidget();
    expect(result).toBeTruthy();
  });

  it('executes updateVerseOfTheDayWidget without throwing errors', async () => {
    const { updateVerseOfTheDayWidget } = require('../../src/services/PrayerWidgetBridge');
    const result = await updateVerseOfTheDayWidget({
      arabic: 'إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا',
      english: 'Indeed, with hardship comes ease.',
      reference: 'Ash-Sharh 94:6',
    });
    expect(result).toBeTruthy();
  });
});
