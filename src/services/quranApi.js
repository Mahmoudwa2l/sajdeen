/**
 * quranApi.js — Service layer for Quran data + audio
 *
 * Text/Translation/Transliteration: api.alquran.cloud  (reliable, correct fields)
 * Chapters metadata:                api.qurancdn.com   (full name/type data)
 * Audio CDN:                        cdn.islamic.network (slug-based, known working)
 */

const QDC_BASE  = 'https://api.qurancdn.com/api/qdc';
const ALQ_BASE  = 'https://api.alquran.cloud/v1';
const AUDIO_CDN = 'https://cdn.islamic.network/quran/audio/128';

// ─────────────────────────────────────────────
// Default reciter
// ─────────────────────────────────────────────
export const DEFAULT_RECITER = { id: 'ar.alafasy', name: 'Mishary Rashid Alafasy' };

/**
 * Build a per-ayah MP3 URL.
 * @param {string} slug   e.g. "ar.alafasy"
 * @param {number} globalAyahNumber  1-based sequential index across entire Quran (1-6236)
 */
export const buildAudioUrl = (slug, globalAyahNumber) =>
  `${AUDIO_CDN}/${slug}/${globalAyahNumber}.mp3`;

// ─────────────────────────────────────────────
// Chapters — QDC (best metadata)
// ─────────────────────────────────────────────
/**
 * Fetch all 114 chapter metadata objects.
 * @returns {Promise<Array>}
 */
export const fetchChapters = async () => {
  const res = await fetch(`${QDC_BASE}/chapters?language=en`);
  if (!res.ok) throw new Error(`chapters HTTP ${res.status}`);
  const json = await res.json();
  return json?.chapters ?? [];
};

// ─────────────────────────────────────────────
// Verses — AlQuran.cloud (clean field names)
// ─────────────────────────────────────────────
/**
 * Fetch all verses for a chapter.
 * Returns array of: { number, globalNumber, arabic, transliteration, translation, audioUrl }
 *
 * @param {number} surahId            1–114
 * @param {string} reciterSlug        AlQuran.cloud edition key, e.g. "ar.alafasy"
 * @param {string} translationEdition AlQuran.cloud translation edition, e.g. "en.sahih"
 */
export const fetchVerses = async (
  surahId,
  reciterSlug = 'ar.alafasy',
  translationEdition = 'en.sahih',
  showTajweed = false
) => {
  // Fetch arabic text + transliteration + selected translation in one request
  const arabicEdition = showTajweed ? 'quran-tajweed' : 'quran-simple';
  const editionParam = `${arabicEdition},en.transliteration,${translationEdition}`;
  const res = await fetch(`${ALQ_BASE}/surah/${surahId}/editions/${editionParam}`);
  if (!res.ok) throw new Error(`verses HTTP ${res.status}`);
  const json = await res.json();

  if (json?.code !== 200 || !Array.isArray(json?.data) || json.data.length < 3) {
    throw new Error('Unexpected verses response format');
  }

  const arabicAyahs       = json.data?.[0]?.ayahs ?? [];
  const translitAyahs     = json.data?.[1]?.ayahs ?? [];
  const translationAyahs  = json.data?.[2]?.ayahs ?? [];

  return arabicAyahs.map((ayah, idx) => {
    let text = ayah?.text ?? '';
    let translit = translitAyahs[idx]?.text ?? '';
    
    // If it's the first ayah and not Surah Al-Fatiha (1) or At-Tawbah (9), 
    // AlQuran.cloud typically prepends the Bismillah. Let's strip it.
    if (idx === 0 && Number(surahId) !== 1 && Number(surahId) !== 9) {
      const BISMILLAH_AR = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ';
      if (text.startsWith(BISMILLAH_AR)) {
        text = text.substring(BISMILLAH_AR.length);
      }

      const BISMILLAH_EN = 'Bismi Allahi alrrahmani alrrahreemi ';
      if (translit.startsWith(BISMILLAH_EN)) {
        translit = translit.substring(BISMILLAH_EN.length);
      }
    }

    return {
      number: ayah?.numberInSurah,       // local ayah number in this surah (1-based)
      globalNumber: ayah?.number,        // global sequential number 1-6236
      arabic: text,
      transliteration: translit,
      translation: translationAyahs[idx]?.text ?? '',
      audioUrl: buildAudioUrl(reciterSlug, ayah?.number),
      juz: ayah?.juz,
      sajda: !!ayah?.sajda,
      page: ayah?.page,
    };
  });
};

// ─────────────────────────────────────────────
// Reciters — AlQuran.cloud audio editions
// ─────────────────────────────────────────────
/**
 * Fetch list of audio reciters/editions from AlQuran.cloud.
 * Returns array of { identifier, englishName, language, ... }
 * @returns {Promise<Array>}
 */
export const fetchReciters = async () => {
  const res = await fetch(`${ALQ_BASE}/edition/format/audio`);
  if (!res.ok) throw new Error(`reciters HTTP ${res.status}`);
  const json = await res.json();
  return json?.data ?? [];
};

// ─────────────────────────────────────────────
// Mushaf Pages — QDC (for positional highlighting)
// ─────────────────────────────────────────────
/**
 * Fetch verses with words positional data for a specific Mushaf page.
 * @param {number} pageNumber 1-604
 * @returns {Promise<Array>} Array of verses with word arrays containing positions
 */
export const fetchPageVersesPositions = async (pageNumber) => {
  const res = await fetch(`${QDC_BASE}/verses/by_page/${pageNumber}?words=true&word_fields=position,text_uthmani`);
  if (!res.ok) throw new Error(`page HTTP ${res.status}`);
  const json = await res.json();
  return json?.verses ?? [];
};

// ─────────────────────────────────────────────
// Tafseer — AlQuran.cloud (Ibn Kathir)
// ─────────────────────────────────────────────
/**
 * Fetch tafseer for a specific ayah.
 * Uses Ibn Kathir (English) as primary, falls back to Jalalayn.
 * @param {number} surahId   1–114
 * @param {number} ayahNum   Ayah number within surah
 * @param {string} lang      'en' or 'ar'
 * @returns {Promise<{ text: string, source: string }>}
 */
export const fetchTafseer = async (surahId, ayahNum, lang = 'en') => {
  const edition = lang === 'ar' ? 'ar.muyassar' : 'en.sahih';

  try {
    const res = await fetch(
      `${ALQ_BASE}/ayah/${surahId}:${ayahNum}/${edition}`
    );
    if (!res.ok) throw new Error(`tafseer HTTP ${res.status}`);
    const json = await res.json();

    const text = json.data?.text || '';
    const source = lang === 'ar' ? 'التفسير الميسر' : 'Sahih International';

    return { text, source };
  } catch (e) {
    console.warn('[fetchTafseer] error:', e.message);
    return { text: '', source: '' };
  }
};
