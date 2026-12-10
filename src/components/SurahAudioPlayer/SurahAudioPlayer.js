/**
 * SurahAudioPlayer.js — Full Surah Audio Player with Live Ayah Recitation, Queue & Sleep Timer
 *
 * Plays the entire surah continuously while synchronizing live recitation
 * timestamps down to the millisecond.
 *
 * Features:
 *  - Live Ayah display with animated Quranic Arabic text & translation
 *  - 4 view modes:
 *      1. Live Ayah Card (focused on current reciting ayah with large clear text)
 *      2. Synced Karaoke List (synchronized live scrolling list of verses)
 *      3. Queue / Surah List (shows Now Playing, Up Next, Autoplay toggle, & all 114 Surahs)
 *      4. Vinyl Disc Art (classic rotating visualizer)
 *  - Sleep Timer: 15m, 30m, 45m, 60m, or End of Surah (for listening while sleeping)
 *  - Autoplay next Surah when finished
 *  - Instant jump-to-ayah and jump-to-surah
 *  - Powered by expo-audio with high performance & smooth animations
 */
import React, { useState, useRef, useEffect, useCallback, useMemo, forwardRef, useImperativeHandle } from 'react';
import {
  View, Text, TouchableOpacity, Modal, StyleSheet,
  ActivityIndicator, Dimensions, Platform, StatusBar,
  Animated, Easing, FlatList, TextInput, Switch, Image,
  AccessibilityInfo, TouchableWithoutFeedback, BackHandler,
} from 'react-native';
import { PanGestureHandler, State as GestureState, GestureHandlerRootView } from 'react-native-gesture-handler';
import Reanimated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';

/* ── Conditionally import expo-glass-effect (iOS 26+ Liquid Glass) ── */
let GlassView = null;
let isLiquidGlassAvailable = () => false;
let isGlassEffectAPIAvailable = () => false;

try {
  const glassModule = require('expo-glass-effect');
  GlassView = glassModule.GlassView || glassModule.default;
  if (typeof glassModule.isLiquidGlassAvailable === 'function') {
    isLiquidGlassAvailable = glassModule.isLiquidGlassAvailable;
  }
  if (typeof glassModule.isGlassEffectAPIAvailable === 'function') {
    isGlassEffectAPIAvailable = glassModule.isGlassEffectAPIAvailable;
  }
} catch (e) {
  // expo-glass-effect not available — will use BlurView fallback
}
import TrackPlayer, {
  Capability,
  Event,
  State,
  usePlaybackState,
  useProgress,
  AppKilledPlaybackBehavior,
} from '../../utils/trackPlayerSafe';
import { setRemoteNavigationHandlers } from '../../../service';
import { beginQueueChange, endQueueChange, notifyQueueCleared, setQueueClearedHandler, shouldHandleNaturalQueueEnd } from '../../services/quranPlaybackGuard';
import { formatNumber } from '../../utils/formatUtils';

import { fetchVerses, fetchChapters } from '../../services/quranApi';
import {
  getCachedChapters,
  getBookmarks,
  getSettings,
  saveSettings,
  toggleBookmark,
  isBookmarked,
  subscribeToBookmarks,
} from '../../services/quranStorage';
import VerseShareModal from '../VerseShareModal';

// ─── CDN fallback mapping ───────────────────────────
const FULL_SURAH_RECITER_MAP = {
  'ar.alafasy':            'mishaari_raashid_al_3afaasee',
  'ar.abdurrahmaansudais': 'abdurrahmaan_as-sudays',
  'ar.saoodshuraym':       'sa3ood_ash-shuraym',
  'ar.minshawi':           'muhammad_siddeeq_al-minshaawee',
  'ar.minshawimujawwad':   'minshawi_mujawwad',
  'ar.husary':             'mahmood_khaleel_al-husaree',
  'ar.husarymujawwad':     'mahmood_khaleel_al-husaree_iza3a',
  'ar.abdulbasitmurattal': 'abdul_basit_murattal',
  'ar.abdulsamad':         'abdulbaset_mujawwad',
  'ar.ahmedajamy':         'ahmed_ibn_3ali_al-3ajamy',
  'ar.mahermuaiqly':       'maher_256',
  'ar.hanirifai':          'hani_ar-rifai',
  'ar.abdullahbasfar':     'abdullaah_basfar',
  'ar.muhammadayyoub':     'muhammad_ayyoob',
  'ar.shaatree':           'abu_bakr_ash-shaatree',
  'ar.hudhaify':           'hudhaify',
  'ar.aymanswoaid':        'ayman_sowaid',
};

// Map reciter slug to quran.com recitation ID for timestamp synchronization
const QDC_RECITER_ID_MAP = {
  'ar.alafasy':            7,
  'ar.abdurrahmaansudais': 3,
  'ar.saoodshuraym':       10,
  'ar.minshawi':           9,
  'ar.minshawimujawwad':   8,
  'ar.husary':             6,
  'ar.husarymujawwad':     6,
  'ar.abdulbasitmurattal': 2,
  'ar.abdulsamad':         1,
  'ar.shaatree':           4,
  'ar.hanirifai':          5,
};

const SLEEP_TIMER_OPTIONS = [
  { key: 15, minutes: 15 },
  { key: 30, minutes: 30 },
  { key: 45, minutes: 45 },
  { key: 60, minutes: 60 },
  { key: 'end', isEnd: true },
];

const getReciterTimingId = (reciterSlug) => {
  if (!Object.prototype.hasOwnProperty.call(QDC_RECITER_ID_MAP, reciterSlug)) return null;
  return QDC_RECITER_ID_MAP[reciterSlug];
};

const getFullSurahFallbackUrl = (reciterSlug, surahNumber) => {
  const path = FULL_SURAH_RECITER_MAP[reciterSlug];
  if (!path) return null;
  const surahStr = String(surahNumber).padStart(3, '0');
  return `https://download.quranicaudio.com/quran/${path}/${surahStr}.mp3`;
};

const SPEED_OPTIONS = [0.75, 1.0, 1.25, 1.5, 2.0];

const getTrackArtwork = () => {
  try {
    const resolved = Image.resolveAssetSource(require('../../../assets/icon.png'));
    if (resolved?.uri) {
      return resolved.uri;
    }
  } catch (e) {}
  return require('../../../assets/icon.png');
};


const waitUntilTrackReady = async () => {
  const deadline = Date.now() + 8000;
  while (Date.now() < deadline) {
    try {
      const playback = await TrackPlayer.getPlaybackState();
      const state = playback?.state ?? playback;
      if (
        state === State.Ready ||
        state === State.Playing ||
        state === State.Paused ||
        state === State.Buffering
      ) {
        return true;
      }
    } catch (e) {}
    await new Promise((resolve) => setTimeout(resolve, 40));
  }
  return false;
};

