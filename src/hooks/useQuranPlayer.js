/**
 * useQuranPlayer.js — Audio player hook powered by react-native-track-player
 *
 * Features:
 *  - Native Background Audio with Lock Screen Controls (Spotify-style)
 *  - Audio Focus Takeover (Pauses Spotify / Apple Music / Podcasts on play)
 *  - Auto-pause when headphones are unplugged (handleAudioBecomingNoisy)
 *  - Play / Pause / Next / Previous Ayah
 *  - Loop single ayah (RepeatMode.Track) or full surah (RepeatMode.Queue)
 *  - Playback speed rate configuration
 *  - Full integration with RNTP remote controls (Notification / Lockscreen)
 */
// Import React hooks for managing lifecycle, references, and callback memoization
import { useState, useRef, useCallback, useEffect } from 'react';
// Import TrackPlayer API, constants, hooks, and types for controlling background playback
import TrackPlayer, {
  Capability,
  AppKilledPlaybackBehavior,
  Event,
  State,
  RepeatMode,
  useProgress,
  useIsPlaying,
} from 'react-native-track-player';
// Import surah adapter to map API verses into RNTP track objects
import { mapSurahToTracks } from '../services/quranTrackAdapter';

// Export repeat loop constants for single Ayah, full Surah, or no repeat mode
export const LOOP_MODE = {
  NONE: 'none',
  AYAH: 'ayah',
  SURAH: 'surah',
};

// Singleton flag tracking if TrackPlayer setup has been executed
let isPlayerInitialized = false;
// Singleton promise holding active TrackPlayer initialization state to prevent race conditions
let setupPromise = null;

// Ensure TrackPlayer setup and capability configuration run exactly once across app lifecycle
const ensurePlayerSetup = async () => {
  if (isPlayerInitialized) return true;
  if (!setupPromise) {
    setupPromise = (async () => {
      try {
        // Initialize TrackPlayer engine with music content type and noisy audio pause handling
        await TrackPlayer.setupPlayer({
          contentType: 'music',
          handleAudioBecomingNoisy: true,
        });
      } catch (e) {
        // Catch setup errors if player instance was already initialized by system
      }
      try {
        // Configure remote control capabilities and background playback behavior matching Task 2 guidelines
        // FLAG: Capability.Stop was previously included in capabilities; updated here to declare specified capabilities explicitly
        await TrackPlayer.updateOptions({
          capabilities: [
            Capability.Play,
            Capability.Pause,
            Capability.SkipToNext,
            Capability.SkipToPrevious,
            Capability.SeekTo,
          ],
          compactCapabilities: [
            Capability.Play,
            Capability.Pause,
            Capability.SkipToNext,
          ],
          android: {
            appKilledPlaybackBehavior: AppKilledPlaybackBehavior.ContinuePlayback,
          },
        });
      } catch (e) {}
      isPlayerInitialized = true;
      return true;
    })();
  }
  return setupPromise;
};

