/**
 * mushafTextService.js
 * Loads Uthmanic text per Mushaf page from the bundled offline JSON.
 *
 * The data file uses a compact array format to save ~3.5 MB:
 *   [text, isAyahEnd(0|1), ayahNum, surahNum]
 */
// import mushafPagesMin from '../data/mushaf_pages_min.json';

/**
 * Returns structured word list for a given page number.
 * Shape: Array<{ text: string, isAyahEnd: boolean, ayahNum: number, surahNum: number }>
 */
export function fetchPageText(pageNumber) {
  // const compact = mushafPagesMin[String(pageNumber)];
  const compact = null; // Removed temporarily to save storage
  if (!compact) return Promise.resolve([]);
  // Hydrate compact arrays → original object shape
  const words = compact.map(w => ({
    text: w[0],
    isAyahEnd: w[1] === 1,
    ayahNum: w[2],
    surahNum: w[3],
  }));
  return Promise.resolve(words);
}

/**
 * Pre-warm adjacent pages.
 * Since we are fully offline, this is a no-op.
 */
export function prefetchPages(pageNumber, count = 2) {
  // No-op
}

/**
 * Clear all cached mushaf text.
 * No-op since we are fully offline.
 */
export async function clearMushafCache() {
  // No-op
}
