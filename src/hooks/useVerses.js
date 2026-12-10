/**
 * useVerses.js — Hook to load, cache, and expose verses for a given surah.
 * Uses AlQuran.cloud as primary source; falls back to local quranData.js.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchVerses } from '../services/quranApi';
import { getCachedVerses, setCachedVerses } from '../services/quranStorage';
import quranDataLocal from '../data/quranData';

const useVerses = (surahId, reciterSlug = 'ar.alafasy', showTajweed = false) => {
  const [verses, setVerses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Track current params to avoid stale-closure over-writing
  const currentKey = useRef('');

  const load = useCallback(async () => {
    if (!surahId) return;

    const cacheSlug = showTajweed ? `${reciterSlug}:tajweed` : reciterSlug;
    const key = `${surahId}:${cacheSlug}`;
    currentKey.current = key;

    setLoading(true);
    setError(null);

    try {
      // 1. Show cache instantly (with reciter-specific key)
      const cached = await getCachedVerses(surahId, cacheSlug);

      if (cached?.length && currentKey.current === key) {
        setVerses(cached);
        setLoading(false);
      }

      // 2. Fetch fresh from API
      const fresh = await fetchVerses(surahId, reciterSlug, 'en.sahih', showTajweed);
      if (fresh.length && currentKey.current === key) {
        setCachedVerses(surahId, cacheSlug, fresh);
        setVerses(fresh);
      }
    } catch (e) {
      console.warn('[useVerses] API error:', e.message);
      if (currentKey.current !== key) return;

      setError(e.message);

      // 3. Local static fallback (arabic text only, no audio)
      setVerses((currentVerses) => {
        if (currentVerses.length > 0) return currentVerses;
        const local = quranDataLocal[surahId];
        if (local?.ayahs?.length) {
          return local.ayahs.map((a) => ({
            number: a.number,
            globalNumber: null,
            arabic: a.arabic,
            transliteration: a.transliteration ?? '',
            translation: a.translation ?? '',
            audioUrl: null,
          }));
        }
        return currentVerses;
      });
    } finally {
      if (currentKey.current === key) setLoading(false);
    }
  }, [surahId, reciterSlug, showTajweed]);

  // Reset + reload when surah, reciter or tajweed changes
  useEffect(() => {
    setVerses([]);
    setError(null);
    load();
  }, [surahId, reciterSlug, showTajweed]);

  return { verses, loading, error, reload: load };
};

export default useVerses;