// Hook managing Quran player state, queue synchronization, and direct TrackPlayer API bindings
const useQuranPlayer = () => {
  // Store current active Ayah track index in state
  const [activeIndex, setActiveIndex] = useState(null);
  // Store position in milliseconds for audio progress bar calculation
  const [positionMillis, setPositionMillis] = useState(0);
  // Store duration in milliseconds for audio progress bar calculation
  const [durationMillis, setDurationMillis] = useState(0);
  // Store current repeat loop mode (NONE, AYAH, SURAH)
  const [loopMode, setLoopMode] = useState(LOOP_MODE.NONE);
  // Store playback rate speed multiplier (0.75x, 1x, 1.25x, etc.)
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  // Store autoPlay preference flag
  const [autoPlay, setAutoPlay] = useState(true);
  // Store current surah metadata for the floating mini player
  const [currentMeta, setCurrentMeta] = useState(null);
  // Pending navigation request from floating mini player
  const [pendingNavigate, setPendingNavigate] = useState(null);

  // Read native playing and buffering state directly from RNTP's useIsPlaying hook to drive UI state from single source of truth
  const { playing: isPlaying, buffering: isLoading } = useIsPlaying();

  // Ref storing original verses array for active surah
  const versesRef = useRef([]);
  // Ref storing mapped RNTP track objects for active surah
  const tracksRef = useRef([]);
  // Ref tracking active index synchronously across callback calls
  const activeIdxRef = useRef(null);
  // Ref holding active surah and reciter metadata
  const metaRef = useRef({});

  // Fetch position and duration reactively from RNTP progress hook with 250ms interval
  const { position, duration } = useProgress(250);

  // Synchronize position and duration milliseconds whenever RNTP progress updates
  useEffect(() => {
    if (duration > 0) {
      // Convert position seconds to milliseconds
      setPositionMillis(Math.floor(position * 1000));
      // Convert duration seconds to milliseconds
      setDurationMillis(Math.floor(duration * 1000));
    } else {
      // Reset position to zero if audio duration is invalid
      setPositionMillis(0);
      // Reset duration to zero if audio duration is invalid
      setDurationMillis(0);
    }
  }, [position, duration]);

  // Run initial setup for TrackPlayer engine on component mount
  useEffect(() => {
    ensurePlayerSetup();
  }, []);

  // Synchronize RNTP repeat mode whenever loopMode state changes
  useEffect(() => {
    ensurePlayerSetup().then(() => {
      try {
        if (loopMode === LOOP_MODE.AYAH) {
          // Set RNTP repeat mode to single Track loop
          TrackPlayer.setRepeatMode(RepeatMode.Track);
        } else if (loopMode === LOOP_MODE.SURAH) {
          // Set RNTP repeat mode to full Queue loop
          TrackPlayer.setRepeatMode(RepeatMode.Queue);
        } else {
          // Disable repeat loop in RNTP engine
          TrackPlayer.setRepeatMode(RepeatMode.Off);
        }
      } catch (e) {}
    });
  }, [loopMode]);

  // Subscribe to active track index changes from TrackPlayer event stream
  useEffect(() => {
    let subActiveTrack;

    ensurePlayerSetup().then(() => {
      // Listen for active track index changes from RNTP engine to update current active Ayah index
      subActiveTrack = TrackPlayer.addEventListener(
        Event.PlaybackActiveTrackChanged,
        (event) => {
          if (event.index !== undefined && event.index !== null) {
            // Update active index state when track changes
            setActiveIndex(event.index);
            // Update active index ref for synchronous access
            activeIdxRef.current = event.index;
          }
        }
      );
    });

    return () => {
      // Remove event listener on unmount
      subActiveTrack?.remove();
    };
  }, []);

  /* ══════ Public API ══════ */

  // Load new surah verses into TrackPlayer queue and update track metadata
  const setSurahVerses = useCallback(async (verses, meta = {}) => {
    await ensurePlayerSetup();
    // Cache raw verses array in ref
    versesRef.current = verses ?? [];
    // Cache surah metadata in ref
    metaRef.current = meta;
    // Store metadata in state for external consumers (e.g., floating mini player)
    setCurrentMeta(meta);

    // Convert verses into RNTP Track objects via quranTrackAdapter
    const tracks = mapSurahToTracks(verses, meta);
    // Cache mapped track objects in ref
    tracksRef.current = tracks;

    try {
      // Reset existing track queue in RNTP engine
      await TrackPlayer.reset();
      if (tracks.length > 0) {
        // Add new surah tracks into RNTP queue
        await TrackPlayer.add(tracks);
      }
    } catch (e) {
      console.warn('[useQuranPlayer] Error setting tracks:', e);
    }
  }, []);

  // Toggle play/pause state directly via TrackPlayer.play() / TrackPlayer.pause()
  const togglePlay = useCallback(async () => {
    await ensurePlayerSetup();
    try {
      const stateObj = await TrackPlayer.getPlaybackState();
      const currentState = stateObj.state;
      if (currentState === State.Playing) {
        // Call TrackPlayer.pause directly to pause audio playback across lock screen and app
        await TrackPlayer.pause();
      } else {
        // Call TrackPlayer.play directly to resume audio playback across lock screen and app
        await TrackPlayer.play();
      }
    } catch (e) {
      console.warn('[useQuranPlayer] Error toggling play:', e);
    }
  }, []);

  // Play specific Ayah by track index using TrackPlayer.skip() and TrackPlayer.play()
  const playAyah = useCallback(async (index) => {
    await ensurePlayerSetup();
    const tracks = tracksRef.current;
    if (!tracks || index < 0 || index >= tracks.length) return;

    try {
      if (activeIdxRef.current === index && isPlaying) {
        // Call TrackPlayer.pause directly if tapping active playing Ayah
        await TrackPlayer.pause();
      } else {
        // Skip to target Ayah track index in RNTP queue
        await TrackPlayer.skip(index);
        // Call TrackPlayer.play directly to start audio playback
        await TrackPlayer.play();
        if (playbackSpeed !== 1.0) {
          // Set custom playback speed rate if configured
          await TrackPlayer.setRate(playbackSpeed);
        }
      }
    } catch (e) {
      console.warn('[useQuranPlayer] Error playing ayah:', e);
    }
  }, [isPlaying, playbackSpeed]);

  // Skip to next Ayah track directly using TrackPlayer.skipToNext() and TrackPlayer.play()
  const playNext = useCallback(async () => {
    await ensurePlayerSetup();
    try {
      // Call TrackPlayer.skipToNext directly to move to next track in queue
      await TrackPlayer.skipToNext();
      // Call TrackPlayer.play directly to begin playing next track
      await TrackPlayer.play();
    } catch (e) {
      console.warn('[useQuranPlayer] Error playing next:', e);
    }
  }, []);

  // Skip to previous Ayah track directly using TrackPlayer.skipToPrevious() and TrackPlayer.play()
  const playPrev = useCallback(async () => {
    await ensurePlayerSetup();
    try {
      // Call TrackPlayer.skipToPrevious directly to move to previous track in queue
      await TrackPlayer.skipToPrevious();
      // Call TrackPlayer.play directly to begin playing previous track
      await TrackPlayer.play();
    } catch (e) {
      console.warn('[useQuranPlayer] Error playing prev:', e);
    }
  }, []);

  // Stop playback and clear queue using TrackPlayer.stop() and TrackPlayer.reset()
  const stop = useCallback(async () => {
    await ensurePlayerSetup();
    try {
      // Call TrackPlayer.stop directly to stop audio playback
      await TrackPlayer.stop();
      // Call TrackPlayer.reset directly to clear track queue
      await TrackPlayer.reset();
    } catch (e) {}
    // Reset active index state to null
    setActiveIndex(null);
    // Reset active index ref to null
    activeIdxRef.current = null;
    // Clear current surah metadata
    setCurrentMeta(null);
  }, []);

  // Cycle repeat loop mode between NONE, AYAH, and SURAH
  const cycleLoop = useCallback(() => {
    setLoopMode((m) => {
      if (m === LOOP_MODE.NONE) return LOOP_MODE.AYAH;
      if (m === LOOP_MODE.AYAH) return LOOP_MODE.SURAH;
      return LOOP_MODE.NONE;
    });
  }, []);

  // Update playback speed rate multiplier in state and RNTP engine
  const changeSpeed = useCallback(async (speed) => {
    setPlaybackSpeed(speed);
    await ensurePlayerSetup();
    try {
      // Call TrackPlayer.setRate directly to adjust audio speed
      await TrackPlayer.setRate(speed);
    } catch (e) {}
  }, []);

  return {
    activeIndex,
    isPlaying,
    isLoading,
    positionMillis,
    durationMillis,
    loopMode,
    playbackSpeed,
    currentMeta,
    pendingNavigate,
    setPendingNavigate,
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