const formatTime = (seconds) => {
  if (!seconds || isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const cleanText = (text) => {
  if (!text) return '';
  return text.replace(/<[^>]*>/g, '').trim();
};

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const MINI_HEIGHT = 68;
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.22;

/* ═══════════════════════════════════════════
   iOS Liquid Glass Floating Capsule Indicator
   Apple-spec spring translation, momentum stretch & live glass refraction
   ═══════════════════════════════════════════ */
const GlassBubble = ({ activeDisplayIndex, tabCount, containerWidth, isDark }) => {
  const paddingH = 4;
  const barInnerWidth = containerWidth - paddingH * 2;
  const tabWidth = barInnerWidth / tabCount;
  const bubbleMargin = 3;
  const bubbleWidth = tabWidth - bubbleMargin * 2;

  const animX = useRef(new Animated.Value(activeDisplayIndex * tabWidth)).current;
  const animScaleX = useRef(new Animated.Value(1)).current;
  const animScaleY = useRef(new Animated.Value(1)).current;
  const prevIndexRef = useRef(activeDisplayIndex);

  useEffect(() => {
    const prevIdx = prevIndexRef.current;
    prevIndexRef.current = activeDisplayIndex;
    const distance = Math.abs(activeDisplayIndex - prevIdx);
    const targetX = activeDisplayIndex * tabWidth;

    const stretchAmount = 1 + Math.min(distance, 2) * 0.07;
    const squishAmount = Math.max(0.91, 1 - Math.min(distance, 2) * 0.035);

    Animated.parallel([
      Animated.spring(animX, {
        toValue: targetX,
        damping: 24,
        stiffness: 280,
        mass: 0.75,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(animScaleX, {
          toValue: distance > 0 ? stretchAmount : 1,
          duration: 110,
          useNativeDriver: true,
        }),
        Animated.spring(animScaleX, {
          toValue: 1,
          damping: 17,
          stiffness: 260,
          mass: 0.6,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(animScaleY, {
          toValue: distance > 0 ? squishAmount : 1,
          duration: 110,
          useNativeDriver: true,
        }),
        Animated.spring(animScaleY, {
          toValue: 1,
          damping: 17,
          stiffness: 260,
          mass: 0.6,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [activeDisplayIndex, tabWidth]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        modalStyles.glassBubble,
        {
          left: paddingH + bubbleMargin,
          width: bubbleWidth,
          transform: [
            { translateX: animX },
            { scaleX: animScaleX },
            { scaleY: animScaleY },
          ],
          borderColor: isDark
            ? 'rgba(255, 255, 255, 0.32)'
            : 'rgba(255, 255, 255, 0.85)',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: isDark ? 0.35 : 0.14,
          shadowRadius: 8,
          elevation: 5,
        },
      ]}
    >
      {/* ── Genuine live blur for the floating glass lens ── */}
      <BlurView
        tint={isDark ? 'dark' : 'light'}
        intensity={Platform.OS === 'ios' ? 80 : 65}
        style={StyleSheet.absoluteFill}
      />

      {/* ── Refractive Translucent Glass Gradient (Liquid Glass) ── */}
      <LinearGradient
        colors={
          isDark
            ? ['rgba(255, 255, 255, 0.26)', 'rgba(255, 255, 255, 0.08)']
            : ['rgba(255, 255, 255, 0.90)', 'rgba(255, 255, 255, 0.55)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* ── Specular top rim gleam (3D glass lens reflection) ── */}
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 6,
          right: 6,
          height: StyleSheet.hairlineWidth * 2,
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.65)' : 'rgba(255, 255, 255, 0.98)',
          borderRadius: 1,
        }}
      />

      {/* ── Ambient bottom rim glow (upward optical bounce) ── */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 10,
          right: 10,
          height: StyleSheet.hairlineWidth,
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.20)' : 'rgba(255, 255, 255, 0.60)',
          borderRadius: 1,
        }}
      />
    </Animated.View>
  );
};

/* ═══════════════════════════════════════════
   Mode Selector Tab Button
   ═══════════════════════════════════════════ */
const ModeTabButton = React.memo(({ label, icon, isFocused, onPress, colors, isDark }) => {
  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={label}
      onPress={handlePress}
      activeOpacity={0.75}
      style={modalStyles.modeTabButton}
    >
      <View style={modalStyles.modeTabContent}>
        {icon}
        <Text
          style={[
            modalStyles.modeTabText,
            {
              color: isFocused ? (isDark ? '#FFFFFF' : '#1C1C1E') : colors.textSecondary,
              fontWeight: isFocused ? '700' : '600',
              opacity: isFocused ? 1 : 0.65,
            },
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
});

/**
 * SurahAudioPlayer — full-screen modal audio player with live synchronized ayah recitation, playlist queue & sleep timer.
 */
const SurahAudioPlayer = forwardRef(({
  visible,
  onClose,
  surahNumber,
  surahName = '',
  surahNameArabic = '',
  reciterSlug = 'ar.alafasy',
  reciterName = 'Mishary Rashid Alafasy',
  verses = [],
  allChapters = [],
  onSelectSurah,
  initialAyahNumber,
  onActiveAyahChange,
  onTimestampsLoaded,
  onPlaybackSurahChange,
  playbackSessionRef = null,
}, ref) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  // Active Surah state (supports switching within player)
  const [activeSurahNumber, setActiveSurahNumber] = useState(surahNumber);
  const [chaptersList, setChaptersList] = useState(allChapters || []);
  const [searchQuery, setSearchQuery] = useState('');
  const [autoplayNext, setAutoplayNext] = useState(true);

  // Playback state driven by RNTP hooks
  const playbackState = usePlaybackState();
  const isPlaying = playbackState?.state === State.Playing || playbackState === State.Playing;
  const isBuffering = playbackState?.state === State.Buffering || playbackState?.state === State.Loading || playbackState === State.Buffering || playbackState === State.Loading;
  const { position, duration } = useProgress(100);

  const [isLoading, setIsLoading] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [error, setError] = useState(null);

  // Sleep Timer state
  const [sleepTimerModalOpen, setSleepTimerModalOpen] = useState(false);
  const [sleepTimerType, setSleepTimerType] = useState(null); // null | number (minutes) | 'end'
  const [sleepTimerSecondsLeft, setSleepTimerSecondsLeft] = useState(null);

  // Sync state
  const [timestamps, setTimestamps] = useState([]);
  const [allVerses, setAllVerses] = useState(verses || []);
  const [viewMode, setViewMode] = useState('ayah'); // 'ayah' | 'list' | 'queue'
  const [trackWidth, setTrackWidth] = useState(0);
  const [reduceTransparency, setReduceTransparency] = useState(false);

  /* ── Accessibility: Reduce Transparency (Matches LiquidGlassTabBar) ── */
  useEffect(() => {
    const check = async () => {
      try {
        const reduced = await AccessibilityInfo.isReduceTransparencyEnabled();
        setReduceTransparency(reduced);
      } catch { /* noop */ }
    };
    check();
    const sub = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      setReduceTransparency,
    );
    return () => sub?.remove?.();
  }, []);

  /* ── Platform capabilities for Liquid Glass ── */
  const canUseGlass =
    Platform.OS === 'ios' &&
    GlassView !== null &&
    isLiquidGlassAvailable() &&
    isGlassEffectAPIAvailable() &&
    !reduceTransparency;

  const useBlurFallback = !canUseGlass && !reduceTransparency;

  const sleepTimerIntervalRef = useRef(null);
  const listRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const ayahFadeAnim = useRef(new Animated.Value(1)).current;


  // Refs to avoid stale state in event listeners
  const activeSurahNumRef = useRef(activeSurahNumber);
  activeSurahNumRef.current = activeSurahNumber;
  const autoplayNextRef = useRef(autoplayNext);
  autoplayNextRef.current = autoplayNext;
  const sleepTimerTypeRef = useRef(sleepTimerType);
  sleepTimerTypeRef.current = sleepTimerType;
  const chaptersListRef = useRef(chaptersList);
  chaptersListRef.current = chaptersList;
  const loadedTrackKeyRef = useRef(null);
  const skipNextSurahRef = useRef(null);
  const skipPrevSurahRef = useRef(null);
  const skipNextAyahRef = useRef(null);
  const skipPrevAyahRef = useRef(null);
  const togglePlayRef = useRef(null);
  const seekToRef = useRef(null);
  const stopPlaybackRef = useRef(null);
  const applyPlaybackSettingsRef = useRef(null);
  const pendingAyahSeekRef = useRef(null);
  const timestampsRef = useRef(timestamps);
  timestampsRef.current = timestamps;
  const lastInitialAyahHandledRef = useRef(null);
  const seekingInProgressRef = useRef(false);

  // Sync activeSurahNumber when initial prop changes
  useEffect(() => {
    setActiveSurahNumber(surahNumber);
  }, [surahNumber]);

  // Load chapters if not provided
  useEffect(() => {
    if (allChapters && allChapters.length > 0) {
      setChaptersList(allChapters);
    } else {
      getCachedChapters()
        .then((cached) => {
          if (cached?.data?.length) {
            setChaptersList(cached.data);
          } else {
            fetchChapters()
              .then((raw) => {
                const mapped = raw.map((ch) => ({
                  number: ch.id,
                  name: ch.name_simple,
                  arabicName: ch.name_arabic,
                  ayahs: ch.verses_count,
                  type: ch.revelation_place === 'makkah' ? 'Makkiyah' : 'Madaniyah',
                }));
                setChaptersList(mapped);
              })
              .catch(() => {});
          }
        })
        .catch(() => {});
    }
  }, [allChapters]);

  // Current chapter meta
  const currentChapter = useMemo(() => {
    if (chaptersList && chaptersList.length > 0) {
      return chaptersList.find((c) => c.number === activeSurahNumber) || null;
    }
    return null;
  }, [chaptersList, activeSurahNumber]);

  const activeSurahName = currentChapter ? (isRTL ? currentChapter.arabicName : currentChapter.name) : (isRTL ? surahNameArabic : surahName);
  const activeSurahNameArabic = currentChapter ? currentChapter.arabicName : surahNameArabic;
  const totalAyahCount = currentChapter?.ayahs || allVerses?.length || timestamps?.length || 0;

  // Up Next Surah
  const nextSurah = useMemo(() => {
    if (!chaptersList || chaptersList.length === 0) return null;
    const nextNum = activeSurahNumber < 114 ? activeSurahNumber + 1 : 1;
    return chaptersList.find((c) => c.number === nextNum) || null;
  }, [chaptersList, activeSurahNumber]);

  // Filtered chapters for queue search
  const filteredChapters = useMemo(() => {
    if (!chaptersList || chaptersList.length === 0) return [];
    if (!searchQuery.trim()) return chaptersList;
    const q = searchQuery.toLowerCase().trim();
    return chaptersList.filter(
      (c) =>
        String(c.number) === q ||
        (c.name && c.name.toLowerCase().includes(q)) ||
        (c.arabicName && c.arabicName.includes(q)) ||
        (c.translationName && c.translationName.toLowerCase().includes(q))
    );
  }, [chaptersList, searchQuery]);

  // ─── Fetch verses for active surah ───
  useEffect(() => {
    if (activeSurahNumber === surahNumber && verses && verses.length > 0) {
      setAllVerses(verses);
    } else if (visible && activeSurahNumber) {
      fetchVerses(activeSurahNumber, reciterSlug)
        .then((fetched) => {
          if (Array.isArray(fetched) && fetched.length > 0) {
            setAllVerses(fetched);
          }
        })
        .catch(() => {});
    }
  }, [activeSurahNumber, surahNumber, verses, visible, reciterSlug]);



  // ─── Sleep Timer Logic ───
  const setSleepTimer = useCallback((type) => {
    if (sleepTimerIntervalRef.current) {
      clearInterval(sleepTimerIntervalRef.current);
      sleepTimerIntervalRef.current = null;
    }

    if (!type || type === 'off') {
      setSleepTimerType(null);
      setSleepTimerSecondsLeft(null);
      setSleepTimerModalOpen(false);
      return;
    }

    if (type === 'end') {
      setSleepTimerType('end');
      setSleepTimerSecondsLeft(null);
      setSleepTimerModalOpen(false);
      return;
    }

    const totalSeconds = type * 60;
    setSleepTimerType(type);
    setSleepTimerSecondsLeft(totalSeconds);
    setSleepTimerModalOpen(false);

    sleepTimerIntervalRef.current = setInterval(() => {
      setSleepTimerSecondsLeft((prev) => {
        if (prev === null || prev <= 1) {
          if (sleepTimerIntervalRef.current) {
            clearInterval(sleepTimerIntervalRef.current);
            sleepTimerIntervalRef.current = null;
          }
          TrackPlayer.pause().catch(() => {});
          setSleepTimerType(null);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  // ─── Pulse animation for play button ───
  useEffect(() => {
    if (isPlaying) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.08,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [isPlaying]);

  // ─── Listen for Track Ending (Autoplay / Sleep Timer) ───
  useEffect(() => {
    const subEnded = TrackPlayer.addEventListener(Event.PlaybackQueueEnded, async () => {
      let queueLength = 0;
      try {
        const queue = await TrackPlayer.getQueue();
        queueLength = Array.isArray(queue) ? queue.length : 0;
      } catch (e) {
        queueLength = 0;
      }
      if (!shouldHandleNaturalQueueEnd(queueLength)) return;
      if (sleepTimerTypeRef.current === 'end') {
        TrackPlayer.pause().catch(() => {});
        setSleepTimerType(null);
        setSleepTimerSecondsLeft(null);
      } else if (autoplayNextRef.current) {
        skipNextSurahRef.current?.();
      }
    });
    return () => subEnded.remove();
  }, []);

  // ─── Ensure TrackPlayer setup with capabilities ───
  const ensurePlayerSetup = useCallback(async () => {
    try {
      await TrackPlayer.setupPlayer({
        contentType: 'music',
        handleAudioBecomingNoisy: true,
      });
    } catch (e) {}

    try {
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
          Capability.SkipToPrevious,
        ],
        android: {
          appKilledPlaybackBehavior: AppKilledPlaybackBehavior.ContinuePlayback,
        },
      });
    } catch (e) {}
  }, []);

  // ─── Helper to seek to a specific Ayah timestamp ───
  const seekToAyahInTimestamps = useCallback(async (tsList, ayahNum) => {
    const list = tsList || timestampsRef.current;
    if (!list || list.length === 0 || !ayahNum) return false;
    const match = list.find((t) => {
      const num = parseInt(t.verse_key?.split(':')[1], 10);
      return num === ayahNum;
    });
    if (match && typeof match.timestamp_from === 'number') {
      const sec = match.timestamp_from / 1000;
      try {
        seekingInProgressRef.current = true;
        await TrackPlayer.seekTo(sec);
        await TrackPlayer.play();
        setTimeout(() => {
          seekingInProgressRef.current = false;
        }, 300);
      } catch (e) {
        seekingInProgressRef.current = false;
        return false;
      }
      return true;
    }
    return false;
  }, []);

  // ─── Load & Play Surah ───
  const loadAndPlaySurah = useCallback(async (surahNum, forceReload = false, targetAyah = null) => {
    const liveSession = playbackSessionRef?.current;
    const slug = liveSession?.reciterSlug || reciterSlug;
    const artistName = liveSession?.reciterName || reciterName;
    const trackKey = `${slug}-${surahNum}`;
    const ayahToSeek = targetAyah || pendingAyahSeekRef.current;
    setActiveSurahNumber(surahNum);
    if (typeof onPlaybackSurahChange === 'function') {
      onPlaybackSurahChange(surahNum);
    }

    if (!forceReload) {
      try {
        const activeTrack = await TrackPlayer.getActiveTrack();
        if (activeTrack && activeTrack.id === `surah-${surahNum}` && activeTrack.reciterSlug === slug) {
          // Same surah and same reciter. Do not replace the file.
          loadedTrackKeyRef.current = trackKey;
          setIsLoading(false);
          let currentTs = timestampsRef.current;
          if (currentTs.length === 0) {
            const reciterId = getReciterTimingId(slug);
            if (reciterId != null) {
              try {
                const res = await fetch(
                  `https://api.quran.com/api/v4/chapter_recitations/${reciterId}/${surahNum}?segments=true`
                );
                if (res.ok) {
                  const json = await res.json();
                  if (Array.isArray(json?.audio_file?.timestamps) && json.audio_file.timestamps.length > 0) {
                    currentTs = json.audio_file.timestamps;
                    setTimestamps(currentTs);
                  }
                }
              } catch (e) {}
            }
          }
          if (ayahToSeek) {
            await seekToAyahInTimestamps(currentTs, ayahToSeek);
            pendingAyahSeekRef.current = null;
          }
          return;
        }
      } catch (e) {}
    }

    setIsLoading(true);
    setError(null);
    loadedTrackKeyRef.current = trackKey;
    timestampsRef.current = [];
    setTimestamps([]);

    let queueToken;
    try {
      await ensurePlayerSetup();

      const reciterId = getReciterTimingId(slug);
      let streamUrl = getFullSurahFallbackUrl(slug, surahNum);
      let fetchedTs = [];

      if (reciterId != null) {
        try {
          const res = await fetch(
            `https://api.quran.com/api/v4/chapter_recitations/${reciterId}/${surahNum}?segments=true`
          );
          if (res.ok) {
            const json = await res.json();
            if (json?.audio_file) {
              if (json.audio_file.audio_url) {
                streamUrl = json.audio_file.audio_url;
              }
              if (Array.isArray(json.audio_file.timestamps) && json.audio_file.timestamps.length > 0) {
                fetchedTs = json.audio_file.timestamps;
                setTimestamps(fetchedTs);
              }
            }
          }
        } catch (apiErr) {
          console.warn('[SurahAudioPlayer] Timestamps fetch failed:', apiErr.message);
        }
      }

      if (!streamUrl) {
        throw new Error('No audio for this reciter');
      }

      const currentCh = chaptersListRef.current?.find((c) => c.number === surahNum);
      const trackTitle = currentCh
        ? (isRTL ? currentCh.arabicName : currentCh.name)
        : (isRTL ? surahNameArabic : surahName) || `Surah ${surahNum}`;

      const trackArtwork = getTrackArtwork();

      queueToken = beginQueueChange();
      await TrackPlayer.reset();
      await TrackPlayer.add({
        id: `surah-${surahNum}`,
        url: streamUrl,
        title: trackTitle,
        artist: artistName,
        album: 'القرآن الكريم',
        artwork: trackArtwork,
        reciterSlug: slug,
      });

      await TrackPlayer.setRate(speed);

      if (ayahToSeek && fetchedTs.length > 0) {
        await waitUntilTrackReady();
        await seekToAyahInTimestamps(fetchedTs, ayahToSeek);
        pendingAyahSeekRef.current = null;
      }

      await TrackPlayer.play();

      try {
        await TrackPlayer.updateNowPlayingMetadata({
          title: trackTitle,
          artist: artistName,
          album: 'القرآن الكريم',
          artwork: trackArtwork,
        });
      } catch (metaErr) {}

      setIsLoading(false);
      endQueueChange(queueToken);
    } catch (e) {
      console.warn('[SurahAudioPlayer] Playback error:', e);
      if (queueToken != null) endQueueChange(queueToken);
      loadedTrackKeyRef.current = null;
      setError(e.message || 'Audio playback failed');
      setIsLoading(false);
    }
  }, [ensurePlayerSetup, reciterSlug, reciterName, isRTL, surahNameArabic, surahName, speed, seekToAyahInTimestamps, playbackSessionRef, onPlaybackSurahChange]);

  // ─── Play a specific Surah ───
  const playSurah = useCallback((num) => {
    setActiveSurahNumber(num);
    loadAndPlaySurah(num, true);
    if (typeof onSelectSurah === 'function') {
      onSelectSurah(num);
    }
  }, [onSelectSurah, loadAndPlaySurah]);

  // ─── Play from a specific Ayah ───
  const playFromAyah = useCallback(async (ayahNum, surahNum = activeSurahNumber) => {
    if (!ayahNum) return;
    pendingAyahSeekRef.current = ayahNum;

    if (surahNum && surahNum !== activeSurahNumber) {
      setActiveSurahNumber(surahNum);
      await loadAndPlaySurah(surahNum, true, ayahNum);
      if (typeof onSelectSurah === 'function') {
        onSelectSurah(surahNum);
      }
      return;
    }

    // Same surah. After a stop the queue is empty, so seek cannot resume it.
    let activeTrack = null;
    try {
      activeTrack = await TrackPlayer.getActiveTrack();
    } catch (e) {}
    const currentTs = timestampsRef.current;
    if (activeTrack && currentTs && currentTs.length > 0) {
      const found = await seekToAyahInTimestamps(currentTs, ayahNum);
      if (found) {
        pendingAyahSeekRef.current = null;
        return;
      }
    }

    await loadAndPlaySurah(surahNum || activeSurahNumber, false, ayahNum);
  }, [activeSurahNumber, seekToAyahInTimestamps, loadAndPlaySurah, onSelectSurah]);

  // Skip to next Surah
  const skipNextSurah = useCallback(() => {
    const nextNum = activeSurahNumber < 114 ? activeSurahNumber + 1 : 1;
    playSurah(nextNum);
  }, [activeSurahNumber, playSurah]);

  // Skip to previous Surah
  const skipPrevSurah = useCallback(() => {
    const prevNum = activeSurahNumber > 1 ? activeSurahNumber - 1 : 114;
    playSurah(prevNum);
  }, [activeSurahNumber, playSurah]);

  skipNextSurahRef.current = skipNextSurah;
  skipPrevSurahRef.current = skipPrevSurah;

  // Bind remote iOS lock screen / Control Center commands
  useEffect(() => {
    setRemoteNavigationHandlers(
      () => skipNextSurahRef.current?.(),
      () => skipPrevSurahRef.current?.()
    );
    setQueueClearedHandler(() => {
      loadedTrackKeyRef.current = null;
    });
    return () => setQueueClearedHandler(null);
  }, []);

  useImperativeHandle(ref, () => ({
    skipNextSurah: () => skipNextSurahRef.current?.(),
    skipPrevSurah: () => skipPrevSurahRef.current?.(),
    skipNextAyah: () => skipNextAyahRef.current?.(),
    skipPrevAyah: () => skipPrevAyahRef.current?.(),
    playSurah: (num) => playSurah(num),
    playFromAyah: (ayahNum, surahNum) => playFromAyah(ayahNum, surahNum),
    togglePlay: () => togglePlayRef.current?.(),
    seekTo: (seconds) => seekToRef.current?.(seconds),
    stop: () => stopPlaybackRef.current?.(),
    applyPlaybackSettings: (settings) => applyPlaybackSettingsRef.current?.(settings),
  }), [playSurah, playFromAyah]);

  // Sync initialAyahNumber prop if provided (run once per distinct ayahNumber)
  useEffect(() => {
    if (initialAyahNumber && lastInitialAyahHandledRef.current !== initialAyahNumber) {
      lastInitialAyahHandledRef.current = initialAyahNumber;
      playFromAyah(initialAyahNumber, surahNumber);
    }
  }, [initialAyahNumber, surahNumber, playFromAyah]);

  // Load and play when the sheet opens or the requested surah changes.
  // Use the surah prop directly so a same-render session change is not one frame behind.
  useEffect(() => {
    if (!visible || !surahNumber) return;
    const slug = playbackSessionRef?.current?.reciterSlug || reciterSlug;
    if (loadedTrackKeyRef.current === `${slug}-${surahNumber}`) {
      return;
    }
    loadAndPlaySurah(surahNumber);
  }, [visible, surahNumber, reciterSlug, loadAndPlaySurah, playbackSessionRef]);


  // ─── Calculate Active Reciting Ayah ───
  const activeIndex = useMemo(() => {
    if (!timestamps || timestamps.length === 0) return 0;
    const posMs = position * 1000;
    const idx = timestamps.findIndex(
      (t) => posMs >= t.timestamp_from && posMs < t.timestamp_to
    );
    if (idx !== -1) return idx;
    if (posMs < timestamps[0].timestamp_from) return 0;
    if (posMs >= timestamps[timestamps.length - 1].timestamp_to) return timestamps.length - 1;

    let nearestIdx = 0;
    let minDiff = Infinity;
    for (let i = 0; i < timestamps.length; i++) {
      const diff = Math.abs(posMs - timestamps[i].timestamp_from);
      if (diff < minDiff) {
        minDiff = diff;
        nearestIdx = i;
      }
    }
    return nearestIdx;
  }, [timestamps, position]);

  const activeTimestamp = timestamps[activeIndex];
  const activeAyahNumber = activeTimestamp
    ? parseInt(activeTimestamp.verse_key.split(':')[1], 10)
    : (allVerses[0]?.number || 1);

  const activeVerse = useMemo(() => {
    if (!allVerses || allVerses.length === 0) return null;
    return allVerses.find((v) => v.number === activeAyahNumber) || allVerses[activeIndex] || null;
  }, [allVerses, activeAyahNumber, activeIndex]);

  // Publish the timed ayah only. The fallback number is for this sheet, not the surah list.
  useEffect(() => {
    if (typeof onActiveAyahChange !== 'function' || !activeTimestamp?.verse_key) return;
    const num = parseInt(activeTimestamp.verse_key.split(':')[1], 10);
    if (!isNaN(num)) onActiveAyahChange(num);
  }, [activeTimestamp, onActiveAyahChange]);

  // Publish timings, including an empty list cleared before a reciter change.
  useEffect(() => {
    if (typeof onTimestampsLoaded === 'function') {
      onTimestampsLoaded(Array.isArray(timestamps) ? timestamps : []);
    }
  }, [timestamps, onTimestampsLoaded]);

  // Animate ayah transition smoothly
  useEffect(() => {
    ayahFadeAnim.setValue(0.4);
    Animated.timing(ayahFadeAnim, {
      toValue: 1,
      duration: 350,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [activeAyahNumber]);

  // Auto-scroll in list mode
  useEffect(() => {
    if (viewMode === 'list' && listRef.current && timestamps.length > 0 && activeIndex >= 0) {
      try {
        listRef.current.scrollToIndex({
          index: activeIndex,
          animated: true,
          viewPosition: 0.35,
        });
      } catch (e) {}
    }
  }, [viewMode, activeIndex]);

  // ─── Ayah Save (Bookmark) & Share State ───
  const [bookmarks, setBookmarks] = useState([]);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [verseToShare, setVerseToShare] = useState(null);

  // Subscribe to bookmarks updates
  useEffect(() => {
    getBookmarks().then((bks) => setBookmarks(bks || [])).catch(() => {});
    const unsub = subscribeToBookmarks((bks) => {
      setBookmarks(bks || []);
    });
    return () => unsub?.();
  }, []);

  const isCurrentAyahBookmarked = useMemo(() => {
    return isBookmarked(bookmarks, activeSurahNumber, activeAyahNumber);
  }, [bookmarks, activeSurahNumber, activeAyahNumber]);

  const handleToggleBookmarkCurrentAyah = useCallback(async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {}

    const updated = await toggleBookmark({
      surahId: activeSurahNumber,
      surahName: activeSurahName || '',
      ayahNumber: activeAyahNumber,
      arabic: cleanText(activeVerse?.arabic) || '',
    });
    setBookmarks(updated || []);
  }, [activeSurahNumber, activeSurahName, activeAyahNumber, activeVerse]);

  const handleShareCurrentAyah = useCallback(() => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {}

    setVerseToShare({
      arabic: cleanText(activeVerse?.arabic) || '',
      english: cleanText(activeVerse?.translation) || '',
      reference: `${activeSurahName || ''} ${activeSurahNumber}:${activeAyahNumber}`,
    });
    setShareModalOpen(true);
  }, [activeVerse, activeSurahName, activeSurahNumber, activeAyahNumber]);

  const handleToggleBookmarkItem = useCallback(async (item, verseNum) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) {}

    const updated = await toggleBookmark({
      surahId: activeSurahNumber,
      surahName: activeSurahName || '',
      ayahNumber: verseNum,
      arabic: cleanText(item?.arabic) || '',
    });
    setBookmarks(updated || []);
  }, [activeSurahNumber, activeSurahName]);

  const handleShareItem = useCallback((item, verseNum) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {}

    setVerseToShare({
      arabic: cleanText(item?.arabic) || '',
      english: cleanText(item?.translation) || '',
      reference: `${activeSurahName || ''} ${activeSurahNumber}:${verseNum}`,
    });
    setShareModalOpen(true);
  }, [activeSurahName, activeSurahNumber]);

  // ─── Playback controls ───
  const togglePlay = useCallback(async () => {
    try {
      if (isPlaying) {
        await TrackPlayer.pause();
      } else {
        await TrackPlayer.play();
      }
    } catch (e) {}
  }, [isPlaying]);

  const seekTo = useCallback(async (value) => {
    try {
      await TrackPlayer.seekTo(value);
    } catch (e) {}
  }, []);

  const jumpToAyahIndex = useCallback((targetIndex) => {
    if (!timestamps || !timestamps[targetIndex]) return;
    const targetMs = timestamps[targetIndex].timestamp_from;
    seekTo(targetMs / 1000);
  }, [timestamps, seekTo]);

  const skipPrevAyah = useCallback(() => {
    if (timestamps.length > 0) {
      const targetIdx = Math.max(0, activeIndex - 1);
      jumpToAyahIndex(targetIdx);
    } else {
      const newPos = Math.max(position - 10, 0);
      seekTo(newPos);
    }
  }, [timestamps, activeIndex, position, jumpToAyahIndex, seekTo]);

  const skipNextAyah = useCallback(() => {
    if (timestamps.length > 0) {
      const targetIdx = Math.min(timestamps.length - 1, activeIndex + 1);
      jumpToAyahIndex(targetIdx);
    } else {
      const newPos = Math.min(position + 10, duration);
      seekTo(newPos);
    }
  }, [timestamps, activeIndex, duration, position, jumpToAyahIndex, seekTo]);

  const skipForward10 = useCallback(() => {
    const newPos = Math.min(position + 10, duration);
    seekTo(newPos);
  }, [position, duration, seekTo]);

  const skipBackward10 = useCallback(() => {
    const newPos = Math.max(position - 10, 0);
    seekTo(newPos);
  }, [position, seekTo]);

  const cycleSpeed = useCallback(async () => {
    const currentIdx = SPEED_OPTIONS.indexOf(speed);
    const nextIdx = (currentIdx + 1) % SPEED_OPTIONS.length;
    const newSpeed = SPEED_OPTIONS[nextIdx];
    setSpeed(newSpeed);
    saveSettings({ playbackSpeed: newSpeed }).catch(() => {});
    try {
      await TrackPlayer.setRate(newSpeed);
    } catch (e) {}
  }, [speed]);

  const applyPlaybackSettings = useCallback((settings) => {
    if (!settings) return;
    if (typeof settings.autoPlay === 'boolean') setAutoplayNext(settings.autoPlay);
    const savedSpeed = Number(settings.playbackSpeed);
    if (SPEED_OPTIONS.includes(savedSpeed)) {
      setSpeed(savedSpeed);
      TrackPlayer.setRate(savedSpeed).catch(() => {});
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    getSettings().then((settings) => {
      if (!cancelled) applyPlaybackSettings(settings);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [applyPlaybackSettings]);

  const stopPlayback = useCallback(async () => {
    const queueToken = beginQueueChange();
    try {
      await TrackPlayer.pause();
      await TrackPlayer.reset();
    } catch (e) {}
    notifyQueueCleared();
    endQueueChange(queueToken);
  }, []);

  togglePlayRef.current = togglePlay;
  seekToRef.current = seekTo;
  skipNextAyahRef.current = skipNextAyah;
  skipPrevAyahRef.current = skipPrevAyah;
  stopPlaybackRef.current = stopPlayback;
  applyPlaybackSettingsRef.current = applyPlaybackSettings;

  /* ── Sheet gesture & animation — Apple Music-style fade + rise ── */
  const panY = useRef(new Animated.Value(0)).current;        // drag offset (0 = open position)
  const sheetAnim = useRef(new Animated.Value(0)).current;   // 0 → 1 master open progress
  const panRef = useRef(null);
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const isDismissing = useRef(false);
  const panOffset = useRef(0);
  const isDraggingSheet = useRef(false);
  const scrollOffsetY = useRef(0);
  const [modalMounted, setModalMounted] = useState(visible);

  const openSheet = useCallback(() => {
    isDismissing.current = false;
    panY.setValue(0);
    sheetAnim.setValue(0);
    backdropAnim.setValue(0);
    Animated.parallel([
      Animated.spring(sheetAnim, {
        toValue: 1,
        damping: 28,
        stiffness: 320,
        mass: 0.8,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
    ]).start();
  }, [panY, sheetAnim, backdropAnim]);

  const dismissSheet = useCallback(() => {
    if (isDismissing.current) return;
    isDismissing.current = true;
    Animated.parallel([
      Animated.spring(sheetAnim, {
        toValue: 0,
        damping: 30,
        stiffness: 350,
        mass: 0.75,
        overshootClamping: true,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      panY.setValue(0);
      setModalMounted(false);
      isDismissing.current = false;
      onClose();
    });
  }, [onClose, panY, sheetAnim, backdropAnim]);

  const dismissRef = useRef(dismissSheet);
  dismissRef.current = dismissSheet;

  useEffect(() => {
    if (visible) {
      setModalMounted(true);
      openSheet();
    } else if (modalMounted && !isDismissing.current) {
      dismissSheet();
    }
  }, [visible]);

  // Handle Android hardware back press when sheet is open with zero lag
  useEffect(() => {
    if (!visible && !modalMounted) return;
    const backAction = () => {
      dismissSheet();
      return true;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [visible, modalMounted, dismissSheet]);

  // Reset scroll offset on viewMode change so dragging from top works
  useEffect(() => {
    scrollOffsetY.current = 0;
  }, [viewMode]);

  const onGestureEvent = (e) => {
    const { translationY } = e.nativeEvent;
    if (scrollOffsetY.current <= 0) {
      if (!isDraggingSheet.current && translationY > 0) {
        isDraggingSheet.current = true;
        panOffset.current = translationY;
      }
      if (isDraggingSheet.current) {
        const actualY = translationY - panOffset.current;
        if (actualY > 0) {
          panY.setValue(actualY);
        }
      }
    } else {
      isDraggingSheet.current = false;
      panOffset.current = 0;
    }
  };

  const onHandlerStateChange = (e) => {
    if (e.nativeEvent.oldState === GestureState.ACTIVE) {
      const { translationY, velocityY } = e.nativeEvent;

      if (!isDraggingSheet.current) {
        return;
      }

      const actualY = translationY - panOffset.current;
      isDraggingSheet.current = false;
      panOffset.current = 0;

      if (actualY > DISMISS_THRESHOLD || (actualY > 20 && velocityY > 500)) {
        dismissRef.current();
      } else {
        Animated.spring(panY, {
          toValue: 0,
          damping: 22,
          stiffness: 400,
          mass: 0.8,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  /* ── Interpolations — smooth fade + scale + subtle rise ── */
  // Master open: fade in + scale up from 0.92 + rise from 60px below
  const sheetOpenOpacity = sheetAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.85, 1],
    extrapolate: 'clamp',
  });
  const sheetOpenScale = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1],
    extrapolate: 'clamp',
  });
  const sheetOpenTranslateY = sheetAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [60, 0],
    extrapolate: 'clamp',
  });

  // Drag: fade + scale down as user drags
  const dragOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT * 0.5],
    outputRange: [1, 0.4],
    extrapolate: 'clamp',
  });
  const dragScale = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT * 0.5],
    outputRange: [1, 0.92],
    extrapolate: 'clamp',
  });

  // Combined opacity: open progress × drag progress
  const sheetOpacity = Animated.multiply(sheetOpenOpacity, dragOpacity);
  // Combined scale
  const sheetScale = Animated.multiply(sheetOpenScale, dragScale);

  const borderRadius = panY.interpolate({
    inputRange: [0, 60],
    outputRange: [38, 44],
    extrapolate: 'clamp',
  });

  const backdropDragOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT * 0.4],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const backdropOpacity = Animated.multiply(backdropAnim, backdropDragOpacity);

  const shadowOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT * 0.4],
    outputRange: [0.35, 0.05],
    extrapolate: 'clamp',
  });

  const handleClose = useCallback(() => {
    dismissSheet();
  }, [dismissSheet]);


  const progress = duration > 0 ? position / duration : 0;
  const ayahDurationSec = activeTimestamp
    ? Math.max(0.1, (activeTimestamp.timestamp_to - activeTimestamp.timestamp_from) / 1000)
    : 0;
  const ayahPositionSec = activeTimestamp
    ? Math.max(0, Math.min(ayahDurationSec, position - (activeTimestamp.timestamp_from / 1000)))
    : 0;
  const ayahProgressFraction = ayahDurationSec > 0
    ? Math.min(1, Math.max(0, ayahPositionSec / ayahDurationSec))
    : progress;

  /* ═══════════════════════════════════════════
     Liquid Glass Mode Selector (Matches LiquidGlassTabBar)
     ═══════════════════════════════════════════ */
  const modeTabs = useMemo(() => [
    {
      key: 'ayah',
      label: t('viewAyah') || 'Ayah',
      icon: (active) => <Ionicons name="book-outline" size={15} color={active ? (isDark ? '#FFFFFF' : '#1C1C1E') : colors.textSecondary} />,
    },
    {
      key: 'list',
      label: t('viewList') || 'Verses',
      icon: (active) => <Ionicons name="list-outline" size={15} color={active ? (isDark ? '#FFFFFF' : '#1C1C1E') : colors.textSecondary} />,
    },
    {
      key: 'queue',
      label: t('queue') || 'Surahs',
      icon: (active) => <MaterialCommunityIcons name="playlist-play" size={18} color={active ? (isDark ? '#FFFFFF' : '#1C1C1E') : colors.textSecondary} />,
    },
  ], [t, isDark, colors.textSecondary]);

  const displayTabs = useMemo(() => isRTL ? [...modeTabs].reverse() : modeTabs, [isRTL, modeTabs]);
  const activeDisplayIndex = displayTabs.findIndex((tab) => tab.key === viewMode);

  const renderModeSelectorInner = (containerW) => (
    <View style={modalStyles.modeInnerBar}>
      <GlassBubble
        activeDisplayIndex={activeDisplayIndex >= 0 ? activeDisplayIndex : 0}
        tabCount={displayTabs.length}
        containerWidth={containerW}
        isDark={isDark}
      />
      {displayTabs.map((tab) => {
        const isFocused = viewMode === tab.key;
        return (
          <ModeTabButton
            key={`mode-tab-${tab.key}`}
            label={tab.label}
            icon={tab.icon(isFocused)}
            isFocused={isFocused}
            onPress={() => setViewMode(tab.key)}
            colors={colors}
            isDark={isDark}
          />
        );
      })}
    </View>
  );

  const renderModeSelector = () => {
    const containerW = Math.min(SCREEN_WIDTH - 36, 420);

    /* iOS 26+ native Liquid Glass */
    if (canUseGlass) {
      return (
        <View style={modalStyles.modeSelectorOuter}>
          <GlassView
            style={[modalStyles.modeGlassShell, { width: containerW }]}
            glassEffectStyle="regular"
            isInteractive
            colorScheme={isDark ? 'dark' : 'light'}
          >
            {renderModeSelectorInner(containerW)}
          </GlassView>
        </View>
      );
    }

    /* BlurView fallback — Apple-style frosted glass pill */
    if (useBlurFallback) {
      return (
        <View style={modalStyles.modeSelectorOuter}>
          <View style={[modalStyles.modeBlurShell, { width: containerW }]}>
            <BlurView
              tint={isDark ? 'dark' : 'light'}
              intensity={Platform.OS === 'ios' ? 85 : 70}
              style={StyleSheet.absoluteFill}
            />
            <View
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: isDark
                    ? 'rgba(255, 255, 255, 0.06)'
                    : 'rgba(0, 0, 0, 0.05)',
                },
              ]}
            />
            <View
              style={[
                modalStyles.specularHighlight,
                {
                  backgroundColor: isDark
                    ? 'rgba(255, 255, 255, 0.14)'
                    : 'rgba(255, 255, 255, 0.90)',
                },
              ]}
            />
            {renderModeSelectorInner(containerW)}
          </View>
        </View>
      );
    }

    /* Android / Reduce Transparency — solid elevated bar */
    return (
      <View style={modalStyles.modeSelectorOuter}>
        <View
          style={[
            modalStyles.modeSolidShell,
            {
              width: containerW,
              backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
              borderColor: colors.tabBarBorder || colors.border,
            },
          ]}
        >
          {renderModeSelectorInner(containerW)}
        </View>
      </View>
    );
  };

  /* ═══════════════════════════════════════════
     Liquid Glass Card Shell for Main Content
     ═══════════════════════════════════════════ */
  const renderLiquidCard = (children, customStyle) => {
    if (canUseGlass) {
      return (
        <GlassView
          style={[modalStyles.cardGlassShell, customStyle]}
          glassEffectStyle="regular"
          colorScheme={isDark ? 'dark' : 'light'}
        >
          {children}
        </GlassView>
      );
    }

    if (useBlurFallback) {
      return (
        <View style={[modalStyles.cardBlurShell, customStyle]}>
          <BlurView
            tint={isDark ? 'dark' : 'light'}
            intensity={Platform.OS === 'ios' ? 90 : 75}
            style={StyleSheet.absoluteFill}
          />
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.05)'
                  : 'rgba(255, 255, 255, 0.65)',
              },
            ]}
          />
          <View
            style={[
              modalStyles.specularHighlight,
              {
                backgroundColor: isDark
                  ? 'rgba(255,255,255,0.12)'
                  : 'rgba(255,255,255,0.85)',
              },
            ]}
          />
          {children}
        </View>
      );
    }

    return (
      <View
        style={[
          modalStyles.cardSolidShell,
          {
            backgroundColor: isDark ? 'rgba(24, 24, 38, 0.92)' : colors.surfaceElevated,
            borderColor: colors.tabBarBorder || colors.border,
          },
          customStyle,
        ]}
      >
        {children}
      </View>
    );
  };

  /* ═══════════════════════════════════════════
     Liquid Glass Controls Panel (Matches LiquidGlassTabBar)
     ═══════════════════════════════════════════ */
  const renderControlsInner = (containerW) => (
    <View style={modalStyles.controlsInnerWrap}>
      {/* Specular highlight on top edge */}
      <View
        style={[
          modalStyles.specularHighlight,
          {
            backgroundColor: isDark
              ? 'rgba(255,255,255,0.06)'
              : 'rgba(255,255,255,0.55)',
          },
        ]}
      />

      {/* Seek Bar (Full Surah Recitation Progress) */}
      <View style={modalStyles.seekContainer}>
        <TouchableOpacity
          activeOpacity={1}
          style={modalStyles.seekTrack}
          onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
          onPress={(e) => {
            const { locationX } = e.nativeEvent;
            const width = trackWidth || (containerW - 32);
            const seekFraction = Math.max(0, Math.min(1, locationX / width));
            seekTo(seekFraction * (duration || 1));
          }}
        >
          <View style={[modalStyles.seekTrackBg, { backgroundColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)' }]} />
          <View
            style={[
              modalStyles.seekTrackFill,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.85)' : colors.text, width: `${progress * 100}%` },
            ]}
          />
          <View
            style={[
              modalStyles.seekThumb,
              {
                backgroundColor: isDark ? '#FFFFFF' : colors.text,
                left: `${progress * 100}%`,
                shadowColor: isDark ? '#FFFFFF' : '#000000',
              },
            ]}
          />
        </TouchableOpacity>
        <View style={modalStyles.timeRow}>
          <Text style={[modalStyles.timeText, { color: colors.textSecondary }]}>{formatTime(position)}</Text>
          <Text style={[modalStyles.timeText, { color: colors.textSecondary }]}>{formatTime(duration)}</Text>
        </View>
      </View>

      {/* Primary Controls */}
      <View style={[modalStyles.controls, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        {/* Previous Surah */}
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            skipPrevSurah();
          }}
          activeOpacity={0.7}
          style={[
            modalStyles.ayahNavBtn,
            {
              backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
              borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)',
            },
          ]}
          accessibilityLabel="Previous Surah"
        >
          <Ionicons name={isRTL ? "play-skip-forward" : "play-skip-back"} size={22} color={colors.text} />
        </TouchableOpacity>

        {/* Rewind 10s */}
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            skipBackward10();
          }}
          activeOpacity={0.7}
          style={[
            modalStyles.sideBtn,
            {
              backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
              borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)',
            },
          ]}
        >
          <MaterialCommunityIcons name="rewind-10" size={28} color={colors.text} />
        </TouchableOpacity>

        {/* Play / Pause */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              togglePlay();
            }}
            activeOpacity={0.8}
            style={[
              modalStyles.playBtn,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.95)' : colors.text,
                shadowColor: isDark ? '#FFFFFF' : '#000000',
              },
            ]}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="large" color={isDark ? '#121220' : '#FFFFFF'} />
            ) : (
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={36}
                color={isDark ? '#121220' : '#FFFFFF'}
                style={{ marginLeft: isPlaying ? 0 : 3 }}
              />
            )}
          </TouchableOpacity>
        </Animated.View>

        {/* Fast-Forward 10s */}
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            skipForward10();
          }}
          activeOpacity={0.7}
          style={[
            modalStyles.sideBtn,
            {
              backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
              borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)',
            },
          ]}
        >
          <MaterialCommunityIcons name="fast-forward-10" size={28} color={colors.text} />
        </TouchableOpacity>

        {/* Next Surah */}
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            skipNextSurah();
          }}
          activeOpacity={0.7}
          style={[
            modalStyles.ayahNavBtn,
            {
              backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)',
              borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)',
            },
          ]}
          accessibilityLabel="Next Surah"
        >
          <Ionicons name={isRTL ? "play-skip-back" : "play-skip-forward"} size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Error message */}
      {error && (
        <View style={modalStyles.errorBox}>
          <Ionicons name="warning-outline" size={16} color="#F97316" />
          <Text style={modalStyles.errorText}>{t('surahAudioError')}</Text>
        </View>
      )}
    </View>
  );

  const renderControlsPanel = () => {
    const containerW = SCREEN_WIDTH - 28;

    if (canUseGlass) {
      return (
        <View style={modalStyles.controlsOuterWrap}>
          <GlassView
            style={[modalStyles.controlsGlassShell, { width: containerW }]}
            glassEffectStyle="regular"
            isInteractive
            colorScheme={isDark ? 'dark' : 'light'}
          >
            {renderControlsInner(containerW)}
          </GlassView>
        </View>
      );
    }

    if (useBlurFallback) {
      return (
        <View style={modalStyles.controlsOuterWrap}>
          <View style={[modalStyles.controlsBlurShell, { width: containerW }]}>
            <BlurView
              tint={isDark ? 'dark' : 'light'}
              intensity={Platform.OS === 'ios' ? 92 : 80}
              style={StyleSheet.absoluteFill}
            />
            <View
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: isDark
                    ? 'rgba(255, 255, 255, 0.06)'
                    : 'rgba(255, 255, 255, 0.68)',
                },
              ]}
            />
            <View
              style={[
                modalStyles.specularHighlight,
                {
                  backgroundColor: isDark
                    ? 'rgba(255,255,255,0.14)'
                    : 'rgba(255,255,255,0.88)',
                },
              ]}
            />
            {renderControlsInner(containerW)}
          </View>
        </View>
      );
    }

    return (
      <View style={modalStyles.controlsOuterWrap}>
        <View
          style={[
            modalStyles.controlsSolidShell,
            {
              width: containerW,
              backgroundColor: colors.tabBarBackground || colors.surfaceElevated,
              borderColor: colors.tabBarBorder || colors.border,
            },
          ]}
        >
          {renderControlsInner(containerW)}
        </View>
      </View>
    );
  };

  if (!modalMounted && !visible) {
    return null;
  }

  return (
    <Modal
      visible={modalMounted}
      transparent={true}
      animationType="none"
      statusBarTranslucent={true}
      onRequestClose={dismissSheet}
    >
      <GestureHandlerRootView style={modalStyles.sheetRoot}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

        {/* ── Frosted Glass Backdrop ── */}
        <Animated.View style={[modalStyles.sheetBackdrop, { opacity: backdropOpacity }]}>
          <BlurView
            tint={isDark ? 'dark' : 'light'}
            intensity={isDark ? 35 : 55}
            style={StyleSheet.absoluteFill}
          />
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: isDark ? 'rgba(0, 0, 0, 0.50)' : 'rgba(0, 0, 0, 0.22)' },
            ]}
          />
          <TouchableWithoutFeedback onPress={dismissSheet}>
            <View style={modalStyles.sheetBackdropTouch} />
          </TouchableWithoutFeedback>
        </Animated.View>

        {/* ── Sheet with PanGestureHandler ── */}
        <PanGestureHandler
          ref={panRef}
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={onHandlerStateChange}
          activeOffsetY={[-1000, 10]}
        >
          <Animated.View
            style={[
              modalStyles.sheetContainer,
              {
                top: Math.max(insets.top + 6, 44),
                opacity: sheetOpacity,
                transform: [
                  { translateY: Animated.add(sheetOpenTranslateY, panY) },
                  { scale: sheetScale },
                ],
                borderTopLeftRadius: borderRadius,
                borderTopRightRadius: borderRadius,
                shadowOpacity: shadowOpacity,
              },
            ]}
          >
            {/* ── iOS 26+ Genuine Liquid Glass / BlurView Shell ── */}
            {canUseGlass ? (
              <GlassView
                style={StyleSheet.absoluteFill}
                glassEffectStyle="regular"
                colorScheme={isDark ? 'dark' : 'light'}
              />
            ) : (
              <BlurView
                tint={Platform.OS === 'ios' ? (isDark ? 'systemChromeMaterialDark' : 'systemChromeMaterial') : (isDark ? 'dark' : 'light')}
                intensity={Platform.OS === 'ios' ? 95 : 85}
                style={StyleSheet.absoluteFill}
              />
            )}

            {/* Specular translucent refraction overlay matching navbar fog & transparency */}
            <View
              style={[
                StyleSheet.absoluteFill,
                {
                  backgroundColor: isDark
                    ? 'rgba(18, 18, 28, 0.45)'
                    : 'rgba(255, 255, 255, 0.45)',
                },
              ]}
            />

            {/* Specular hairline across top edge */}
            <View
              style={[
                modalStyles.sheetSpecularTop,
                {
                  backgroundColor: isDark
                    ? 'rgba(255, 255, 255, 0.32)'
                    : 'rgba(255, 255, 255, 0.95)',
                },
              ]}
            />

            {/* ── Drag Handle Bar ── */}
            <View style={modalStyles.dragHandle}>
              <View
                style={[
                  modalStyles.dragHandleBar,
                  {
                    backgroundColor: isDark
                      ? 'rgba(255, 255, 255, 0.32)'
                      : 'rgba(0, 0, 0, 0.20)',
                  },
                ]}
              />
            </View>

            {/* ── Top Bar (Clean Title, No Now Playing, No Down Arrow) ── */}
            <View style={[modalStyles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
              {/* Spacer on the left balancing the right header action buttons */}
              <View style={modalStyles.headerSpacer} />

              <View style={modalStyles.headerCenter}>
                <Text style={[modalStyles.headerTitle, { color: colors.text }]} numberOfLines={1}>
                  {activeSurahName}
                </Text>
              </View>

              <View style={[modalStyles.headerActions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                {/* Sleep Timer Button */}
                <TouchableOpacity
                  onPress={() => setSleepTimerModalOpen(true)}
                  activeOpacity={0.7}
                  style={modalStyles.headerActionBtnWrap}
                  accessibilityLabel="Sleep Timer"
                >
                  <BlurView
                    intensity={isDark ? 45 : 75}
                    tint={isDark ? 'dark' : 'light'}
                    style={[
                      modalStyles.glassActionBtn,
                      { flexDirection: isRTL ? 'row-reverse' : 'row' },
                      sleepTimerType !== null && { borderWidth: 1, borderColor: isDark ? 'rgba(255,255,255,0.30)' : 'rgba(0,0,0,0.18)' },
                    ]}
                  >
                    <Ionicons
                      name={sleepTimerType !== null ? "moon" : "moon-outline"}
                      size={17}
                      color={sleepTimerType !== null ? colors.text : colors.textSecondary}
                    />
                    {sleepTimerSecondsLeft !== null ? (
                      <Text style={[modalStyles.sleepBadgeText, { color: colors.text }]}>
                        {Math.ceil(sleepTimerSecondsLeft / 60)}m
                      </Text>
                    ) : sleepTimerType === 'end' ? (
                      <Text style={[modalStyles.sleepBadgeText, { color: colors.text }]}>
                        {t('end') || 'End'}
                      </Text>
                    ) : null}
                  </BlurView>
                </TouchableOpacity>

                {/* Playback Speed Button */}
                <TouchableOpacity onPress={cycleSpeed} activeOpacity={0.7} style={modalStyles.headerActionBtnWrap}>
                  <BlurView intensity={isDark ? 45 : 75} tint={isDark ? 'dark' : 'light'} style={modalStyles.glassActionBtn}>
                    <Text style={[modalStyles.speedText, { color: colors.text }]}>
                      {speed}x
                    </Text>
                  </BlurView>
                </TouchableOpacity>
              </View>
            </View>

        {/* ── Main Content Area (Mode Specific) ── */}
        <View style={modalStyles.mainContent}>
          {/* MODE 1: Live Ayah Card */}
          {viewMode === 'ayah' && (
            <Animated.View style={[modalStyles.cardAnimatedContainer, { opacity: ayahFadeAnim }]}>
              {renderLiquidCard(
                <>
                  {/* Ayah number & live pulse badge */}
                  <View style={[modalStyles.ayahBadgeRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                    <View style={[modalStyles.ayahBadge, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)', borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)', flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                      <MaterialCommunityIcons name="waveform" size={16} color={colors.text} />
                      <Text style={[modalStyles.ayahBadgeText, { color: colors.text }]}>
                        {t('ayahNumbered', { count: formatNumber(activeAyahNumber, isRTL) })}
                        {totalAyahCount > 0 ? ` / ${formatNumber(totalAyahCount, isRTL)}` : ''}
                      </Text>
                    </View>

                    {/* Right side controls: Prev/Next Ayah + Save (Bookmark) + Share */}
                    <View style={[modalStyles.ayahArrows, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                      {timestamps.length > 0 && (
                        <>
                          <TouchableOpacity
                            onPress={skipPrevAyah}
                            disabled={activeIndex <= 0}
                            style={[modalStyles.arrowBtn, activeIndex <= 0 && { opacity: 0.3 }]}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          >
                            <BlurView intensity={isDark ? 35 : 55} tint={isDark ? 'dark' : 'light'} style={modalStyles.glassSmallBtn}>
                              <Ionicons name={isRTL ? "chevron-forward" : "chevron-back"} size={17} color={colors.text} />
                            </BlurView>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={skipNextAyah}
                            disabled={activeIndex >= timestamps.length - 1}
                            style={[modalStyles.arrowBtn, activeIndex >= timestamps.length - 1 && { opacity: 0.3 }]}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          >
                            <BlurView intensity={isDark ? 35 : 55} tint={isDark ? 'dark' : 'light'} style={modalStyles.glassSmallBtn}>
                              <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={17} color={colors.text} />
                            </BlurView>
                          </TouchableOpacity>
                        </>
                      )}

                      {/* Save / Bookmark Button */}
                      <TouchableOpacity
                        onPress={handleToggleBookmarkCurrentAyah}
                        style={modalStyles.arrowBtn}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        accessibilityLabel={isCurrentAyahBookmarked ? (t('saved') || 'Saved') : (t('save') || 'Save')}
                      >
                        <BlurView intensity={isDark ? 35 : 55} tint={isDark ? 'dark' : 'light'} style={modalStyles.glassSmallBtn}>
                          <Ionicons
                            name={isCurrentAyahBookmarked ? "bookmark" : "bookmark-outline"}
                            size={16}
                            color={isCurrentAyahBookmarked ? colors.primary : colors.text}
                          />
                        </BlurView>
                      </TouchableOpacity>

                      {/* Share Button */}
                      <TouchableOpacity
                        onPress={handleShareCurrentAyah}
                        style={modalStyles.arrowBtn}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        accessibilityLabel={t('share') || 'Share Ayah'}
                      >
                        <BlurView intensity={isDark ? 35 : 55} tint={isDark ? 'dark' : 'light'} style={modalStyles.glassSmallBtn}>
                          <Ionicons
                            name="share-social-outline"
                            size={16}
                            color={colors.text}
                          />
                        </BlurView>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Subtle Ayah Recitation Progress Hairline */}
                  {/* Arabic text with Uthmanic font */}
                  <View style={modalStyles.arabicBox}>
                    <Text style={[modalStyles.arabicText, { color: colors.text }]} numberOfLines={5}>
                      {cleanText(activeVerse?.arabic) || activeSurahNameArabic || activeSurahName}
                    </Text>
                  </View>

                  {/* Translation text */}
                  {activeVerse?.translation ? (
                    <View style={[modalStyles.translationBox, { borderTopColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }]}>
                      <Text style={[modalStyles.translationText, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]} numberOfLines={4}>
                        {cleanText(activeVerse.translation)}
                      </Text>
                    </View>
                  ) : null}

                  {/* Tap to view full list prompt */}
                  <TouchableOpacity
                    onPress={() => setViewMode('list')}
                    activeOpacity={0.7}
                    style={[modalStyles.jumpListPrompt, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
                  >
                    <Text style={[modalStyles.jumpListPromptText, { color: colors.text }]}>
                      {t('viewList') || 'View All Verses'} • {t('tapToJump') || 'Tap to jump'}
                    </Text>
                    <Ionicons name={isRTL ? "arrow-back" : "arrow-forward"} size={14} color={colors.text} />
                  </TouchableOpacity>
                </>,
                modalStyles.glassCardInner
              )}
            </Animated.View>
          )}

          {/* MODE 2: Synced Karaoke List */}
          {viewMode === 'list' && (
            <View style={modalStyles.cardAnimatedContainer}>
              {renderLiquidCard(
                <FlatList
                  ref={listRef}
                  data={allVerses.length > 0 ? allVerses : timestamps}
                  keyExtractor={(item, idx) => `verse-${item.number || idx}`}
                  showsVerticalScrollIndicator={false}
                  initialNumToRender={12}
                  contentContainerStyle={modalStyles.listContentContainer}
                  onScroll={(e) => {
                    scrollOffsetY.current = e.nativeEvent.contentOffset.y;
                  }}
                  scrollEventThrottle={16}
                  getItemLayout={(data, index) => ({
                    length: 110,
                    offset: 110 * index,
                    index,
                  })}
                  renderItem={({ item, index }) => {
                    const verseNum = item.number || (index + 1);
                    const isCurrent = verseNum === activeAyahNumber;
                    const itemBookmarked = isBookmarked(bookmarks, activeSurahNumber, verseNum);

                    return (
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => jumpToAyahIndex(index)}
                        style={[
                          modalStyles.verseRow,
                          {
                            backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.65)',
                            borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
                          },
                          isCurrent && [
                            modalStyles.verseRowActive,
                            {
                              backgroundColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)',
                              borderColor: isDark ? 'rgba(255,255,255,0.30)' : 'rgba(0,0,0,0.18)',
                            },
                          ],
                        ]}
                      >
                        <View style={[modalStyles.verseHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 6 }}>
                            <View
                              style={[
                                modalStyles.verseNumCircle,
                                {
                                  backgroundColor: isCurrent
                                    ? (isDark ? 'rgba(255,255,255,0.95)' : colors.text)
                                    : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'),
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  modalStyles.verseNumText,
                                  {
                                    color: isCurrent
                                      ? (isDark ? '#121220' : '#FFFFFF')
                                      : colors.textSecondary,
                                  },
                                ]}
                              >
                                {formatNumber(verseNum, isRTL)}
                              </Text>
                            </View>
                            {isCurrent && (
                              <View style={[modalStyles.activePill, { flexDirection: isRTL ? 'row-reverse' : 'row', backgroundColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.06)' }]}>
                                <Ionicons name="volume-high" size={13} color={colors.text} />
                                <Text style={[modalStyles.activePillText, { color: colors.text }]}>
                                  {t('surahAudioPlaying')}
                                </Text>
                              </View>
                            )}
                          </View>

                          {/* Quick Save & Share for this Ayah row */}
                          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 4 }}>
                            <TouchableOpacity
                              activeOpacity={0.7}
                              onPress={(e) => {
                                e?.stopPropagation?.();
                                handleToggleBookmarkItem(item, verseNum);
                              }}
                              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                              style={modalStyles.verseActionBtn}
                              accessibilityLabel={itemBookmarked ? (t('saved') || 'Saved') : (t('save') || 'Save')}
                            >
                              <Ionicons
                                name={itemBookmarked ? "bookmark" : "bookmark-outline"}
                                size={16}
                                color={itemBookmarked ? colors.primary : (isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.55)')}
                              />
                            </TouchableOpacity>

                            <TouchableOpacity
                              activeOpacity={0.7}
                              onPress={(e) => {
                                e?.stopPropagation?.();
                                handleShareItem(item, verseNum);
                              }}
                              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                              style={modalStyles.verseActionBtn}
                              accessibilityLabel={t('share') || 'Share'}
                            >
                              <Ionicons
                                name="share-social-outline"
                                size={16}
                                color={isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.55)'}
                              />
                            </TouchableOpacity>
                          </View>
                        </View>

                        <Text
                          style={[
                            modalStyles.verseArabic,
                            { color: isCurrent ? colors.text : colors.textSecondary },
                          ]}
                        >
                          {cleanText(item.arabic) || `${t('ayahNumbered', { count: formatNumber(verseNum, isRTL) })}`}
                        </Text>

                        {item.translation ? (
                          <Text style={[modalStyles.verseTrans, { textAlign: isRTL ? 'right' : 'left', color: colors.textSecondary }]} numberOfLines={2}>
                            {cleanText(item.translation)}
                          </Text>
                        ) : null}
                      </TouchableOpacity>
                    );
                  }}
                />,
                modalStyles.glassListInner
              )}
            </View>
          )}

          {/* MODE 3: Queue / Surah List */}
          {viewMode === 'queue' && (
            <View style={modalStyles.cardAnimatedContainer}>
              {renderLiquidCard(
                <>
                  {/* Search input & Autoplay toggle */}
                  <View style={[modalStyles.queueTopBar, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                    <View style={[modalStyles.searchInputWrap, { flexDirection: isRTL ? 'row-reverse' : 'row', backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)', borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)', borderWidth: 1 }]}>
                      <Ionicons
                        name="search"
                        size={16}
                        color={colors.textSecondary}
                        style={isRTL ? { marginLeft: 6 } : { marginRight: 6 }}
                      />
                      <TextInput
                        style={[modalStyles.searchInput, { textAlign: isRTL ? 'right' : 'left', color: colors.text }]}
                        placeholder={t('searchSurah') || 'Search surah...'}
                        placeholderTextColor={colors.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                      />
                      {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                          <Ionicons name="close-circle" size={16} color={colors.textSecondary} />
                        </TouchableOpacity>
                      )}
                    </View>

                    {/* Autoplay toggle switch */}
                    <View style={[modalStyles.autoplayRow, { flexDirection: isRTL ? 'row-reverse' : 'row', backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)', borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)', borderWidth: 1 }]}>
                      <Text style={[modalStyles.autoplayText, { color: colors.textSecondary }]}>
                        {t('autoplayNext') || 'Autoplay'}
                      </Text>
                      <Switch
                        value={autoplayNext}
                        onValueChange={(value) => {
                          setAutoplayNext(value);
                          saveSettings({ autoPlay: value }).catch(() => {});
                        }}
                        trackColor={{
                          false: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.10)',
                          true: isDark ? 'rgba(255,255,255,0.70)' : 'rgba(0,0,0,0.70)',
                        }}
                        thumbColor="#FFF"
                        style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
                      />
                    </View>
                  </View>

                  {/* Up Next Quick Card (if not searching) */}
                  {!searchQuery && nextSurah && (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={[
                        modalStyles.upNextCard,
                        {
                          borderColor: isDark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.10)',
                          flexDirection: isRTL ? 'row-reverse' : 'row',
                          backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.70)',
                        },
                      ]}
                      onPress={() => playSurah(nextSurah.number)}
                    >
                      <View style={[modalStyles.upNextLeft, isRTL && { alignItems: 'flex-end' }]}>
                        <View style={[modalStyles.upNextTag, { backgroundColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)', flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                          <Ionicons name={isRTL ? "play-skip-back" : "play-skip-forward"} size={12} color={colors.text} />
                          <Text style={[modalStyles.upNextTagText, { color: colors.text }]}>
                            {t('upNext') || 'Up Next'}
                          </Text>
                        </View>
                        <Text style={[modalStyles.upNextTitle, { color: colors.text }, isRTL && { textAlign: 'right' }]}>
                          {formatNumber(nextSurah.number, isRTL)}. {isRTL ? nextSurah.arabicName : nextSurah.name}
                        </Text>
                        <Text style={[modalStyles.upNextSubtitle, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>
                          {nextSurah.type} • {t('ayahNumbered', { count: formatNumber(nextSurah.ayahs, isRTL) })}
                        </Text>
                      </View>
                      <View style={[modalStyles.upNextPlayBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.95)' : colors.text }, isRTL ? { marginRight: 10, marginLeft: 0 } : { marginLeft: 10, marginRight: 0 }]}>
                        <Ionicons name="play" size={16} color={isDark ? '#121220' : '#FFFFFF'} style={isRTL ? { marginRight: 2 } : { marginLeft: 2 }} />
                      </View>
                    </TouchableOpacity>
                  )}

                  {/* Surahs List */}
                  <FlatList
                    data={filteredChapters}
                    keyExtractor={(item) => `surah-queue-${item.number}`}
                    showsVerticalScrollIndicator={false}
                    initialNumToRender={15}
                    contentContainerStyle={modalStyles.listContentContainer}
                    onScroll={(e) => {
                      scrollOffsetY.current = e.nativeEvent.contentOffset.y;
                    }}
                    scrollEventThrottle={16}
                    renderItem={({ item }) => {
                      const isCurrent = item.number === activeSurahNumber;

                      return (
                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={() => playSurah(item.number)}
                          style={[
                            modalStyles.surahQueueRow,
                            {
                              flexDirection: isRTL ? 'row-reverse' : 'row',
                              backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.65)',
                              borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
                            },
                            isCurrent && [
                              modalStyles.surahQueueRowActive,
                              {
                                backgroundColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)',
                                borderColor: isDark ? 'rgba(255,255,255,0.30)' : 'rgba(0,0,0,0.18)',
                              },
                            ],
                          ]}
                        >
                          <View style={[modalStyles.surahQueueLeft, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                            <View
                              style={[
                                modalStyles.surahQueueNum,
                                {
                                  backgroundColor: isCurrent
                                    ? (isDark ? 'rgba(255,255,255,0.95)' : colors.text)
                                    : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'),
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  modalStyles.surahQueueNumText,
                                  {
                                    color: isCurrent
                                      ? (isDark ? '#121220' : '#FFFFFF')
                                      : colors.textSecondary,
                                  },
                                ]}
                              >
                                {formatNumber(item.number, isRTL)}
                              </Text>
                            </View>

                            <View style={[{ flex: 1, paddingHorizontal: 10 }, isRTL && { alignItems: 'flex-end' }]}>
                              <Text
                                style={[
                                  modalStyles.surahQueueName,
                                  { color: isCurrent ? colors.text : colors.textSecondary },
                                  isRTL && { textAlign: 'right' },
                                  isCurrent && { fontWeight: '800' },
                                ]}
                                numberOfLines={1}
                              >
                                {isRTL ? item.arabicName : item.name}
                              </Text>
                              <Text style={[modalStyles.surahQueueMeta, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>
                                {item.type} • {t('ayahNumbered', { count: formatNumber(item.ayahs, isRTL) })}
                              </Text>
                            </View>
                          </View>

                          <View style={[modalStyles.surahQueueRight, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                            <Text style={[modalStyles.surahQueueArabic, { color: colors.textSecondary }, isRTL && { textAlign: 'left', fontFamily: undefined, fontSize: 13 }]}>
                              {isRTL ? item.name : item.arabicName}
                            </Text>
                            {isCurrent && (
                              <View style={isRTL ? { paddingRight: 4 } : { paddingLeft: 4 }}>
                                <Ionicons name="volume-medium" size={14} color={colors.text} />
                              </View>
                            )}
                          </View>
                        </TouchableOpacity>
                      );
                    }}
                  />
                </>,
                modalStyles.glassListInner
              )}
            </View>
          )}

        </View>

        {/* ── View Mode Selector (Ayah / Verses / Surahs) ── */}
        {renderModeSelector()}

        {/* ── Liquid Glass Controls Panel (Seek + Buttons) ── */}
        {renderControlsPanel()}

        {/* Safe area spacer */}
        <View style={{ height: Math.max(insets.bottom, 10) }} />

        {/* ── Sleep Timer Modal Sheet ── */}
        <Modal
          visible={sleepTimerModalOpen}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setSleepTimerModalOpen(false)}
        >
          <TouchableOpacity
            style={modalStyles.sleepTimerBackdrop}
            activeOpacity={1}
            onPress={() => setSleepTimerModalOpen(false)}
          >
            <View
              style={[
                modalStyles.sleepTimerContainer,
                {
                  paddingBottom: insets.bottom + 20,
                  borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
                },
              ]}
              onStartShouldSetResponder={() => true}
            >
              <BlurView
                intensity={isDark ? 60 : 85}
                tint={isDark ? 'dark' : 'light'}
                style={StyleSheet.absoluteFillObject}
              />
              <View
                style={[
                  StyleSheet.absoluteFillObject,
                  { backgroundColor: isDark ? 'rgba(12,12,18,0.85)' : 'rgba(255,255,255,0.88)' },
                ]}
              />

              {/* Header */}
              <View style={[modalStyles.sheetHeader, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                <View style={[modalStyles.sheetTitleRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                  <Ionicons name="moon" size={20} color={colors.text} />
                  <Text style={[modalStyles.sheetTitle, { color: colors.text }]}>{t('sleepTimer') || 'Sleep Timer'}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setSleepTimerModalOpen(false)}
                  style={[modalStyles.sheetCloseBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' }]}
                >
                  <Ionicons name="close" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <Text style={[modalStyles.sheetSubtitle, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>
                {t('sleepTimerDesc') || 'Stop playing audio after a set time'}
              </Text>

              {/* Options */}
              <View style={modalStyles.sheetOptions}>
                {SLEEP_TIMER_OPTIONS.map((opt) => {
                  const isSelected = sleepTimerType === opt.key;
                  const label = opt.isEnd
                    ? (t('sleepTimerEndSurah') || 'End of this Surah')
                    : (t('minutesCount', { count: opt.minutes }) || `${opt.minutes} minutes`);

                  return (
                    <TouchableOpacity
                      key={`sleep-opt-${opt.key}`}
                      activeOpacity={0.7}
                      style={[
                        modalStyles.sheetOptionRow,
                        {
                          flexDirection: isRTL ? 'row-reverse' : 'row',
                          backgroundColor: isSelected
                            ? (isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.06)')
                            : (isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)'),
                          borderColor: isSelected
                            ? (isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.20)')
                            : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)'),
                        },
                      ]}
                      onPress={() => setSleepTimer(opt.key)}
                    >
                      <View style={[modalStyles.sheetOptionLeft, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                        <Ionicons
                          name={opt.isEnd ? "book-outline" : "timer-outline"}
                          size={18}
                          color={isSelected ? colors.text : colors.textSecondary}
                        />
                        <Text
                          style={[
                            modalStyles.sheetOptionText,
                            { color: colors.text },
                            isRTL && { textAlign: 'right' },
                            isSelected && { fontWeight: '700' },
                          ]}
                        >
                          {label}
                        </Text>
                      </View>

                      {isSelected && (
                        <Ionicons name="checkmark-circle" size={20} color={colors.text} />
                      )}
                    </TouchableOpacity>
                  );
                })}

                {/* Turn Off Timer Button (if active) */}
                {sleepTimerType !== null && (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    style={[modalStyles.sheetTurnOffBtn, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}
                    onPress={() => setSleepTimer('off')}
                  >
                    <Ionicons name="close-circle-outline" size={18} color="#EF4444" />
                    <Text style={modalStyles.sheetTurnOffText}>
                      {t('sleepTimerOff') || 'Turn Off Timer'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* ── Ayah Share Modal ── */}
        {shareModalOpen && verseToShare && (
          <VerseShareModal
            visible={shareModalOpen}
            onClose={() => setShareModalOpen(false)}
            verse={verseToShare}
          />
        )}
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
});

// ─── Styles ──────────────────────────────────────
const modalStyles = StyleSheet.create({
  sheetRoot: {
    flex: 1,
  },
  sheetBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheetBackdropTouch: {
    flex: 1,
  },
  sheetContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    borderTopLeftRadius: 38,
    borderTopRightRadius: 38,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
  },
  sheetSpecularTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    zIndex: 2,
  },
  dragHandle: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
    width: '100%',
  },
  dragHandleBar: {
    width: 38,
    height: 5,
    borderRadius: 2.5,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
    paddingTop: 4,
  },
  headerSpacer: {
    minWidth: 88,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 88,
    justifyContent: 'flex-end',
  },
  headerActionBtnWrap: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  glassActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 38,
    minWidth: 38,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    gap: 4,
  },
  sleepBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  speedText: {
    fontSize: 13,
    fontWeight: '800',
  },

  // Mode Selector Tabs (Matches LiquidGlassTabBar)
  modeSelectorOuter: {
    alignItems: 'center',
    marginVertical: 8,
  },
  modeGlassShell: {
    height: 46,
    borderRadius: 23,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  modeBlurShell: {
    height: 46,
    borderRadius: 23,
    borderCurve: 'continuous',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  modeSolidShell: {
    height: 46,
    borderRadius: 23,
    borderCurve: 'continuous',
    borderWidth: 1,
    elevation: 8,
    overflow: 'hidden',
  },
  modeInnerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    width: '100%',
    paddingHorizontal: 4,
    position: 'relative',
  },
  modeInnerBarRTL: {
    flexDirection: 'row-reverse',
  },
  glassBubble: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    height: 38,
    borderRadius: 19,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    zIndex: 1,
  },
  modeTabButton: {
    flex: 1,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    backgroundColor: 'transparent',
  },
  modeTabContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  modeTabText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Cairo_600SemiBold',
    letterSpacing: 0.1,
  },
  specularHighlight: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: StyleSheet.hairlineWidth,
    borderRadius: 1,
  },

  // Main Content Container
  mainContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 4,
    justifyContent: 'center',
  },

  // Liquid Glass Cards Shells
  cardAnimatedContainer: {
    flex: 1,
  },
  cardGlassShell: {
    flex: 1,
    borderRadius: 24,
    borderCurve: 'continuous',
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  cardBlurShell: {
    flex: 1,
    borderRadius: 24,
    borderCurve: 'continuous',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.22)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 26,
    justifyContent: 'space-between',
  },
  cardSolidShell: {
    flex: 1,
    borderRadius: 24,
    borderCurve: 'continuous',
    overflow: 'hidden',
    borderWidth: 1,
    elevation: 8,
    justifyContent: 'space-between',
  },
  glassCardInner: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  ayahBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  ayahBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
  },
  ayahBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  ayahArrows: {
    flexDirection: 'row',
    gap: 6,
  },
  arrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  glassSmallBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  arabicBox: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 10,
  },
  arabicText: {
    fontFamily: 'Amiri_700Bold',
    fontSize: 23,
    textAlign: 'center',
    lineHeight: 44,
  },
  translationBox: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  translationText: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 21,
    fontWeight: '500',
  },
  jumpListPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 8,
  },
  jumpListPromptText: {
    fontSize: 12,
    fontWeight: '700',
  },

  // MODE 2 & 3 Shared Inner
  glassListInner: {
    flex: 1,
    padding: 12,
  },
  listContentContainer: {
    paddingBottom: 10,
  },

  // MODE 2: Synced Karaoke List
  listWrapper: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
  },
  verseRow: {
    padding: 12,
    borderRadius: 16,
    marginBottom: 8,
    borderWidth: 1,
  },
  verseRowActive: {
    borderWidth: 1.5,
  },
  verseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  verseNumCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verseNumText: {
    fontSize: 12,
    fontWeight: '700',
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  activePillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  verseActionBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verseArabic: {
    fontFamily: 'Amiri_700Bold',
    fontSize: 19,
    textAlign: 'right',
    lineHeight: 34,
  },
  verseTrans: {
    fontSize: 12,
    marginTop: 4,
    lineHeight: 18,
  },

  // MODE 3: Queue / Surah List
  queueWrapper: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
  },
  queueTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 10,
    height: 38,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    paddingVertical: 0,
  },
  autoplayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    borderRadius: 12,
    paddingHorizontal: 8,
    height: 38,
  },
  autoplayText: {
    fontSize: 11,
    fontWeight: '600',
  },
  upNextCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  upNextLeft: {
    flex: 1,
  },
  upNextTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 4,
  },
  upNextTagText: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  upNextTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  upNextSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  upNextPlayBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  surahQueueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginBottom: 6,
    borderWidth: 1,
  },
  surahQueueRowActive: {
    borderWidth: 1.5,
  },
  surahQueueLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  surahQueueNum: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  surahQueueNumText: {
    fontSize: 12,
    fontWeight: '700',
  },
  surahQueueName: {
    fontSize: 14,
    fontWeight: '700',
  },
  surahQueueMeta: {
    fontSize: 11,
    marginTop: 2,
  },
  surahQueueRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  surahQueueArabic: {
    fontFamily: 'Amiri_700Bold',
    fontSize: 17,
  },

  // Liquid Glass Controls Panel (Matches LiquidGlassTabBar)
  controlsOuterWrap: {
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 4,
  },
  controlsGlassShell: {
    borderRadius: 28,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  controlsBlurShell: {
    borderRadius: 28,
    borderCurve: 'continuous',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.20,
    shadowRadius: 30,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  controlsSolidShell: {
    borderRadius: 28,
    borderCurve: 'continuous',
    borderWidth: 1,
    elevation: 12,
    overflow: 'hidden',
  },
  controlsInnerWrap: {
    paddingTop: 14,
    paddingBottom: 6,
  },

  // Seek Bar
  seekContainer: {
    paddingHorizontal: 16,
    marginBottom: 6,
  },
  seekTrack: {
    height: 38,
    justifyContent: 'center',
    position: 'relative',
  },
  seekTrackBg: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 4,
    borderRadius: 2,
  },
  seekTrackFill: {
    position: 'absolute',
    left: 0,
    height: 4,
    borderRadius: 2,
  },
  seekThumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    marginLeft: -7,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 0,
    marginTop: 2,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Controls
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 8,
  },
  ayahNavBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
  },
  sideBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
  },
  playBtn: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 10,
  },

  // Error
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F97316',
  },

  // Sleep Timer Sheet
  sleepTimerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sleepTimerContainer: {
    borderTopLeftRadius: 38,
    borderTopRightRadius: 38,
    paddingTop: 20,
    paddingHorizontal: 22,
    borderTopWidth: 1,
    overflow: 'hidden',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sheetTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  sheetCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetSubtitle: {
    fontSize: 13,
    marginBottom: 16,
  },
  sheetOptions: {
    gap: 8,
  },
  sheetOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  sheetOptionRowActive: {
    borderWidth: 1.5,
  },
  sheetOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sheetOptionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  sheetTurnOffBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    marginTop: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  sheetTurnOffText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#EF4444',
  },
});

export default SurahAudioPlayer;
