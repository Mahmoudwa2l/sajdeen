import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, Animated, StyleSheet,
  Modal, StatusBar, ActivityIndicator, FlatList, Dimensions, Platform
} from 'react-native';
import { PanGestureHandler, State, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles } from './SurahScreen.styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import useVerses from '../../hooks/useVerses';
import {
  getBookmarks, toggleBookmark, isBookmarked, setLastRead,
  getSettings, getSelectedReciter,
} from '../../services/quranStorage';

import QuranSettingsModal from '../../components/QuranSettingsModal';
import VerseShareModal from '../../components/VerseShareModal';
import SurahAudioPlayer from '../../components/SurahAudioPlayer';
import MemorizationAyah from '../../components/MemorizationAyah';

import { formatNumber } from '../../utils/formatUtils';
import { useGlobalAudio } from '../../utils/GlobalAudioContext';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import TrackPlayer, {
  State as TrackPlayerState,
  usePlaybackState,
  useProgress,
  useActiveTrack,
} from 'react-native-track-player';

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
} catch (e) {}

const FONT_SIZE_MAP = { small: 22, medium: 26, large: 32 };

const QDC_RECITER_ID_MAP = {
  'ar.alafasy': 7,
  'ar.abdurrahmaansudais': 3,
  'ar.saoodshuraym': 10,
  'ar.minshawi': 9,
  'ar.minshawimujawwad': 8,
  'ar.husary': 6,
  'ar.husarymujawwad': 6,
  'ar.abdulbasitmurattal': 2,
  'ar.abdulsamad': 1,
  'ar.shaatree': 4,
  'ar.hanirifai': 5,
};

const renderArabicText = (text, defaultColor, fontSize, showTajweed, style) => {
  if (!showTajweed || !text.includes('<span')) {
    return (
      <Text style={[style, { color: defaultColor, fontSize, lineHeight: fontSize * 2.1 }]}>
        {text}
      </Text>
    );
  }

  // Regex to match span tags
  const regex = /(<span style="color:#[0-9a-fA-F]+">.*?<\/span>)/g;
  const parts = text.split(regex);

  return (
    <Text style={[style, { color: defaultColor, fontSize, lineHeight: fontSize * 2.1 }]}>
      {parts.map((part, index) => {
        const match = part.match(/<span style="color:#([0-9a-fA-F]+)">(.*?)<\/span>/);
        if (match) {
          const color = `#${match[1]}`;
          const val = match[2];
          return (
            <Text key={index} style={{ color }}>
              {val}
            </Text>
          );
        }
        return part;
      })}
    </Text>
  );
};

/**
 * SurahScreen — full-screen modal Quran reader.
 * Props:
 *   visible            {boolean}
 *   surahNumber        {number}
 *   initialAyahNumber  {number}  – optional, for jumping to a specific position
 *   allChapters        {Array}   – from useChapters hook
 *   onClose            {function}
 *   onNavigate         {function(num)}
 *   quranMode          {'reading'|'memorization'} – current Quran mode (managed by QuranScreen)
 *   onModeSwitch       {function} – callback to toggle mode (managed by QuranScreen)
 */
