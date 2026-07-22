/**
 * quranApi.js — Service layer for Quran data + audio
 *
 * Chapters metadata / Verses / Tafseer: api.qurancdn.com (QDC)
 * Audio CDN:                            everyayah.com
 */

const QDC_BASE = 'https://api.qurancdn.com/api/qdc';

// ─────────────────────────────────────────────
// Default reciter
// ─────────────────────────────────────────────
export const DEFAULT_RECITER = { id: 'ar.alafasy', name: 'Mishary Rashid Alafasy' };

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
const getEveryAyahFolder = (slug) => {
  const map = {
    'ar.alafasy': 'Alafasy_128kbps',
    'ar.abdurrahmaansudais': 'Abdurrahmaan_As-Sudais_192kbps',
    'ar.saoodshuraym': 'Saood_ash-Shuraym_128kbps',
    'ar.minshawi': 'Minshawy_Murattal_128kbps',
    'ar.minshawimujawwad': 'Minshawy_Mujawwad_192kbps',
    'ar.husary': 'Husary_128kbps',
    'ar.husarymujawwad': 'Husary_Mujawwad_128kbps',
    'ar.abdulbasitmurattal': 'Abdul_Basit_Murattal_192kbps',
    'ar.abdulsamad': 'Abdul_Basit_Mujawwad_128kbps',
    'ar.ahmedajamy': 'Ahmed_ibn_Ali_al-Ajamy_128kbps',
    'ar.mahermuaiqly': 'MaherAlMuaiqly128kbps',
    'ar.hanirifai': 'Hani_Rifai_192kbps',
    'ar.abdullahbasfar': 'Abdullah_Basfar_192kbps',
    'ar.muhammadayyoub': 'Muhammad_Ayyoub_128kbps',
    'ar.shaatree': 'Abu_Bakr_Ash-Shaatree_128kbps',
    'ar.hudhaify': 'Hudhaify_128kbps',
    'ar.aymanswoaid': 'Ayman_Sowaid_64kbps',
  };
  return map[slug] || 'Alafasy_128kbps';
};

export const fetchVerses = async (
  surahId,
  reciterSlug = 'ar.alafasy',
  translationEdition = 'en.sahih',
  showTajweed = false
) => {
  // We use QDC API (api.qurancdn.com) as primary because it is more reliable and not blocked.
  // Resource ID 20 is Saheeh International, ID 57 is Transliteration.
  const translationIds = '20,57';
  const url = `${QDC_BASE}/verses/by_chapter/${surahId}?translations=${translationIds}&fields=text_uthmani,text_uthmani_tajweed&per_page=300`;
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);
  
  let res;
  try {
    res = await fetch(url, { signal: controller.signal });
  } catch (err) {
    clearTimeout(timeoutId);
    throw new Error(`fetch timeout or network error: ${err.message}`);
  }
  clearTimeout(timeoutId);

  if (!res.ok) throw new Error(`verses HTTP ${res.status}`);
  const json = await res.json();

  if (!json?.verses || !Array.isArray(json.verses)) {
    throw new Error('Unexpected verses response format');
  }

  const audioFolder = getEveryAyahFolder(reciterSlug);

  return json.verses.map((ayah) => {
    // Select text based on tajweed toggle
    let text = (showTajweed && ayah.text_uthmani_tajweed) 
      ? ayah.text_uthmani_tajweed 
      : ayah.text_uthmani;
      
    // Extract translation and transliteration
    const transObj = ayah.translations?.find(t => t.resource_id === 20);
    const translitObj = ayah.translations?.find(t => t.resource_id === 57);
    
    let trans = transObj?.text ?? '';
    let translit = translitObj?.text ?? '';

    // Strip out footnote numbers and HTML brackets for cleaner text
    trans = trans.replace(/<sup[^>]*>.*?<\/sup>/g, '');
    trans = trans.replace(/\[\d+\]/g, '');

    const surahStr = String(surahId).padStart(3, '0');
    const ayahStr = String(ayah.verse_number).padStart(3, '0');
    const audioUrl = `https://everyayah.com/data/${audioFolder}/${surahStr}${ayahStr}.mp3`;

    return {
      number: ayah.verse_number,
      globalNumber: ayah.id,
      page: ayah.page_number,
      arabic: text.trim(),
      transliteration: translit.trim(),
      translation: trans.trim(),
      audioUrl,
    };
  });
};

// ─────────────────────────────────────────────
// Tafseer — QDC (Sahih International / al-Muyassar)
// ─────────────────────────────────────────────
export const fetchTafseer = async (surahId, ayahNum, lang = 'en') => {
  // Use Tafsir Ibn Kathir (English) ID: 169 or Sahih International ID: 20
  // QDC translation ID 171 is Tafseer al-Muyassar (Arabic)
  // We'll use 20 for English and 171 for Arabic to match the old behavior.
  const transId = lang === 'ar' ? 171 : 20;

  try {
    const res = await fetch(`${QDC_BASE}/verses/by_key/${surahId}:${ayahNum}?translations=${transId}`);
    if (!res.ok) throw new Error(`tafseer HTTP ${res.status}`);
    const json = await res.json();

    let text = json.verse?.translations?.[0]?.text || '';
    
    // Clean up HTML tags (like footnotes)
    text = text.replace(/<sup[^>]*>.*?<\/sup>/g, '');
    text = text.replace(/\[\d+\]/g, '');
    text = text.trim();

    const source = lang === 'ar' ? 'التفسير الميسر' : 'Sahih International';

    return { text, source };
  } catch (e) {
    console.warn('[fetchTafseer] error:', e.message);
    return { text: '', source: '' };
  }
};
