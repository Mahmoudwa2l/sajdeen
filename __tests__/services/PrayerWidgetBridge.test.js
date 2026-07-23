import { calculateWidgetData, updatePrayerWidget } from '../../src/services/PrayerWidgetBridge';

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
});
