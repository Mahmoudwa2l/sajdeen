/**
 * juzData.js
 * 
 * Complete Juz (part) → Surah mapping for all 30 Juz of the Quran.
 * Each Juz entry lists the surahs it contains and where it starts.
 * A single surah can span multiple Juz.
 */

const juzData = [
  { juz: 1,  name: 'Alif Lam Mim',        arabicName: 'الٓمٓ',             surahs: [1, 2],         startSurah: 1,  startAyah: 1   },
  { juz: 2,  name: 'Sayaqool',             arabicName: 'سَيَقُولُ',         surahs: [2],            startSurah: 2,  startAyah: 142 },
  { juz: 3,  name: 'Tilka ar-Rusul',       arabicName: 'تِلْكَ الرُّسُلُ',  surahs: [2, 3],         startSurah: 2,  startAyah: 253 },
  { juz: 4,  name: 'Lan Tanaloo',          arabicName: 'لَن تَنَالُوا',     surahs: [3, 4],         startSurah: 3,  startAyah: 93  },
  { juz: 5,  name: 'Wal Muhsanat',         arabicName: 'وَالْمُحْصَنَاتُ',  surahs: [4],            startSurah: 4,  startAyah: 24  },
  { juz: 6,  name: 'La Yuhibbu Allah',     arabicName: 'لَا يُحِبُّ اللَّهُ', surahs: [4, 5],       startSurah: 4,  startAyah: 148 },
  { juz: 7,  name: 'Wa Idha Samiu',        arabicName: 'وَإِذَا سَمِعُوا',  surahs: [5, 6],         startSurah: 5,  startAyah: 83  },
  { juz: 8,  name: 'Wa Law Annana',        arabicName: 'وَلَوْ أَنَّنَا',   surahs: [6, 7],         startSurah: 6,  startAyah: 111 },
  { juz: 9,  name: 'Qal al-Mala',          arabicName: 'قَالَ الْمَلَأُ',   surahs: [7, 8],         startSurah: 7,  startAyah: 88  },
  { juz: 10, name: "Wa A'lamu",            arabicName: 'وَاعْلَمُوا',       surahs: [8, 9],         startSurah: 8,  startAyah: 41  },
  { juz: 11, name: "Ya'tadhiruna",         arabicName: 'يَعْتَذِرُونَ',     surahs: [9, 10, 11],    startSurah: 9,  startAyah: 94  },
  { juz: 12, name: 'Wa Ma min Dabbah',     arabicName: 'وَمَا مِن دَابَّةٍ', surahs: [11, 12],      startSurah: 11, startAyah: 6   },
  { juz: 13, name: 'Wa Ma Ubarriu',        arabicName: 'وَمَا أُبَرِّئُ',   surahs: [12, 13, 14],   startSurah: 12, startAyah: 53  },
  { juz: 14, name: 'Rubama',               arabicName: 'رُبَمَا',           surahs: [15, 16],       startSurah: 15, startAyah: 1   },
  { juz: 15, name: 'Subhan alladhi',       arabicName: 'سُبْحَانَ الَّذِي', surahs: [17, 18],       startSurah: 17, startAyah: 1   },
  { juz: 16, name: 'Qal Alam',             arabicName: 'قَالَ أَلَمْ',      surahs: [18, 19, 20],   startSurah: 18, startAyah: 75  },
  { juz: 17, name: 'Iqtaraba',             arabicName: 'اقْتَرَبَ',         surahs: [21, 22],       startSurah: 21, startAyah: 1   },
  { juz: 18, name: 'Qad Aflaha',           arabicName: 'قَدْ أَفْلَحَ',     surahs: [23, 24, 25],   startSurah: 23, startAyah: 1   },
  { juz: 19, name: 'Wa Qal alladhina',     arabicName: 'وَقَالَ الَّذِينَ', surahs: [25, 26, 27],   startSurah: 25, startAyah: 21  },
  { juz: 20, name: 'Amman Khalaqa',        arabicName: 'أَمَّنْ خَلَقَ',    surahs: [27, 28, 29],   startSurah: 27, startAyah: 56  },
  { juz: 21, name: 'Utlu ma Uhiya',        arabicName: 'اتْلُ مَا أُوحِيَ', surahs: [29, 30, 31, 32, 33], startSurah: 29, startAyah: 46 },
  { juz: 22, name: 'Wa man Yaqnut',        arabicName: 'وَمَن يَقْنُتْ',   surahs: [33, 34, 35, 36], startSurah: 33, startAyah: 31 },
  { juz: 23, name: 'Wa Mali',              arabicName: 'وَمَا لِيَ',        surahs: [36, 37, 38, 39], startSurah: 36, startAyah: 28 },
  { juz: 24, name: 'Fa man Azlamu',        arabicName: 'فَمَنْ أَظْلَمُ',   surahs: [39, 40, 41],   startSurah: 39, startAyah: 32  },
  { juz: 25, name: 'Ilayhi Yuraddu',       arabicName: 'إِلَيْهِ يُرَدُّ',  surahs: [41, 42, 43, 44, 45], startSurah: 41, startAyah: 47 },
  { juz: 26, name: 'Ha Mim',               arabicName: 'حم',                surahs: [46, 47, 48, 49, 50, 51], startSurah: 46, startAyah: 1 },
  { juz: 27, name: 'Qala Fama Khatbukum',  arabicName: 'قَالَ فَمَا خَطْبُكُمْ', surahs: [51, 52, 53, 54, 55, 56, 57], startSurah: 51, startAyah: 31 },
  { juz: 28, name: 'Qad Sami Allah',       arabicName: 'قَدْ سَمِعَ اللَّهُ', surahs: [58, 59, 60, 61, 62, 63, 64, 65, 66], startSurah: 58, startAyah: 1 },
  { juz: 29, name: 'Tabaraka alladhi',     arabicName: 'تَبَارَكَ الَّذِي', surahs: [67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77], startSurah: 67, startAyah: 1 },
  { juz: 30, name: "Amma Yatasa'alun",     arabicName: 'عَمَّ يَتَسَاءَلُونَ', surahs: [78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114], startSurah: 78, startAyah: 1 },
];

export default juzData;