const SurahScreen = ({ visible, surahNumber, initialAyahNumber = null, allChapters = [], onClose, onNavigate, quranMode = 'reading', onModeSwitch }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const ayahLayouts = useRef({});

  // ─── Global Audio Context (for persistent mini-player) ───
  const { setSurahScreenActive } = useGlobalAudio();

  // ─── Persisted settings ───────────────────
  const [reciterSlug, setReciterSlug] = useState('ar.alafasy');
  const [reciterName, setReciterName] = useState('Mishary Rashid Alafasy');
  const [showTranslit, setShowTranslit] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showTajweed, setShowTajweed] = useState(false);
  const [arabicFontSize, setArabicFontSize] = useState(FONT_SIZE_MAP.medium);

  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [verseToShare, setVerseToShare] = useState(null);

  // ─── Memorization Mode ────────────────────
  const [revealedAyahs, setRevealedAyahs] = useState(new Set());

  // Highlight state for jumped ayahs
  const [highlightedAyah, setHighlightedAyah] = useState(initialAyahNumber);

  useEffect(() => {
    if (initialAyahNumber) {
      setHighlightedAyah(initialAyahNumber);
    }
  }, [initialAyahNumber, visible]);

  useEffect(() => {
    if (highlightedAyah !== null) {
      const timer = setTimeout(() => setHighlightedAyah(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [highlightedAyah]);

  // ─── Swipe to close animation ──────────────
  const SCREEN_WIDTH = Dimensions.get('window').width;
  const slideAnim = useRef(new Animated.Value(SCREEN_WIDTH)).current;
  const isDismissing = useRef(false);

  useEffect(() => {
    if (visible) {
      isDismissing.current = false;
      slideAnim.setValue(SCREEN_WIDTH);
      Animated.spring(slideAnim, {
        toValue: 0,
        damping: 30,
        stiffness: 300,
        mass: 1,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const dismissScreen = useCallback(() => {
    if (isDismissing.current) return;
    isDismissing.current = true;
    Animated.timing(slideAnim, {
      toValue: SCREEN_WIDTH,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      onClose();
    });
  }, [onClose]);

  const onGestureEvent = (e) => {
    const { translationX } = e.nativeEvent;
    // In RTL / LTR layout, drag right to dismiss requires intentional swipe (>20px offset)
    if (translationX > 20) {
      slideAnim.setValue(translationX);
    }
  };

  const onHandlerStateChange = (e) => {
    if (e.nativeEvent.oldState === State.ACTIVE) {
      const { translationX, velocityX } = e.nativeEvent;
      if (translationX > SCREEN_WIDTH * 0.35 || velocityX > 750) {
        dismissScreen();
      } else {
        Animated.spring(slideAnim, {
          toValue: 0,
          damping: 30,
          stiffness: 300,
          mass: 1,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  // ─── Data & audio (reciter-aware) ────────
  const { verses, loading, error, reload: reloadVerses } = useVerses(surahNumber, reciterSlug, showTajweed);

  // ─── Bookmarks ───────────────────────────
  const [bookmarks, setBookmarks] = useState([]);

  // ─── Load settings & reciter on open ─────
  useEffect(() => {
    if (!visible) return;
    Promise.all([getSettings(), getSelectedReciter(), getBookmarks()]).then(
      ([s, r, bk]) => {
        setShowTranslit(s.showTransliteration ?? true);
        setShowTranslation(s.showTranslation ?? true);
        setShowTajweed(s.showTajweed ?? false);
        setArabicFontSize(FONT_SIZE_MAP[s.fontSize] ?? FONT_SIZE_MAP.medium);
        setReciterSlug(r.id ?? 'ar.alafasy');   // stored as {id, name}
        setReciterName(r.name ?? 'Mishary Rashid Alafasy');
        setBookmarks(bk);
      }
    );
  }, [visible]);

  // ─── Chapter meta ─────────────────────────
  const chapterMeta = allChapters.find((c) => c.number === surahNumber);
  const prevChapter = allChapters.find((c) => c.number === (surahNumber ?? 0) - 1) ?? null;
  const nextChapter = allChapters.find((c) => c.number === (surahNumber ?? 0) + 1) ?? null;

  // ─── Notify GlobalAudioContext that SurahScreen is active ─────
  useEffect(() => {
    setSurahScreenActive(visible);
    return () => {
      setSurahScreenActive(false);
    };
  }, [visible, setSurahScreenActive]);

  // ─── Audio Player & Mini Player State ─────
  const audioPlayerRef = useRef(null);
  const playbackState = usePlaybackState();
  const isPlaying = playbackState?.state === TrackPlayerState.Playing || playbackState === TrackPlayerState.Playing;
  const isBuffering = playbackState?.state === TrackPlayerState.Buffering || playbackState?.state === TrackPlayerState.Loading || playbackState === TrackPlayerState.Buffering || playbackState === TrackPlayerState.Loading;
  const isPaused = playbackState?.state === TrackPlayerState.Paused || playbackState === TrackPlayerState.Paused;
  const { position, duration } = useProgress(100);
  const activeTrack = useActiveTrack();
  const [miniPlayerDismissed, setMiniPlayerDismissed] = useState(false);
  const [activeRecitingAyah, setActiveRecitingAyah] = useState(null);
  const [playerTimestamps, setPlayerTimestamps] = useState([]);
  const [surahAudioPlayerOpen, setSurahAudioPlayerOpen] = useState(false);

  useEffect(() => {
    if (isPlaying) {
      setMiniPlayerDismissed(false);
    }
  }, [isPlaying]);

  const canUseGlass =
    Platform.OS === 'ios' &&
    GlassView !== null &&
    (typeof isLiquidGlassAvailable === 'function' ? isLiquidGlassAvailable() : false) &&
    (typeof isGlassEffectAPIAvailable === 'function' ? isGlassEffectAPIAvailable() : false);

  const isAudioActive = Boolean(isPlaying || isPaused || isBuffering || (position > 0 && duration > 0));
  const showMiniPlayer = !surahAudioPlayerOpen && isAudioActive && !miniPlayerDismissed;

  const playingSurahNumber = useMemo(() => {
    if (activeTrack?.id && typeof activeTrack.id === 'string' && activeTrack.id.startsWith('surah-')) {
      const num = parseInt(activeTrack.id.replace('surah-', ''), 10);
      if (!isNaN(num)) return num;
    }
    return surahNumber;
  }, [activeTrack, surahNumber]);

  // Fetch or sync timestamps for active surah & reciter so ayah-level progress is always available
  useEffect(() => {
    let isCancelled = false;
    const fetchTimestampsIfMissing = async () => {
      if (!isAudioActive || (playerTimestamps && playerTimestamps.length > 0)) return;
      try {
        const reciterId = QDC_RECITER_ID_MAP[reciterSlug] || 7;
        const res = await fetch(
          `https://api.quran.com/api/v4/chapter_recitations/${reciterId}/${playingSurahNumber}?segments=true`
        );
        if (res.ok) {
          const json = await res.json();
          if (!isCancelled && Array.isArray(json?.audio_file?.timestamps) && json.audio_file.timestamps.length > 0) {
            setPlayerTimestamps(json.audio_file.timestamps);
          }
        }
      } catch (e) {}
    };
    fetchTimestampsIfMissing();
    return () => { isCancelled = true; };
  }, [isAudioActive, playerTimestamps, reciterSlug, playingSurahNumber]);

  useEffect(() => {
    setPlayerTimestamps([]);
  }, [playingSurahNumber, reciterSlug]);

  const playingChapterMeta = useMemo(() => {
    if (allChapters && allChapters.length > 0) {
      return allChapters.find((c) => c.number === playingSurahNumber) || chapterMeta;
    }
    return chapterMeta;
  }, [allChapters, playingSurahNumber, chapterMeta]);

  // Active Ayah timing segment for the current playback position
  const currentAyahTiming = useMemo(() => {
    if (!playerTimestamps || playerTimestamps.length === 0) return null;
    const posMs = position * 1000;
    const item = playerTimestamps.find(
      (t) => posMs >= t.timestamp_from && posMs < t.timestamp_to
    );
    if (item) return item;
    if (posMs < playerTimestamps[0].timestamp_from) return playerTimestamps[0];
    return playerTimestamps[playerTimestamps.length - 1];
  }, [playerTimestamps, position]);

  // Synchronize active reciting ayah with live timing
  useEffect(() => {
    if (currentAyahTiming?.verse_key) {
      const num = parseInt(currentAyahTiming.verse_key.split(':')[1], 10);
      if (!isNaN(num) && num !== activeRecitingAyah) {
        setActiveRecitingAyah(num);
      }
    }
  }, [currentAyahTiming, activeRecitingAyah]);

  const miniSurahTitle = playingChapterMeta
    ? (isRTL ? playingChapterMeta.arabicName : playingChapterMeta.name)
    : (activeTrack?.title || '');
  const miniReciterTitle = activeTrack?.artist || reciterName;

  // Ayah-level progress (0% to 100% for the current reciting ayah)
  const ayahProgressPercent = useMemo(() => {
    if (currentAyahTiming) {
      const ayahDurationMs = currentAyahTiming.timestamp_to - currentAyahTiming.timestamp_from;
      if (ayahDurationMs > 0) {
        const elapsedMs = (position * 1000) - currentAyahTiming.timestamp_from;
        return Math.min(100, Math.max(0, (elapsedMs / ayahDurationMs) * 100));
      }
    }
    // Proportional ayah fallback if whole verses list is available
    const totalAyahs = verses?.length || playingChapterMeta?.ayahs || 0;
    if (totalAyahs > 0 && duration > 0) {
      const surahProgress = position / duration;
      const ayahIdx = Math.min(totalAyahs - 1, Math.floor(surahProgress * totalAyahs));
      const ayahFraction = (surahProgress * totalAyahs) - ayahIdx;
      return Math.min(100, Math.max(0, ayahFraction * 100));
    }
    // Fallback to Surah progress if timestamps & verse counts are unavailable
    return duration > 0 ? Math.min(100, Math.max(0, (position / duration) * 100)) : 0;
  }, [currentAyahTiming, position, duration, verses, playingChapterMeta]);

  const handleMiniTogglePlay = useCallback(async (e) => {
    e?.stopPropagation?.();
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (hErr) {}
    try {
      if (isPlaying) {
        await TrackPlayer.pause();
      } else {
        await TrackPlayer.play();
      }
    } catch (err) {}
  }, [isPlaying]);

  const handleMiniPrevSurah = useCallback((e) => {
    e?.stopPropagation?.();
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (hErr) {}
    if (audioPlayerRef.current?.skipPrevSurah) {
      audioPlayerRef.current.skipPrevSurah();
    } else {
      const prevNum = playingSurahNumber > 1 ? playingSurahNumber - 1 : 114;
      if (typeof onNavigate === 'function') {
        onNavigate(prevNum);
      }
    }
  }, [playingSurahNumber, onNavigate]);

  const handleMiniNextSurah = useCallback((e) => {
    e?.stopPropagation?.();
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (hErr) {}
    if (audioPlayerRef.current?.skipNextSurah) {
      audioPlayerRef.current.skipNextSurah();
    } else {
      const nextNum = playingSurahNumber < 114 ? playingSurahNumber + 1 : 1;
      if (typeof onNavigate === 'function') {
        onNavigate(nextNum);
      }
    }
  }, [playingSurahNumber, onNavigate]);

  const handleStopMiniPlayer = useCallback(async (e) => {
    e?.stopPropagation?.();
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (hErr) {}
    try {
      await TrackPlayer.reset();
    } catch (err) {}
    setMiniPlayerDismissed(true);
  }, []);

  // ─── Reset layouts on surah change ────────
  useEffect(() => {
    ayahLayouts.current = {};
    setRevealedAyahs(new Set());
  }, [surahNumber]);

  // ─── Reset memorization state when screen closes ──
  useEffect(() => {
    if (!visible) {
      setRevealedAyahs(new Set());
    }
  }, [visible]);

  // ─── Mode switch handler (delegates to parent) ────
  const handleModeSwitch = useCallback(() => {
    onModeSwitch?.();
    setRevealedAyahs(new Set());
  }, [onModeSwitch]);

  // ─── Reveal/hide ayah in memorization ─────
  const handleRevealAyah = useCallback((ayahNumber) => {
    setRevealedAyahs((prev) => {
      const next = new Set(prev);
      next.add(ayahNumber);
      return next;
    });
  }, []);

  const handleRevealAll = useCallback(() => {
    if (!verses.length) return;
    setRevealedAyahs(new Set(verses.map((v) => v.number)));
  }, [verses]);

  const handleHideAll = useCallback(() => {
    setRevealedAyahs(new Set());
  }, []);

  // ─── Initial Index Memo ─────────────────
  const initialIndex = useMemo(() => {
    if (initialAyahNumber && verses && verses.length > 0) {
      const idx = verses.findIndex((v) => v.number === initialAyahNumber);
      return idx !== -1 ? idx : 0;
    }
    return 0;
  }, [initialAyahNumber, verses]);

  // ─── Initial Jump ────────────────────────
  useEffect(() => {
    let timer;
    if (visible && verses.length > 0 && initialAyahNumber) {
      const idx = verses.findIndex(v => v.number === initialAyahNumber);
      if (idx !== -1) {
        try {
          scrollRef.current?.scrollToIndex({
            index: idx,
            animated: false,
            viewPosition: 0.1,
          });
        } catch (e) {
          // onScrollToIndexFailed will handle fallback instantly with animated: false
        }

        timer = setTimeout(() => {
          try {
            scrollRef.current?.scrollToIndex({
              index: idx,
              animated: false,
              viewPosition: 0.1,
            });
          } catch (e) {}
        }, 50);
      }
    }
    return () => clearTimeout(timer);
  }, [visible, verses.length, initialAyahNumber]);

  // ─── Track last read on open ─────────────
  useEffect(() => {
    if (visible && surahNumber) {
      setLastRead({
        surahId: surahNumber,
        surahName: chapterMeta?.name || '',
        surahNameArabic: chapterMeta?.arabicName || chapterMeta?.name || '',
        ayahNumber: initialAyahNumber || 1,
        juz: chapterMeta?.juz || 1,
      });
    }
  }, [visible, chapterMeta, surahNumber, initialAyahNumber]);


  // ─── Track last read on scroll ───────────
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems && viewableItems.length > 0) {
      const firstVisible = viewableItems[0]?.item;
      if (firstVisible && typeof firstVisible.number === 'number') {
        setLastRead({
          surahId: surahNumber,
          surahName: chapterMeta?.name || '',
          surahNameArabic: chapterMeta?.arabicName || chapterMeta?.name || '',
          ayahNumber: firstVisible.number,
          juz: chapterMeta?.juz || 1,
        });
      }
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  // ─── Track last read on verse tap & play from selected ayah ───
  const onAyahPress = useCallback(async (verse, index) => {
    const isThisAyahActive = isPlaying && isAudioActive && playingSurahNumber === surahNumber && activeRecitingAyah === verse.number;
    if (isThisAyahActive) {
      try {
        await TrackPlayer.pause();
      } catch (e) {}
      return;
    }

    setMiniPlayerDismissed(false);
    if (audioPlayerRef.current?.playFromAyah) {
      audioPlayerRef.current.playFromAyah(verse.number, surahNumber);
    }

    await setLastRead({
      surahId: surahNumber,
      surahName: chapterMeta?.name || '',
      surahNameArabic: chapterMeta?.arabicName || chapterMeta?.name || '',
      ayahNumber: verse.number,
      juz: chapterMeta?.juz || 1,
    });
  }, [isPlaying, isAudioActive, playingSurahNumber, surahNumber, activeRecitingAyah, chapterMeta]);

  // ─── Bookmark ayah ───────────────────────
  const onBookmarkAyah = useCallback(async (verse) => {
    const updated = await toggleBookmark({
      surahId: surahNumber,
      surahName: chapterMeta?.name ?? '',
      ayahNumber: verse.number,
      arabic: verse.arabic,
    });
    setBookmarks(updated);
  }, [surahNumber, chapterMeta]);

  // ─── Share ayah ──────────────────────────
  const handleShareAyah = useCallback((verse) => {
    setVerseToShare({
      arabic: verse.arabic,
      english: verse.translation || '',
      reference: `${chapterMeta?.name ?? ''} ${surahNumber}:${verse.number}`
    });
    setShareModalOpen(true);
  }, [chapterMeta, surahNumber]);

  // ─── Settings changed callback ────────────
  const onSettingsChange = useCallback((updated) => {
    if (updated.showTransliteration !== undefined) setShowTranslit(updated.showTransliteration);
    if (updated.showTranslation !== undefined) setShowTranslation(updated.showTranslation);
    if (updated.showTajweed !== undefined) setShowTajweed(updated.showTajweed);
    if (updated.fontSize) setArabicFontSize(FONT_SIZE_MAP[updated.fontSize] ?? FONT_SIZE_MAP.medium);
    if (updated.reciter?.id) {
       setReciterSlug(updated.reciter.id);
       setReciterName(updated.reciter.name ?? '');
    }
    if (updated.quranMode) {
      // Delegate mode switch to parent QuranScreen
      if (updated.quranMode !== quranMode) {
        onModeSwitch?.();
      }
      setRevealedAyahs(new Set());
    }
  }, [quranMode, onModeSwitch]);

  // ─── Surah selected from audio player ────
  const handleSelectSurahFromPlayer = useCallback((newNum) => {
    if (typeof onNavigate === 'function') {
      onNavigate(newNum);
    }
  }, [onNavigate]);

  const typeLabel = chapterMeta
    ? chapterMeta.type === 'Makkiyah' ? t('mekkah') : t('madinah')
    : '';


  // ─── Render individual ayah ───────────────
  const renderAyah = useCallback(({ item: ayah, index }) => {
    const isHighlighted = ayah.number === highlightedAyah;
    const bookmarked = isBookmarked(bookmarks, surahNumber, ayah.number);
    const isThisAyahPlaying = isPlaying && isAudioActive && playingSurahNumber === surahNumber && activeRecitingAyah === ayah.number;

    // ── Memorization Mode rendering ──
    if (quranMode === 'memorization') {
      return (
        <MemorizationAyah
          ayah={ayah}
          index={index}
          isActive={isThisAyahPlaying}
          isPlaying={isThisAyahPlaying}
          isRevealed={revealedAyahs.has(ayah.number)}
          isBookmarked={bookmarked}
          onReveal={handleRevealAyah}
          onAyahPress={onAyahPress}
          onBookmarkAyah={onBookmarkAyah}
          onShareAyah={handleShareAyah}
          onLayout={(e) => { ayahLayouts.current[index] = e.nativeEvent.layout.y; }}
          colors={colors}
          isDark={isDark}
          isRTL={isRTL}
          arabicFontSize={arabicFontSize}
        />
      );
    }

    // ── Reading Mode rendering ──
    return (
      <View
        onLayout={(e) => {
          ayahLayouts.current[index] = e.nativeEvent.layout.y;
        }}
        style={[
          styles.ayahCard,
          { borderBottomColor: colors.border + '50' },
          isHighlighted && { backgroundColor: colors.primary + '33' }, // temporary highlight
          isThisAyahPlaying && { backgroundColor: colors.primary + '12' }, // live recitation highlight
        ]}
      >
        {/* Badge row */}
        <View style={styles.ayahTopRow}>
          <View style={[styles.badge, {
            borderColor: isThisAyahPlaying ? colors.primary : colors.primary + '55',
            backgroundColor: isThisAyahPlaying ? colors.primary + '25' : colors.primary + '0D',
          }]}>
            <Text style={[styles.badgeNum, { color: colors.primary }]}>
              {String(ayah.number)}
            </Text>
          </View>

          <View style={styles.ayahActions}>
            <TouchableOpacity onPress={() => handleShareAyah(ayah)} activeOpacity={0.7} style={styles.ayahActionBtn}>
              <Ionicons
                name="share-social-outline"
                size={18}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onBookmarkAyah(ayah)} activeOpacity={0.7} style={styles.ayahActionBtn}>
              <Ionicons
                name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color={bookmarked ? colors.primary : colors.textSecondary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onAyahPress(ayah, index)}
              activeOpacity={0.7}
              style={[
                styles.ayahActionBtn,
                isThisAyahPlaying && { backgroundColor: colors.primary + '20', borderRadius: 16 }
              ]}
            >
              <Ionicons
                name={isThisAyahPlaying ? "pause-circle" : "play-circle"}
                size={22}
                color={isThisAyahPlaying ? colors.primary : colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Arabic */}
        {renderArabicText(ayah.arabic, colors.text, arabicFontSize, showTajweed, styles.arabic)}

        {/* Transliteration */}
        {showTranslit && !!ayah.transliteration && (
          <Text style={[styles.translit, { color: colors.primary }]}>{ayah.transliteration}</Text>
        )}

        {/* Translation */}
        {showTranslation && !!ayah.translation && (
          <Text style={[styles.translation, { color: colors.textSecondary }, isRTL && styles.rtl]}>
            {ayah.translation}
          </Text>
        )}
      </View>
    );
  }, [bookmarks, showTranslit, showTranslation, showTajweed, arabicFontSize, colors, isDark, isRTL, surahNumber, onAyahPress, onBookmarkAyah, highlightedAyah, quranMode, revealedAyahs, handleRevealAyah, isPlaying, isAudioActive, playingSurahNumber, activeRecitingAyah]);

  // ─── JSX ─────────────────────────────────
  return (
    <Modal visible={visible} animationType="none" transparent={true} onRequestClose={dismissScreen}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <PanGestureHandler
          activeOffsetX={[-1000, 15]}
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={onHandlerStateChange}
        >
          <Animated.View style={[styles.container, { backgroundColor: colors.background, transform: [{ translateX: slideAnim }] }]}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.surface} />

            {/* ── Top Bar ── */}
            <View style={[styles.topBar, { paddingTop: insets.top + 16, backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
              {/* Left spacer for perfect centering */}
              <View style={{ width: 126, alignItems: 'flex-start' }}>
                <TouchableOpacity style={styles.iconBtn} onPress={dismissScreen} activeOpacity={0.7}>
                  <Ionicons name="chevron-back" size={24} color={colors.text} />
                </TouchableOpacity>
              </View>

          {/* Surah name in top bar */}
          <View style={styles.topBarCenterTitle}>
            <Text style={[styles.topBarTitle, { color: colors.text }]} numberOfLines={1}>
              {chapterMeta ? (isRTL ? chapterMeta.arabicName : chapterMeta.name) : ''}
            </Text>
            {chapterMeta && (
              <View style={[styles.topBarSubtitleRow, isRTL && { flexDirection: 'row-reverse' }]}>
                {chapterMeta.juz && (
                  <Text style={[styles.topBarSubtitle, { color: colors.primary }]}>{t('juzNumbered', { count: formatNumber(chapterMeta.juz, isRTL) })}{"  ·  "}</Text>
                )}
                <Text style={[styles.topBarSubtitle, { color: colors.textSecondary }]}>
                  {t('ayahNumbered', { count: formatNumber(chapterMeta.ayahs, isRTL) })}{"  ·  "}{typeLabel}
                </Text>
              </View>
            )}
          </View>

          {/* Right spacer for perfect centering */}
          <View style={{ width: 126, flexDirection: 'row', justifyContent: 'flex-end' }}>


            {/* Mode indicator pill */}
            {quranMode === 'memorization' && (
              <TouchableOpacity
                style={[styles.iconBtn, { backgroundColor: colors.primary + '25', marginRight: 4 }]}
                onPress={handleModeSwitch}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons name="brain" size={19} color={colors.primary} />
              </TouchableOpacity>
            )}
            {/* Full surah audio player button */}
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: colors.primary + (isDark ? '30' : '15'), marginRight: 4 }]}
              onPress={() => setSurahAudioPlayerOpen(true)}
              activeOpacity={0.7}
              accessibilityLabel={t('surahAudioFull')}
            >
              <Ionicons name="headset-outline" size={21} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconBtn, { backgroundColor: colors.primary + (isDark ? '30' : '15') }]}
              onPress={() => setSettingsModalOpen(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="settings-outline" size={21} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Ayah list ── */}
        {loading && !verses.length ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              {t('loadingVerses')}
            </Text>
          </View>
        ) : error && !verses.length ? (
          <View style={styles.centered}>
            <MaterialCommunityIcons name="wifi-off" size={48} color={colors.textSecondary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              {t('failedToLoad')}
            </Text>
          </View>
        ) : (
          <FlatList
            ref={scrollRef}
            data={verses}
            renderItem={renderAyah}
            keyExtractor={(item) => String(item.number)}
            initialScrollIndex={initialIndex > 0 ? initialIndex : undefined}
            showsVerticalScrollIndicator={false}
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={7}
            removeClippedSubviews={true}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={viewabilityConfig}
            onScrollToIndexFailed={(info) => {
              // Scroll to approximate offset instantly without animated sliding, then retry
              const offset = info.averageItemLength * info.index;
              scrollRef.current?.scrollToOffset({ offset, animated: false });
              setTimeout(() => {
                try {
                  scrollRef.current?.scrollToIndex({ index: info.index, animated: false, viewPosition: 0.1 });
                } catch (e) {}
              }, 50);
            }}
            ListHeaderComponent={
              <ListHeader
                surahNumber={surahNumber}
                chapterMeta={chapterMeta}
                prevChapter={prevChapter}
                nextChapter={nextChapter}
                typeLabel={typeLabel}
                colors={colors}
                isDark={isDark}
                isRTL={isRTL}
                onNavigate={onNavigate}
                quranMode={quranMode}
                t={t}
              />
            }
            ListFooterComponent={
              <ListFooter
                chapterMeta={chapterMeta}
                nextChapter={nextChapter}
                colors={colors}
                isRTL={isRTL}
                onNavigate={onNavigate}
                t={t}
              />
            }
            contentContainerStyle={{ paddingBottom: insets.bottom + (showMiniPlayer ? 100 : 40) }}
          />
        )}

        {/* ── Memorization Mode FAB (Reveal All / Hide All) ── */}
        {quranMode === 'memorization' && (
          <TouchableOpacity
            style={[
              styles.memFab,
              {
                backgroundColor: colors.primary,
                bottom: insets.bottom + (showMiniPlayer ? 100 : 60),
                shadowColor: colors.primary,
              },
            ]}
            onPress={revealedAyahs.size > 0 ? handleHideAll : handleRevealAll}
            activeOpacity={0.8}
          >
            <Ionicons
              name={revealedAyahs.size > 0 ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color="#FFF"
            />
            <Text style={styles.memFabText}>
              {revealedAyahs.size > 0 ? t('hideAll') : t('revealAll')}
            </Text>
          </TouchableOpacity>
        )}

        {/* ── Settings Modal ── */}
        <QuranSettingsModal
          visible={settingsModalOpen}
          onClose={() => setSettingsModalOpen(false)}
          onSettingsChange={onSettingsChange}
        />

        {/* ── Share Story Modal ── */}
        {verseToShare && (
          <VerseShareModal
            visible={shareModalOpen}
            onClose={() => setShareModalOpen(false)}
            verse={verseToShare}
          />
        )}

        {/* ── Mini Audio Player Bar (Apple Music iOS Liquid Glass Floating Capsule) ── */}
        {showMiniPlayer && (
          <PanGestureHandler
            onHandlerStateChange={(e) => {
              if ((e.nativeEvent.translationY < -12 || e.nativeEvent.velocityY < -200) && !surahAudioPlayerOpen) {
                setSurahAudioPlayerOpen(true);
              }
            }}
            activeOffsetY={[-10, 10]}
          >
            <TouchableOpacity
              activeOpacity={0.92}
              onPress={() => setSurahAudioPlayerOpen(true)}
              style={[
                styles.miniPlayerWrap,
                {
                  bottom: Math.max(insets.bottom, 12),
                  shadowOpacity: isDark ? 0.38 : 0.16,
                },
              ]}
            >
              <View
                style={[
                  styles.miniPlayerGlass,
                  {
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.25)' : 'rgba(0, 0, 0, 0.08)',
                    borderWidth: StyleSheet.hairlineWidth,
                    backgroundColor: Platform.OS === 'ios' ? 'transparent' : (isDark ? colors.surface : '#FFFFFF'),
                  },
                ]}
              >
                {/* ── Genuine Liquid Glass (iOS 26+) or BlurView Shell matching Navbar fog & transparency ── */}
                {canUseGlass ? (
                  <GlassView
                    style={StyleSheet.absoluteFillObject}
                    glassEffectStyle="regular"
                    isInteractive
                    colorScheme={isDark ? 'dark' : 'light'}
                  />
                ) : (
                  <BlurView
                    tint={Platform.OS === 'ios' ? (isDark ? 'systemChromeMaterialDark' : 'systemChromeMaterial') : (isDark ? 'dark' : 'light')}
                    intensity={Platform.OS === 'ios' ? 92 : 85}
                    style={StyleSheet.absoluteFillObject}
                  />
                )}

                {/* Subtle depth tint matching LiquidGlassTabBar */}
                <View
                  style={[
                    StyleSheet.absoluteFillObject,
                    {
                      backgroundColor: isDark
                        ? 'rgba(30, 30, 48, 0.35)'
                        : 'rgba(250, 250, 255, 0.25)',
                    },
                  ]}
                  pointerEvents="none"
                />

                {/* Specular hairline highlight on top edge matching LiquidGlassTabBar */}
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 24,
                    right: 24,
                    height: StyleSheet.hairlineWidth,
                    backgroundColor: isDark
                      ? 'rgba(255,255,255,0.06)'
                      : 'rgba(255,255,255,0.55)',
                    borderRadius: 1,
                    zIndex: 2,
                  }}
                  pointerEvents="none"
                />

                {/* Top Slim Progress Line (Ayah Recitation Progress) */}
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 20,
                    right: 20,
                    height: 2.5,
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.06)',
                    borderRadius: 1.5,
                    overflow: 'hidden',
                    zIndex: 3,
                  }}
                >
                  <View
                    style={{
                      height: '100%',
                      width: `${ayahProgressPercent}%`,
                      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.90)' : colors.text,
                      borderRadius: 1.5,
                      alignSelf: isRTL ? 'flex-end' : 'flex-start',
                    }}
                  />
                </View>

                {/* Top Specular Rim */}
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 18,
                    right: 18,
                    height: 1,
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.38)' : 'rgba(255, 255, 255, 0.95)',
                    borderRadius: 1,
                    pointerEvents: 'none',
                  }}
                />

                {/* Bottom Subtle Sheen */}
                <View
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 18,
                    right: 18,
                    height: StyleSheet.hairlineWidth,
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.60)',
                    borderRadius: 1,
                    pointerEvents: 'none',
                  }}
                />

                {/* Apple Music Layout: Artwork + Title/Reciter + Controls */}
                <View style={[styles.miniContentRow, isRTL && { flexDirection: 'row-reverse' }]}>
                  {/* Artwork Thumbnail Tile */}
                  <View
                    style={[
                      styles.miniArtworkBox,
                      isRTL && styles.miniArtworkBoxRTL,
                      {
                        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.65)',
                        borderColor: isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.85)',
                      },
                    ]}
                  >
                    <LinearGradient
                      colors={
                        isDark
                          ? ['rgba(255, 255, 255, 0.18)', 'rgba(255, 255, 255, 0.04)']
                          : ['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.50)']
                      }
                      style={StyleSheet.absoluteFillObject}
                    />
                    <MaterialCommunityIcons
                      name={isPlaying ? 'waveform' : 'book-open-page-variant-outline'}
                      size={22}
                      color={colors.text}
                    />
                  </View>

                  {/* Left/Right Info: Surah Name + Reciter */}
                  <View
                    style={[
                      styles.miniLabelContainer,
                      isRTL
                        ? { paddingLeft: 6, paddingRight: 0, alignItems: 'flex-end' }
                        : { paddingRight: 6, alignItems: 'flex-start' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.miniLabel,
                        { color: colors.text, textAlign: isRTL ? 'right' : 'left' },
                      ]}
                      numberOfLines={1}
                    >
                      {miniSurahTitle}
                      {activeRecitingAyah && playingSurahNumber === surahNumber
                        ? ` · ${t('ayahNumbered', { count: formatNumber(activeRecitingAyah, isRTL) })}`
                        : ''}
                    </Text>
                    <Text
                      style={[
                        styles.miniReciterLabel,
                        { color: colors.textSecondary, textAlign: isRTL ? 'right' : 'left' },
                      ]}
                      numberOfLines={1}
                    >
                      {miniReciterTitle}
                    </Text>
                  </View>

                  {/* Controls (Apple Music mini-player style) */}
                  <View style={[styles.miniMainControls, isRTL && styles.miniMainControlsRTL]}>
                    {/* Previous Surah */}
                    <TouchableOpacity
                      style={styles.miniBtn}
                      onPress={handleMiniPrevSurah}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={isRTL ? 'play-skip-forward' : 'play-skip-back'}
                        size={20}
                        color={colors.text}
                      />
                    </TouchableOpacity>

                    {/* Play / Pause - Apple Music prominent pill */}
                    <TouchableOpacity
                      style={[
                        styles.miniPlayBtn,
                        {
                          backgroundColor: isDark ? '#FFFFFF' : '#1C1C1E',
                          shadowColor: isDark ? '#FFFFFF' : '#000000',
                        },
                      ]}
                      onPress={handleMiniTogglePlay}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      activeOpacity={0.8}
                    >
                      {isBuffering ? (
                        <ActivityIndicator size="small" color={isDark ? '#121220' : '#FFFFFF'} />
                      ) : (
                        <Ionicons
                          name={isPlaying ? 'pause' : 'play'}
                          size={21}
                          color={isDark ? '#121220' : '#FFFFFF'}
                          style={!isPlaying && !isRTL ? { marginLeft: 2 } : {}}
                        />
                      )}
                    </TouchableOpacity>

                    {/* Next Surah */}
                    <TouchableOpacity
                      style={styles.miniBtn}
                      onPress={handleMiniNextSurah}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={isRTL ? 'play-skip-back' : 'play-skip-forward'}
                        size={20}
                        color={colors.text}
                      />
                    </TouchableOpacity>

                    {/* Dismiss / Stop */}
                    <TouchableOpacity
                      style={[styles.miniBtn, { marginLeft: 2 }]}
                      onPress={handleStopMiniPlayer}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="close" size={18} color={colors.textSecondary} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          </PanGestureHandler>
        )}

        {/* ── Full Surah Audio Player ── */}
        <SurahAudioPlayer
          ref={audioPlayerRef}
          visible={surahAudioPlayerOpen}
          onClose={() => setSurahAudioPlayerOpen(false)}
          surahNumber={surahNumber}
          surahName={chapterMeta?.name || ''}
          surahNameArabic={chapterMeta?.arabicName || chapterMeta?.name || ''}
          reciterSlug={reciterSlug}
          reciterName={reciterName}
          verses={verses}
          allChapters={allChapters}
          onSelectSurah={handleSelectSurahFromPlayer}
          onActiveAyahChange={setActiveRecitingAyah}
          onTimestampsLoaded={setPlayerTimestamps}
        />
      </Animated.View>
      </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

