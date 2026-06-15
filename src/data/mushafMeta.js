/**
 * mushafMeta.js
 * Complete lookup table for all 114 Surahs:
 * - page:        Mushaf page where this Surah begins (Hafs, standard 604-page Mushaf)
 * - nameAr:      Arabic name for the Surah banner
 * - isMakki:     Makkian (true) or Medinan (false)
 * - ayahCount:   Number of ayahs in this Surah
 * - showBasmala: Whether Basmala should be shown (false only for Surah 9 - At-Tawbah)
 */

export const SURAH_META = {
  1:   { page: 1,   nameAr: 'سُورَةُ ٱلْفَاتِحَة',      isMakki: true,  ayahCount: 7,   showBasmala: false },
  2:   { page: 2,   nameAr: 'سُورَةُ ٱلْبَقَرَة',       isMakki: false, ayahCount: 286, showBasmala: true  },
  3:   { page: 50,  nameAr: 'سُورَةُ آلِ عِمْرَان',     isMakki: false, ayahCount: 200, showBasmala: true  },
  4:   { page: 77,  nameAr: 'سُورَةُ ٱلنِّسَاء',        isMakki: false, ayahCount: 176, showBasmala: true  },
  5:   { page: 106, nameAr: 'سُورَةُ ٱلْمَائِدَة',      isMakki: false, ayahCount: 120, showBasmala: true  },
  6:   { page: 128, nameAr: 'سُورَةُ ٱلْأَنْعَام',      isMakki: true,  ayahCount: 165, showBasmala: true  },
  7:   { page: 151, nameAr: 'سُورَةُ ٱلْأَعْرَاف',      isMakki: true,  ayahCount: 206, showBasmala: true  },
  8:   { page: 177, nameAr: 'سُورَةُ ٱلْأَنفَال',       isMakki: false, ayahCount: 75,  showBasmala: true  },
  9:   { page: 187, nameAr: 'سُورَةُ ٱلتَّوْبَة',       isMakki: false, ayahCount: 129, showBasmala: false },
  10:  { page: 208, nameAr: 'سُورَةُ يُونُس',           isMakki: true,  ayahCount: 109, showBasmala: true  },
  11:  { page: 221, nameAr: 'سُورَةُ هُود',              isMakki: true,  ayahCount: 123, showBasmala: true  },
  12:  { page: 235, nameAr: 'سُورَةُ يُوسُف',           isMakki: true,  ayahCount: 111, showBasmala: true  },
  13:  { page: 249, nameAr: 'سُورَةُ ٱلرَّعْد',         isMakki: false, ayahCount: 43,  showBasmala: true  },
  14:  { page: 255, nameAr: 'سُورَةُ إِبْرَاهِيم',      isMakki: true,  ayahCount: 52,  showBasmala: true  },
  15:  { page: 262, nameAr: 'سُورَةُ ٱلْحِجْر',         isMakki: true,  ayahCount: 99,  showBasmala: true  },
  16:  { page: 267, nameAr: 'سُورَةُ ٱلنَّحْل',         isMakki: true,  ayahCount: 128, showBasmala: true  },
  17:  { page: 282, nameAr: 'سُورَةُ ٱلْإِسْرَاء',      isMakki: true,  ayahCount: 111, showBasmala: true  },
  18:  { page: 293, nameAr: 'سُورَةُ ٱلْكَهْف',         isMakki: true,  ayahCount: 110, showBasmala: true  },
  19:  { page: 305, nameAr: 'سُورَةُ مَرْيَم',          isMakki: true,  ayahCount: 98,  showBasmala: true  },
  20:  { page: 312, nameAr: 'سُورَةُ طه',               isMakki: true,  ayahCount: 135, showBasmala: true  },
  21:  { page: 322, nameAr: 'سُورَةُ ٱلْأَنبِيَاء',     isMakki: true,  ayahCount: 112, showBasmala: true  },
  22:  { page: 332, nameAr: 'سُورَةُ ٱلْحَج',           isMakki: false, ayahCount: 78,  showBasmala: true  },
  23:  { page: 342, nameAr: 'سُورَةُ ٱلْمُؤْمِنُون',    isMakki: true,  ayahCount: 118, showBasmala: true  },
  24:  { page: 350, nameAr: 'سُورَةُ ٱلنُّور',          isMakki: false, ayahCount: 64,  showBasmala: true  },
  25:  { page: 359, nameAr: 'سُورَةُ ٱلْفُرْقَان',      isMakki: true,  ayahCount: 77,  showBasmala: true  },
  26:  { page: 367, nameAr: 'سُورَةُ ٱلشُّعَرَاء',      isMakki: true,  ayahCount: 227, showBasmala: true  },
  27:  { page: 377, nameAr: 'سُورَةُ ٱلنَّمْل',         isMakki: true,  ayahCount: 93,  showBasmala: true  },
  28:  { page: 385, nameAr: 'سُورَةُ ٱلْقَصَص',         isMakki: true,  ayahCount: 88,  showBasmala: true  },
  29:  { page: 396, nameAr: 'سُورَةُ ٱلْعَنكَبُوت',     isMakki: true,  ayahCount: 69,  showBasmala: true  },
  30:  { page: 404, nameAr: 'سُورَةُ ٱلرُّوم',          isMakki: true,  ayahCount: 60,  showBasmala: true  },
  31:  { page: 411, nameAr: 'سُورَةُ لُقْمَان',         isMakki: true,  ayahCount: 34,  showBasmala: true  },
  32:  { page: 415, nameAr: 'سُورَةُ ٱلسَّجْدَة',       isMakki: true,  ayahCount: 30,  showBasmala: true  },
  33:  { page: 418, nameAr: 'سُورَةُ ٱلْأَحْزَاب',      isMakki: false, ayahCount: 73,  showBasmala: true  },
  34:  { page: 428, nameAr: 'سُورَةُ سَبَإ',            isMakki: true,  ayahCount: 54,  showBasmala: true  },
  35:  { page: 434, nameAr: 'سُورَةُ فَاطِر',           isMakki: true,  ayahCount: 45,  showBasmala: true  },
  36:  { page: 440, nameAr: 'سُورَةُ يس',               isMakki: true,  ayahCount: 83,  showBasmala: true  },
  37:  { page: 446, nameAr: 'سُورَةُ ٱلصَّافَّات',      isMakki: true,  ayahCount: 182, showBasmala: true  },
  38:  { page: 453, nameAr: 'سُورَةُ ص',                isMakki: true,  ayahCount: 88,  showBasmala: true  },
  39:  { page: 458, nameAr: 'سُورَةُ ٱلزُّمَر',         isMakki: true,  ayahCount: 75,  showBasmala: true  },
  40:  { page: 467, nameAr: 'سُورَةُ غَافِر',           isMakki: true,  ayahCount: 85,  showBasmala: true  },
  41:  { page: 477, nameAr: 'سُورَةُ فُصِّلَت',         isMakki: true,  ayahCount: 54,  showBasmala: true  },
  42:  { page: 483, nameAr: 'سُورَةُ ٱلشُّورَىٰ',       isMakki: true,  ayahCount: 53,  showBasmala: true  },
  43:  { page: 489, nameAr: 'سُورَةُ ٱلزُّخْرُف',       isMakki: true,  ayahCount: 89,  showBasmala: true  },
  44:  { page: 496, nameAr: 'سُورَةُ ٱلدُّخَان',        isMakki: true,  ayahCount: 59,  showBasmala: true  },
  45:  { page: 499, nameAr: 'سُورَةُ ٱلْجَاثِيَة',      isMakki: true,  ayahCount: 37,  showBasmala: true  },
  46:  { page: 502, nameAr: 'سُورَةُ ٱلْأَحْقَاف',      isMakki: true,  ayahCount: 35,  showBasmala: true  },
  47:  { page: 507, nameAr: 'سُورَةُ مُحَمَّد',         isMakki: false, ayahCount: 38,  showBasmala: true  },
  48:  { page: 511, nameAr: 'سُورَةُ ٱلْفَتْح',         isMakki: false, ayahCount: 29,  showBasmala: true  },
  49:  { page: 515, nameAr: 'سُورَةُ ٱلْحُجُرَات',      isMakki: false, ayahCount: 18,  showBasmala: true  },
  50:  { page: 518, nameAr: 'سُورَةُ ق',                isMakki: true,  ayahCount: 45,  showBasmala: true  },
  51:  { page: 520, nameAr: 'سُورَةُ ٱلذَّارِيَات',     isMakki: true,  ayahCount: 60,  showBasmala: true  },
  52:  { page: 523, nameAr: 'سُورَةُ ٱلطُّور',          isMakki: true,  ayahCount: 49,  showBasmala: true  },
  53:  { page: 526, nameAr: 'سُورَةُ ٱلنَّجْم',         isMakki: true,  ayahCount: 62,  showBasmala: true  },
  54:  { page: 528, nameAr: 'سُورَةُ ٱلْقَمَر',         isMakki: true,  ayahCount: 55,  showBasmala: true  },
  55:  { page: 531, nameAr: 'سُورَةُ ٱلرَّحْمَٰن',      isMakki: false, ayahCount: 78,  showBasmala: true  },
  56:  { page: 534, nameAr: 'سُورَةُ ٱلْوَاقِعَة',      isMakki: true,  ayahCount: 96,  showBasmala: true  },
  57:  { page: 537, nameAr: 'سُورَةُ ٱلْحَدِيد',        isMakki: false, ayahCount: 29,  showBasmala: true  },
  58:  { page: 542, nameAr: 'سُورَةُ ٱلْمُجَادَلَة',    isMakki: false, ayahCount: 22,  showBasmala: true  },
  59:  { page: 545, nameAr: 'سُورَةُ ٱلْحَشْر',         isMakki: false, ayahCount: 24,  showBasmala: true  },
  60:  { page: 549, nameAr: 'سُورَةُ ٱلْمُمْتَحَنَة',   isMakki: false, ayahCount: 13,  showBasmala: true  },
  61:  { page: 551, nameAr: 'سُورَةُ ٱلصَّف',           isMakki: false, ayahCount: 14,  showBasmala: true  },
  62:  { page: 553, nameAr: 'سُورَةُ ٱلْجُمُعَة',       isMakki: false, ayahCount: 11,  showBasmala: true  },
  63:  { page: 554, nameAr: 'سُورَةُ ٱلْمُنَافِقُون',   isMakki: false, ayahCount: 11,  showBasmala: true  },
  64:  { page: 556, nameAr: 'سُورَةُ ٱلتَّغَابُن',      isMakki: false, ayahCount: 18,  showBasmala: true  },
  65:  { page: 558, nameAr: 'سُورَةُ ٱلطَّلَاق',        isMakki: false, ayahCount: 12,  showBasmala: true  },
  66:  { page: 560, nameAr: 'سُورَةُ ٱلتَّحْرِيم',      isMakki: false, ayahCount: 12,  showBasmala: true  },
  67:  { page: 562, nameAr: 'سُورَةُ ٱلْمُلْك',         isMakki: true,  ayahCount: 30,  showBasmala: true  },
  68:  { page: 564, nameAr: 'سُورَةُ ٱلْقَلَم',         isMakki: true,  ayahCount: 52,  showBasmala: true  },
  69:  { page: 566, nameAr: 'سُورَةُ ٱلْحَاقَّة',       isMakki: true,  ayahCount: 52,  showBasmala: true  },
  70:  { page: 568, nameAr: 'سُورَةُ ٱلْمَعَارِج',      isMakki: true,  ayahCount: 44,  showBasmala: true  },
  71:  { page: 570, nameAr: 'سُورَةُ نُوح',             isMakki: true,  ayahCount: 28,  showBasmala: true  },
  72:  { page: 572, nameAr: 'سُورَةُ ٱلْجِن',           isMakki: true,  ayahCount: 28,  showBasmala: true  },
  73:  { page: 574, nameAr: 'سُورَةُ ٱلْمُزَّمِّل',     isMakki: true,  ayahCount: 20,  showBasmala: true  },
  74:  { page: 575, nameAr: 'سُورَةُ ٱلْمُدَّثِّر',     isMakki: true,  ayahCount: 56,  showBasmala: true  },
  75:  { page: 577, nameAr: 'سُورَةُ ٱلْقِيَامَة',      isMakki: true,  ayahCount: 40,  showBasmala: true  },
  76:  { page: 578, nameAr: 'سُورَةُ ٱلْإِنسَان',       isMakki: false, ayahCount: 31,  showBasmala: true  },
  77:  { page: 580, nameAr: 'سُورَةُ ٱلْمُرْسَلَات',    isMakki: true,  ayahCount: 50,  showBasmala: true  },
  78:  { page: 582, nameAr: 'سُورَةُ ٱلنَّبَإ',         isMakki: true,  ayahCount: 40,  showBasmala: true  },
  79:  { page: 583, nameAr: 'سُورَةُ ٱلنَّازِعَات',     isMakki: true,  ayahCount: 46,  showBasmala: true  },
  80:  { page: 585, nameAr: 'سُورَةُ عَبَسَ',           isMakki: true,  ayahCount: 42,  showBasmala: true  },
  81:  { page: 586, nameAr: 'سُورَةُ ٱلتَّكْوِير',      isMakki: true,  ayahCount: 29,  showBasmala: true  },
  82:  { page: 587, nameAr: 'سُورَةُ ٱلْإِنفِطَار',     isMakki: true,  ayahCount: 19,  showBasmala: true  },
  83:  { page: 587, nameAr: 'سُورَةُ ٱلْمُطَفِّفِين',   isMakki: true,  ayahCount: 36,  showBasmala: true  },
  84:  { page: 589, nameAr: 'سُورَةُ ٱلْإِنشِقَاق',     isMakki: true,  ayahCount: 25,  showBasmala: true  },
  85:  { page: 590, nameAr: 'سُورَةُ ٱلْبُرُوج',        isMakki: true,  ayahCount: 22,  showBasmala: true  },
  86:  { page: 591, nameAr: 'سُورَةُ ٱلطَّارِق',        isMakki: true,  ayahCount: 17,  showBasmala: true  },
  87:  { page: 591, nameAr: 'سُورَةُ ٱلْأَعْلَى',       isMakki: true,  ayahCount: 19,  showBasmala: true  },
  88:  { page: 592, nameAr: 'سُورَةُ ٱلْغَاشِيَة',      isMakki: true,  ayahCount: 26,  showBasmala: true  },
  89:  { page: 593, nameAr: 'سُورَةُ ٱلْفَجْر',         isMakki: true,  ayahCount: 30,  showBasmala: true  },
  90:  { page: 594, nameAr: 'سُورَةُ ٱلْبَلَد',         isMakki: true,  ayahCount: 20,  showBasmala: true  },
  91:  { page: 595, nameAr: 'سُورَةُ ٱلشَّمْس',         isMakki: true,  ayahCount: 15,  showBasmala: true  },
  92:  { page: 595, nameAr: 'سُورَةُ ٱللَّيْل',         isMakki: true,  ayahCount: 21,  showBasmala: true  },
  93:  { page: 596, nameAr: 'سُورَةُ ٱلضُّحَىٰ',        isMakki: true,  ayahCount: 11,  showBasmala: true  },
  94:  { page: 596, nameAr: 'سُورَةُ ٱلشَّرْح',         isMakki: true,  ayahCount: 8,   showBasmala: true  },
  95:  { page: 597, nameAr: 'سُورَةُ ٱلتِّين',          isMakki: true,  ayahCount: 8,   showBasmala: true  },
  96:  { page: 597, nameAr: 'سُورَةُ ٱلْعَلَق',         isMakki: true,  ayahCount: 19,  showBasmala: true  },
  97:  { page: 598, nameAr: 'سُورَةُ ٱلْقَدْر',         isMakki: true,  ayahCount: 5,   showBasmala: true  },
  98:  { page: 598, nameAr: 'سُورَةُ ٱلْبَيِّنَة',      isMakki: false, ayahCount: 8,   showBasmala: true  },
  99:  { page: 599, nameAr: 'سُورَةُ ٱلزَّلْزَلَة',     isMakki: false, ayahCount: 8,   showBasmala: true  },
  100: { page: 599, nameAr: 'سُورَةُ ٱلْعَادِيَات',     isMakki: true,  ayahCount: 11,  showBasmala: true  },
  101: { page: 600, nameAr: 'سُورَةُ ٱلْقَارِعَة',      isMakki: true,  ayahCount: 11,  showBasmala: true  },
  102: { page: 600, nameAr: 'سُورَةُ ٱلتَّكَاثُر',      isMakki: true,  ayahCount: 8,   showBasmala: true  },
  103: { page: 601, nameAr: 'سُورَةُ ٱلْعَصْر',         isMakki: true,  ayahCount: 3,   showBasmala: true  },
  104: { page: 601, nameAr: 'سُورَةُ ٱلْهُمَزَة',       isMakki: true,  ayahCount: 9,   showBasmala: true  },
  105: { page: 601, nameAr: 'سُورَةُ ٱلْفِيل',          isMakki: true,  ayahCount: 5,   showBasmala: true  },
  106: { page: 602, nameAr: 'سُورَةُ قُرَيْش',          isMakki: true,  ayahCount: 4,   showBasmala: true  },
  107: { page: 602, nameAr: 'سُورَةُ ٱلْمَاعُون',       isMakki: true,  ayahCount: 7,   showBasmala: true  },
  108: { page: 602, nameAr: 'سُورَةُ ٱلْكَوْثَر',       isMakki: true,  ayahCount: 3,   showBasmala: true  },
  109: { page: 603, nameAr: 'سُورَةُ ٱلْكَافِرُون',     isMakki: true,  ayahCount: 6,   showBasmala: true  },
  110: { page: 603, nameAr: 'سُورَةُ ٱلنَّصْر',         isMakki: false, ayahCount: 3,   showBasmala: true  },
  111: { page: 603, nameAr: 'سُورَةُ ٱلْمَسَد',         isMakki: true,  ayahCount: 5,   showBasmala: true  },
  112: { page: 604, nameAr: 'سُورَةُ ٱلْإِخْلَاص',      isMakki: true,  ayahCount: 4,   showBasmala: true  },
  113: { page: 604, nameAr: 'سُورَةُ ٱلْفَلَق',         isMakki: true,  ayahCount: 5,   showBasmala: true  },
  114: { page: 604, nameAr: 'سُورَةُ ٱلنَّاس',          isMakki: true,  ayahCount: 6,   showBasmala: true  },
};

/** Build a reverse map: page → [surahNum, ...] */
const PAGE_TO_SURAHS = {};
for (const [num, meta] of Object.entries(SURAH_META)) {
  const p = meta.page;
  if (!PAGE_TO_SURAHS[p]) PAGE_TO_SURAHS[p] = [];
  PAGE_TO_SURAHS[p].push(Number(num));
}

/**
 * Returns array of surah numbers that START on this page.
 * Usually 0 or 1, occasionally 2 for short surahs at the end.
 */
export function getSurahsStartingOnPage(page) {
  return PAGE_TO_SURAHS[page] || [];
}

/**
 * Returns the surah meta for the first surah starting on this page, or null.
 */
export function getFirstSurahOnPage(page) {
  const nums = PAGE_TO_SURAHS[page];
  if (!nums || nums.length === 0) return null;
  const first = nums[0];
  return { surahNum: first, ...SURAH_META[first] };
}
