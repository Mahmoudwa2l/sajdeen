/**
 * Utility to convert numbers to Arabic (Eastern Arabic / Hindi) numerals
 * when the application language is set to Arabic.
 * 
 * @param {string|number} input - The string or number to convert 
 * @param {boolean} isArabic - Whether the current language is Arabic
 * @returns {string} - Converted string
 */
export const formatNumber = (input, isArabic) => {
  const str = String(input);
  if (!isArabic) return str;
  
  return str.replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
};
