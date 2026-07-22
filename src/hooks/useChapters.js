/**
 * useChapters.js — Hook that loads & caches the full 114-Surah list
 * Priority: cache → API → local fallback (surahs.js)
 */
import { useState, useEffect, useCallback, useMemo } from 'react';
import { fetchChapters } from '../services/quranApi';
import { getCachedChapters, setCachedChapters } from '../services/quranStorage';
import { surahs as localSurahs } from '../data/surahs';

/** Map a QDC chapter object to the shape the UI expects. */
const normaliseChapter = (ch) => ({
  number: ch.id,
  name: ch.name_simple,
  arabicName: ch.name_arabic,
  translationName: ch.translated_name?.name ?? '',
  ayahs: ch.verses_count,
  type: ch.revelation_place === 'makkah' ? 'Makkiyah' : 'Madaniyah',
  juz: null, // not returned by chapters endpoint; filled from local fallback if needed
  // keep raw for anything extra
  _raw: ch,
});

/** Merge API chapters with local fallback data (juz etc.) */
const mergeWithLocal = (apiChapters) => {
  return apiChapters.map((ch) => {
    const local = localSurahs.find((s) => s.number === ch.number);
    return local ? { ...ch, translationKey: local.translationKey, juz: local.juz ?? null } : ch;
  });
};

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

const useChapters = () => {
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // 1. Try cache
      const cached = await getCachedChapters();
      if (cached?.data?.length) {
        setChapters(cached.data);
        setLoading(false);

        // Skip API fetch if cache is fresh (< 24h old)
        if (cached.timestamp && (Date.now() - cached.timestamp) < CACHE_TTL_MS) {
          return;
        }
      }

      // 2. Fetch fresh (only if cache is stale or missing)
      const raw = await fetchChapters();
      if (raw.length) {
        const normalised = mergeWithLocal(raw.map(normaliseChapter));
        setChapters(normalised);
        setCachedChapters({ data: normalised, timestamp: Date.now() });
      }
    } catch (e) {
      console.warn('[useChapters] API error:', e.message);
      setError(e.message);

      // 3. Absolute fallback – local data (only if no data was loaded)
      setChapters((prev) => {
        if (prev && prev.length > 0) return prev;
        return localSurahs.map((s) => ({
          number: s.number,
          name: s.name,
          arabicName: s.arabicName,
          translationName: '',
          translationKey: s.translationKey,
          ayahs: s.ayahs,
          type: s.type,
          juz: null,
        }));
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    if (!search.trim()) return chapters;
    const q = search.trim().toLowerCase();
    return chapters.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.arabicName?.includes(q) ||
        c.translationName?.toLowerCase().includes(q) ||
        String(c.number).startsWith(q)
    );
  }, [chapters, search]);

  return { chapters: filtered, allChapters: chapters, loading, error, search, setSearch, reload: load };
};

export default useChapters;
