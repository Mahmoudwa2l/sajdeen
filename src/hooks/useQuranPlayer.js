/**
 * useQuranPlayer.js — Audio player hook powered by expo-audio (New Engine)
 *
 * Features:
 *  - Native Background Audio with Lock Screen Controls (Spotify-style)
 *  - Play / Pause / Next / Previous Ayah
 *  - Auto-play next ayah
 *  - Loop single ayah or full surah
 *  - Playback speed
 *  - PRE-BUFFERING: caches next 3 ayahs for instant gapless playback
 */
import { useState, useRef, useCallback, useEffect } from 'react';
import { Image } from 'react-native';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

export const LOOP_MODE = {
  NONE: 'none',
  AYAH: 'ayah',
  SURAH: 'surah',
};

const PREFETCH_COUNT = 3;

const useQuranPlayer = () => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [positionMillis, setPositionMillis] = useState(0);
  const [durationMillis, setDurationMillis] = useState(0);
  const [loopMode, setLoopMode] = useState(LOOP_MODE.NONE);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [autoPlay, setAutoPlay] = useState(true);

  const versesRef = useRef([]);
  const activeIdxRef = useRef(null);
  const soundRef = useRef(null);
  const loopRef = useRef(loopMode);
  const autoPlayRef = useRef(autoPlay);
  const speedRef = useRef(playbackSpeed);
  const lastPosSecRef = useRef(null);

  /* Track playback status listener */
  const statusListenerRef = useRef(null);
  const shouldAutoPlayRef = useRef(false);

  /* Pre-buffer cache */
  const cacheRef = useRef({});

  const surahNameRef = useRef('');
  const reciterNameRef = useRef('');

  /* Keep refs in sync */
  useEffect(() => { loopRef.current = loopMode; }, [loopMode]);
  useEffect(() => { autoPlayRef.current = autoPlay; }, [autoPlay]);
  useEffect(() => { speedRef.current = playbackSpeed; }, [playbackSpeed]);

  /* Initialize audio mode for background playback (Spotify style) + cleanup on unmount */
  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      staysActiveInBackground: true,
      shouldDuckAudio: false,
      playThroughEarpieceAndroid: false,
    }).catch(() => {});

    return () => { _unloadCurrent(); _clearCache(); };
  }, []);

  /* ── Clear cache ── */
  const _clearCache = useCallback(() => {
    const cache = cacheRef.current;
    for (const key of Object.keys(cache)) {
      try { cache[key].remove(); } catch (e) {}
    }
    cacheRef.current = {};
  }, []);

  /* ── Unload current sound ── */
  const _unloadCurrent = useCallback(() => {
    lastPosSecRef.current = null;
    if (statusListenerRef.current) {
      statusListenerRef.current.remove();
      statusListenerRef.current = null;
    }
    if (soundRef.current) {
      try { soundRef.current.clearLockScreenControls(); } catch (e) {}
      try { soundRef.current.pause(); } catch (e) {}
      try { soundRef.current.remove(); } catch (e) {}
      soundRef.current = null;
    }
  }, []);

  /* ── Pre-fetch upcoming ayahs ── */
  const _prefetchAhead = useCallback((fromIndex) => {
    const verses = versesRef.current;
    for (let i = 1; i <= PREFETCH_COUNT; i++) {
      const idx = fromIndex + i;
      if (idx >= verses.length) break;
      if (cacheRef.current[idx]) continue;

      const verse = verses[idx];
      if (!verse?.audioUrl) continue;

      try {
        const player = createAudioPlayer(verse.audioUrl, { updateInterval: 500 });
        cacheRef.current[idx] = player;
      } catch (e) {}
    }
  }, []);

  /* ── Evict old cache entries ── */
  const _evictOldCache = useCallback((currentIdx) => {
    const cache = cacheRef.current;
    for (const key of Object.keys(cache)) {
      if (parseInt(key, 10) < currentIdx) {
        try { cache[key].remove(); } catch (e) {}
        delete cache[key];
      }
    }
  }, []);

  /* ── Internal: play by index ── */
  const _playIndex = useCallback(async (index) => {
    const verses = versesRef.current;
    if (!verses || index < 0 || index >= verses.length) return;

    const verse = verses[index];
    if (!verse?.audioUrl) return;

    /* Update state immediately */
    activeIdxRef.current = index;
    setActiveIndex(index);

    /* Unload previous */
    _unloadCurrent();
    
    setIsLoading(true);
    setIsPlaying(false);

    // Try to get player from cache
    let player = cacheRef.current[index];
    if (player) {
      delete cacheRef.current[index];
    } else {
      player = createAudioPlayer(verse.audioUrl, { updateInterval: 500 });
    }
    
    soundRef.current = player;
    
    // Set up Lock Screen Controls (Spotify/Podcast style)
    try {
      const ayahNumber = verse.number || verse.ayahNumber || index + 1;
      const titleText = surahNameRef.current
        ? `${surahNameRef.current} • Ayah ${ayahNumber}`
        : `Ayah ${ayahNumber}`;
      const artistText = reciterNameRef.current || 'Sajdeen Quran';

      player.setActiveForLockScreen(true, {
        title: titleText,
        artist: artistText,
        albumTitle: 'The Holy Quran',
        artworkUrl: Image.resolveAssetSource(require('../../assets/icon.png')).uri,
      });
    } catch(e) {}
    
    try {
      player.playbackRate = speedRef.current;
    } catch(e) {}

    // Set intent to auto-play once loaded
    shouldAutoPlayRef.current = true;

    // Listen to status updates natively
    statusListenerRef.current = player.addListener('playbackStatusUpdate', (status) => {
      if (!status.isLoaded) {
        setIsLoading(status.isBuffering || false);
        return;
      }

      if (shouldAutoPlayRef.current && !status.playing) {
        try {
          player.play();
        } catch(e) {}
      } else if (status.playing) {
        shouldAutoPlayRef.current = false;
      }

      setIsPlaying(status.playing);
      setIsLoading(status.isBuffering || false);

      if (status.duration && status.duration > 0) {
        const curSec = Math.floor(status.currentTime || 0);
        if (curSec !== lastPosSecRef.current) {
          lastPosSecRef.current = curSec;
          setPositionMillis(Math.floor((status.currentTime || 0) * 1000));
        }
        const durMillis = Math.floor(status.duration * 1000);
        setDurationMillis((prev) => (prev !== durMillis ? durMillis : prev));
      }

      if (status.didJustFinish && !status.loop) {
        const currentIdx = activeIdxRef.current ?? 0;
        const total = versesRef.current.length;
        const loop = loopRef.current;
        const auto = autoPlayRef.current;

        if (loop === LOOP_MODE.AYAH) {
          player.seekTo(0);
          player.play();
        } else if (loop === LOOP_MODE.SURAH) {
          _playIndex((currentIdx + 1) % total);
        } else if (auto && currentIdx + 1 < total) {
          _playIndex(currentIdx + 1);
        } else {
          setActiveIndex(null);
          activeIdxRef.current = null;
          setIsPlaying(false);
          setPositionMillis(0);
        }
      }
    });

    try {
      player.play();
      setIsLoading(false);
      setIsPlaying(true);
    } catch(e) {
      setIsLoading(true);
      setIsPlaying(false);
    }

    _prefetchAhead(index);
    _evictOldCache(index);

  }, [_unloadCurrent, _prefetchAhead, _evictOldCache]);

  /* ══════ Public API ══════ */

  const setSurahVerses = useCallback((verses, meta = {}) => {
    versesRef.current = verses ?? [];
    if (meta.surahName) surahNameRef.current = meta.surahName;
    if (meta.reciterName) reciterNameRef.current = meta.reciterName;
    _clearCache();
  }, [_clearCache]);

  const togglePlay = useCallback(() => {
    if (!soundRef.current) return;
    try {
      if (soundRef.current.playing || shouldAutoPlayRef.current) {
        soundRef.current.pause();
        shouldAutoPlayRef.current = false;
        setIsPlaying(false);
      } else {
        shouldAutoPlayRef.current = true;
        soundRef.current.play();
        setIsPlaying(true);
      }
    } catch (e) {}
  }, []);

  const playAyah = useCallback((index) => {
    if (activeIdxRef.current === index && soundRef.current) {
      togglePlay();
    } else {
      _playIndex(index);
    }
  }, [_playIndex, togglePlay]);

  const playNext = useCallback(() => {
    const cur = activeIdxRef.current ?? 0;
    if (cur + 1 < versesRef.current.length) _playIndex(cur + 1);
  }, [_playIndex]);

  const playPrev = useCallback(() => {
    const cur = activeIdxRef.current ?? 0;
    if (cur - 1 >= 0) _playIndex(cur - 1);
  }, [_playIndex]);

  const stop = useCallback(() => {
    _unloadCurrent();
    _clearCache();
    setActiveIndex(null);
    activeIdxRef.current = null;
    setIsPlaying(false);
    setIsLoading(false);
  }, [_unloadCurrent, _clearCache]);

  const cycleLoop = useCallback(() => {
    setLoopMode((m) => {
      if (m === LOOP_MODE.NONE) return LOOP_MODE.AYAH;
      if (m === LOOP_MODE.AYAH) return LOOP_MODE.SURAH;
      return LOOP_MODE.NONE;
    });
  }, []);

  const changeSpeed = useCallback((speed) => {
    setPlaybackSpeed(speed);
    speedRef.current = speed;
    if (soundRef.current) {
      try { soundRef.current.playbackRate = speed; } catch (e) {}
    }
  }, []);

  return {
    activeIndex,
    isPlaying,
    isLoading,
    positionMillis,
    durationMillis,
    loopMode,
    playbackSpeed,
    setSurahVerses,
    playAyah,
    togglePlay,
    playNext,
    playPrev,
    stop,
    cycleLoop,
    changeSpeed,
    setAutoPlay,
  };
};

export default useQuranPlayer;
