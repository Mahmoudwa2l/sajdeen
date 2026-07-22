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

export const translateSource = (source, isArabic) => {
  if (!source || !isArabic) return source;
  
  let translated = String(source);
  const mappings = {
    'Muslim': 'مسلم',
    'Al-Bukhari': 'البخاري',
    'Abu Dawud': 'أبو داود',
    'At-Tirmidhi': 'الترمذي',
    'Ibn Majah': 'ابن ماجه',
    "An-Nasa'i": 'النسائي',
    'Ahmad': 'أحمد',
    'Ibn Hibban': 'ابن حبان',
    'Al-Muwatta': 'الموطأ',
    'Ibn As-Sunni': 'ابن السني',
    'Quran': 'القرآن',
  };

  Object.keys(mappings).forEach(key => {
    translated = translated.replace(new RegExp(key, 'gi'), mappings[key]);
  });

  return formatNumber(translated, isArabic);
};
