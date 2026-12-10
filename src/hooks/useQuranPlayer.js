/**
 * useQuranPlayer.js
 * Single playback owner for Quran audio.
 *
 * SurahAudioPlayer is mounted once under QuranPlayerProvider.
 * This hook is the only API screens use for load, play, pause, seek,
 * next ayah, next surah, stop, reciter, and timestamps.
 * It does not build a per-ayah TrackPlayer queue.
 */
import { useCallback, useRef, useState } from 'react';

const EMPTY_SESSION = {
  surahNumber: null,
  surahName: '',
  surahNameArabic: '',
  reciterSlug: 'ar.alafasy',
  reciterName: 'Mishary Rashid Alafasy',
  verses: [],
  allChapters: [],
};

const useQuranPlayer = () => {
  const playerRef = useRef(null);
  const sessionRef = useRef(EMPTY_SESSION);
  const onSelectSurahRef = useRef(null);

  const [session, setSession] = useState(EMPTY_SESSION);
  const [fullPlayerVisible, setFullPlayerVisible] = useState(false);
  const [timestamps, setTimestamps] = useState([]);
  const [activeAyah, setActiveAyah] = useState(null);
  const [pendingNavigate, setPendingNavigate] = useState(null);

  const updateSession = useCallback((patch) => {
    if (!patch) return sessionRef.current;
    const next = { ...sessionRef.current, ...patch };
    sessionRef.current = next;
    setSession(next);
    return next;
  }, []);

  const setOnSelectSurah = useCallback((handler) => {
    onSelectSurahRef.current = typeof handler === 'function' ? handler : null;
  }, []);

  const handleSelectSurah = useCallback((surahNumber) => {
    if (typeof onSelectSurahRef.current === 'function') {
      onSelectSurahRef.current(surahNumber);
      return;
    }
    if (surahNumber) {
      setPendingNavigate({ surahNumber });
    }
  }, []);

  const notePlaybackSurah = useCallback((surahNumber) => {
    const parsed = Number(surahNumber);
    const current = sessionRef.current;
    if (!parsed || current.surahNumber === parsed) return current;
    const next = {
      ...current,
      surahNumber: parsed,
      surahName: '',
      surahNameArabic: '',
      verses: [],
    };
    sessionRef.current = next;
    setSession(next);
    return next;
  }, []);

  const openFullPlayer = useCallback(() => {
    setFullPlayerVisible(true);
  }, []);

  const closeFullPlayer = useCallback(() => {
    setFullPlayerVisible(false);
  }, []);

  const bindPlayer = useCallback((node) => {
    playerRef.current = node;
  }, []);

  const playFromAyah = useCallback(async (ayahNumber, surahNumber, patch) => {
    if (patch) {
      const next = {
        ...sessionRef.current,
        ...patch,
        surahNumber: surahNumber ?? patch.surahNumber ?? sessionRef.current.surahNumber,
      };
      sessionRef.current = next;
      setSession(next);
    }
    const api = playerRef.current;
    if (api?.playFromAyah) {
      await api.playFromAyah(ayahNumber, surahNumber);
    }
  }, []);

  const playSurah = useCallback((surahNumber, patch) => {
    if (patch || surahNumber) {
      const next = {
        ...sessionRef.current,
        ...(patch || {}),
        surahNumber: surahNumber ?? patch?.surahNumber ?? sessionRef.current.surahNumber,
      };
      sessionRef.current = next;
      setSession(next);
    }
    playerRef.current?.playSurah?.(surahNumber);
  }, []);

  const skipNextAyah = useCallback(() => {
    playerRef.current?.skipNextAyah?.();
  }, []);

  const skipPrevAyah = useCallback(() => {
    playerRef.current?.skipPrevAyah?.();
  }, []);

  const skipNextSurah = useCallback(() => {
    playerRef.current?.skipNextSurah?.();
  }, []);

  const skipPrevSurah = useCallback(() => {
    playerRef.current?.skipPrevSurah?.();
  }, []);

  const togglePlay = useCallback(async () => {
    if (playerRef.current?.togglePlay) {
      await playerRef.current.togglePlay();
    }
  }, []);

  const seekTo = useCallback(async (seconds) => {
    if (playerRef.current?.seekTo) {
      await playerRef.current.seekTo(seconds);
    }
  }, []);

  const stop = useCallback(async () => {
    if (playerRef.current?.stop) {
      await playerRef.current.stop();
    }
  }, []);

  const applyPlaybackSettings = useCallback((settings) => {
    playerRef.current?.applyPlaybackSettings?.(settings);
  }, []);

  return {
    session,
    sessionRef,
    updateSession,
    notePlaybackSurah,
    setOnSelectSurah,
    handleSelectSurah,
    fullPlayerVisible,
    openFullPlayer,
    closeFullPlayer,
    bindPlayer,
    timestamps,
    setTimestamps,
    activeAyah,
    setActiveAyah,
    pendingNavigate,
    setPendingNavigate,
    playFromAyah,
    playSurah,
    skipNextAyah,
    skipPrevAyah,
    skipNextSurah,
    skipPrevSurah,
    togglePlay,
    seekTo,
    stop,
    applyPlaybackSettings,
  };
};

export default useQuranPlayer;
