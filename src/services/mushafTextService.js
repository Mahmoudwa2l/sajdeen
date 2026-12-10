/**
 * mushafTextService.js
 * Loads Uthmanic text for a Mushaf page from Quran.com's public API.
 *
 * The bundled page file was removed to keep the app small, so pages are
 * fetched on demand and kept in memory for the session.
 *
 * Shape: Array<{ text: string, isAyahEnd: boolean, ayahNum: number, surahNum: number }>
 */

const QDC_PAGE = 'https://api.qurancdn.com/api/qdc/verses/by_page';
const pageCache = new Map();
const inflight = new Map();

function wordsFromVerses(verses) {
  const words = [];
  for (const verse of verses) {
    const [surahStr, ayahStr] = String(verse.verse_key || '').split(':');
    const surahNum = Number(surahStr);
    const ayahNum = Number(ayahStr);
    if (!surahNum || !ayahNum) continue;

    const verseWords = Array.isArray(verse.words) ? verse.words : [];
    if (verseWords.length) {
      for (const word of verseWords) {
        const isEnd = word.char_type_name === 'end';
        words.push({
          text: isEnd ? '' : (word.text_uthmani || word.text || ''),
          isAyahEnd: isEnd,
          ayahNum,
          surahNum,
        });
      }
      if (!verseWords.some((word) => word.char_type_name === 'end')) {
        words.push({ text: '', isAyahEnd: true, ayahNum, surahNum });
      }
    } else {
      const text = String(verse.text_uthmani || '').trim();
      text.split(/\s+/).filter(Boolean).forEach((token) => {
        words.push({ text: token, isAyahEnd: false, ayahNum, surahNum });
      });
      words.push({ text: '', isAyahEnd: true, ayahNum, surahNum });
    }
  }
  return words;
}

/**
 * Returns the word list for a Madani mushaf page (1–604).
 */
export function fetchPageText(pageNumber) {
  const page = Number(pageNumber);
  if (!page || page < 1 || page > 604) return Promise.resolve([]);
  if (pageCache.has(page)) return Promise.resolve(pageCache.get(page));
  if (inflight.has(page)) return inflight.get(page);

  const request = fetch(
    `${QDC_PAGE}/${page}?words=true&word_fields=text_uthmani&per_page=50`
  )
    .then((res) => {
      if (!res.ok) throw new Error(`page ${page} HTTP ${res.status}`);
      return res.json();
    })
    .then((json) => {
      const words = wordsFromVerses(json?.verses || []);
      if (!words.length) throw new Error(`page ${page} was empty`);
      pageCache.set(page, words);
      return words;
    })
    .finally(() => {
      inflight.delete(page);
    });

  inflight.set(page, request);
  return request;
}

/**
 * Warm nearby pages so a swipe does not wait on the network.
 */
export function prefetchPages(pageNumber, count = 2) {
  const page = Number(pageNumber);
  const span = Math.max(0, count);
  for (let next = page - span; next <= page + span; next += 1) {
    if (next >= 1 && next <= 604) {
      fetchPageText(next).catch(() => {});
    }
  }
}

export async function clearMushafCache() {
  pageCache.clear();
  inflight.clear();
}
