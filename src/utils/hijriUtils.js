export const toHijri = (date) => {
  const gY = date.getFullYear();
  const gM = date.getMonth() + 1;
  const gD = date.getDate();

  const jd =
    Math.floor((1461 * (gY + 4800 + Math.floor((gM - 14) / 12))) / 4) +
    Math.floor((367 * (gM - 2 - 12 * Math.floor((gM - 14) / 12))) / 12) -
    Math.floor((3 * Math.floor((gY + 4900 + Math.floor((gM - 14) / 12)) / 100)) / 4) +
    gD - 32075;

  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;

  const hMonth = Math.floor((24 * l3) / 709);
  const hDay = l3 - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;

  return { year: hYear, month: hMonth, day: hDay };
};

export const HIJRI_MONTHS = [
  { en: 'Muharram',    ar: 'مُحَرَّم',    id: 'muharram' },
  { en: "Safar",       ar: 'صَفَر',        id: 'safar' },
  { en: 'Rabi al-Awwal', ar: 'رَبِيعُ الأَوَّل', id: 'rabi1' },
  { en: 'Rabi al-Thani', ar: 'رَبِيعُ الثَّانِي', id: 'rabi2' },
  { en: 'Jumada al-Awwal', ar: 'جُمَادَى الأُولَى', id: 'jumada1' },
  { en: 'Jumada al-Thani', ar: 'جُمَادَى الآخِرَة', id: 'jumada2' },
  { en: 'Rajab',       ar: 'رَجَب',        id: 'rajab' },
  { en: "Sha'ban",     ar: 'شَعْبَان',     id: 'shaban' },
  { en: 'Ramadan',     ar: 'رَمَضَان',     id: 'ramadan' },
  { en: 'Shawwal',     ar: 'شَوَّال',      id: 'shawwal' },
  { en: "Dhu al-Qa'dah", ar: 'ذُو الْقَعْدَة', id: 'dhulqada' },
  { en: 'Dhu al-Hijjah', ar: 'ذُو الْحِجَّة', id: 'dhulhijjah' },
];
