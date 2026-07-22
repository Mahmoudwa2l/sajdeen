import { calcPrayerTimes, getPrayerStatus } from '../../src/utils/prayerUtils';

describe('prayerUtils', () => {
  describe('calcPrayerTimes', () => {
    it('calculates expected times for a known location (Makkah)', () => {
      // Makkah: 21.4225° N, 39.8262° E
      // Let's use a fixed date: 2026-07-15
      const date = new Date('2026-07-15T12:00:00Z');
      const utcOffsetMin = 180; // AST is UTC+3

      const times = calcPrayerTimes(21.4225, 39.8262, date, utcOffsetMin);

      // We just ensure they return a valid HH:MM format string
      expect(times.fajr).toMatch(/^\d{2}:\d{2}$/);
      expect(times.dhuhr).toMatch(/^\d{2}:\d{2}$/);
      expect(times.asr).toMatch(/^\d{2}:\d{2}$/);
      expect(times.maghrib).toMatch(/^\d{2}:\d{2}$/);
      expect(times.isha).toMatch(/^\d{2}:\d{2}$/);
    });
  });

  describe('getPrayerStatus', () => {
    beforeAll(() => {
      jest.useFakeTimers();
    });

    afterAll(() => {
      jest.useRealTimers();
    });

    it('correctly identifies the next prayer and current prayer', () => {
      // Set system time to 14:00 (2:00 PM)
      const mockDate = new Date();
      mockDate.setHours(14, 0, 0, 0);
      jest.setSystemTime(mockDate);

      const times = {
        fajr: '05:00',
        sunrise: '06:15',
        dhuhr: '12:30',
        asr: '15:45',
        maghrib: '18:20',
        isha: '19:50',
      };

      const status = getPrayerStatus(times);
      
      // At 14:00, Dhuhr (index 2 in 6-key array) is current, Asr (index 3) is next
      expect(status.currentIdx).toBe(2);
      expect(status.nextIdx).toBe(3);

      // Countdown to Asr (15:45) is 1h 45m
      expect(status.h).toBe(1);
      expect(status.m).toBe(45);
    });

    it('wraps around to Fajr when time is after Isha', () => {
      // Set system time to 21:00 (9:00 PM)
      const mockDate = new Date();
      mockDate.setHours(21, 0, 0, 0);
      jest.setSystemTime(mockDate);

      const times = {
        fajr: '05:00',
        sunrise: '06:15',
        dhuhr: '12:30',
        asr: '15:45',
        maghrib: '18:20',
        isha: '19:50',
      };

      const status = getPrayerStatus(times);
      
      // At 21:00, Isha (index 5 in 6-key array) is current, Fajr (index 0) is next
      expect(status.currentIdx).toBe(5);
      expect(status.nextIdx).toBe(0);

      // Countdown to Fajr (05:00 tomorrow) is 8 hours
      expect(status.h).toBe(8);
      expect(status.m).toBe(0);
    });
  });
});