// ─── Header subcomponent ──────────────────────────────────────────────────────
const ListHeader = React.memo(({ surahNumber, chapterMeta, prevChapter, nextChapter, typeLabel, colors, isDark, isRTL, onNavigate, quranMode, t }) => (
  <>
    {/* Surah nav tabs */}
    <View style={[styles.tabRow, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      {prevChapter ? (
        <TouchableOpacity style={styles.tabItem} onPress={() => onNavigate(prevChapter.number)} activeOpacity={0.7}>
          <Text style={[styles.tabText, { color: colors.textSecondary }]} numberOfLines={1}>
            {`${formatNumber(prevChapter.number, isRTL)}. `}{isRTL ? prevChapter.arabicName : prevChapter.name}
          </Text>
        </TouchableOpacity>
      ) : <View style={styles.tabItem} />}

      <View style={[styles.tabActive, { borderBottomColor: colors.primary }]}>
        <Text style={[styles.tabTextActive, { color: colors.primary }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
          {chapterMeta ? `${formatNumber(surahNumber, isRTL)}. ${isRTL ? chapterMeta.arabicName : chapterMeta.name}` : ''}
        </Text>
      </View>

      {nextChapter ? (
        <TouchableOpacity style={styles.tabItem} onPress={() => onNavigate(nextChapter.number)} activeOpacity={0.7}>
          <Text style={[styles.tabText, { color: colors.textSecondary }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
            {`${formatNumber(nextChapter.number, isRTL)}. `}{isRTL ? nextChapter.arabicName : nextChapter.name}
          </Text>
        </TouchableOpacity>
      ) : <View style={styles.tabItem} />}
    </View>

    {/* Bismillah */}
    {surahNumber !== 9 && (
      <View style={[styles.bismillahBox, { backgroundColor: colors.primary + '0A' }]}>
        <Text style={[styles.bismillah, { color: colors.primary }]}>
          {'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ'}
        </Text>
      </View>
    )}

    {/* Memorization mode banner */}
    {quranMode === 'memorization' && (
      <View style={[styles.memBanner, { backgroundColor: colors.primary + '12', borderBottomColor: colors.primary + '30' }]}>
        <MaterialCommunityIcons name="brain" size={16} color={colors.primary} />
        <Text style={[styles.memBannerText, { color: colors.primary }]}>
          {t('memorizationMode')}
        </Text>
      </View>
    )}
  </>
));

// ─── Footer subcomponent ─────────────────────────────────────────────────────
const ListFooter = React.memo(({ chapterMeta, nextChapter, colors, isRTL, onNavigate, t }) => (
  <View style={styles.footer}>
    <View style={[styles.footerLine, { backgroundColor: colors.primary + '40' }]} />
    <Text style={[styles.footerLabel, { color: colors.textSecondary }]}>
      {chapterMeta
        ? t('endOfSurah', { name: isRTL ? chapterMeta.arabicName : chapterMeta.name })
        : ''}
    </Text>
    {nextChapter && (
      <TouchableOpacity
        style={[styles.nextBtn, { backgroundColor: colors.primary }]}
        onPress={() => onNavigate(nextChapter.number)}
        activeOpacity={0.8}
      >
        <Text style={styles.nextBtnText}>
          {t('nextSurah', { name: isRTL ? nextChapter.arabicName : nextChapter.name })}
        </Text>
        <Ionicons name={isRTL ? 'arrow-back' : 'arrow-forward'} size={16} color="#FFF" />
      </TouchableOpacity>
    )}
  </View>
));


const { width } = Dimensions.get('window');

// ─── Styles ──────────────────────────────────────────────────────────────────

export default SurahScreen;
