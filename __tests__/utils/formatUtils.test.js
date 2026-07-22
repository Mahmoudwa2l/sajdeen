import { formatNumber } from '../../src/utils/formatUtils';

describe('formatUtils', () => {
  describe('formatNumber', () => {
    it('returns the same string when isArabic is false', () => {
      expect(formatNumber('12345', false)).toBe('12345');
      expect(formatNumber(67890, false)).toBe('67890');
    });

    it('converts western numerals to eastern arabic numerals when isArabic is true', () => {
      expect(formatNumber('12345', true)).toBe('١٢٣٤٥');
      expect(formatNumber(67890, true)).toBe('٦٧٨٩٠');
      expect(formatNumber('0123456789', true)).toBe('٠١٢٣٤٥٦٧٨٩');
    });

    it('handles mixed strings correctly when isArabic is true', () => {
      expect(formatNumber('Verses 1 to 5', true)).toBe('Verses ١ to ٥');
    });
  });
});
