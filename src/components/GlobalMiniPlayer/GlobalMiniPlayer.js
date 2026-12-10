/**
 * GlobalMiniPlayer.js
 * ─────────────────────────────────────────────────────────────
 * Persistent floating mini-player rendered at the root layout
 * above the tab bar when navigating outside of SurahScreen.
 *
 * Exact Apple Music iOS Liquid Glass design matching the
 * capsule from SurahScreen:
 *  - Continuous 32pt border curve
 *  - BlurView / GlassView neutral crystal dual-shell geometry
 *  - Ayah recitation progress line along the top edge
 *  - Floating above the tab bar (or safe area on non-tab screens)
 *  - Tap opens SurahScreen directly via player.setPendingNavigate
 * ─────────────────────────────────────────────────────────────
 */
import React, { useCallback, useMemo, useRef, useEffect, useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Dimensions,
  ActivityIndicator, Platform, Animated,
} from 'react-native';
import { PanGestureHandler } from 'react-native-gesture-handler';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePathname, useRouter } from 'expo-router';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../utils/formatUtils';
import { useGlobalAudio } from '../../utils/GlobalAudioContext';
import { useQuranPlayerContext } from '../../utils/QuranPlayerContext';
import SurahAudioPlayer from '../SurahAudioPlayer/SurahAudioPlayer';
import { getSelectedReciter } from '../../services/quranStorage';
import * as Haptics from 'expo-haptics';
import TrackPlayer, {
  State as TrackPlayerState,
  usePlaybackState,
  useProgress,
  useActiveTrack,
} from 'react-native-track-player';

/* ── Conditionally import expo-glass-effect (iOS 26+) ── */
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

const SCREEN_WIDTH = Dimensions.get('window').width;
const TAB_BAR_H = 16;

const GlobalMiniPlayer = () => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const router = useRouter();

  const { isSurahScreenOpen, miniPlayerDismissed, dismissMiniPlayer, undismissMiniPlayer } = useGlobalAudio();
  const player = useQuranPlayerContext();

  const [isFullPlayerOpen, setIsFullPlayerOpen] = useState(false);
  const [reciterSlug, setReciterSlug] = useState('ar.alafasy');
  const [reciterName, setReciterName] = useState('Mishary Rashid Alafasy');

  useEffect(() => {
    getSelectedReciter().then((r) => {
      if (r?.id) setReciterSlug(r.id);
      if (r?.name) setReciterName(r.name);
    }).catch(() => {});
  }, []);

  // ── RNTP hooks (Direct single source of truth) ─────────────
  const playbackState = usePlaybackState();
  const isPlaying = playbackState?.state === TrackPlayerState.Playing || playbackState === TrackPlayerState.Playing;
  const isBuffering = playbackState?.state === TrackPlayerState.Buffering || playbackState?.state === TrackPlayerState.Loading || playbackState === TrackPlayerState.Buffering || playbackState === TrackPlayerState.Loading;
  const isPaused = playbackState?.state === TrackPlayerState.Paused || playbackState === TrackPlayerState.Paused;
  const { position, duration } = useProgress(200);
  const activeTrack = useActiveTrack();

  // Extract Surah Number from activeTrack.id (e.g. "surah-1" -> 1)
  const surahNumber = useMemo(() => {
    if (activeTrack?.id && typeof activeTrack.id === 'string' && activeTrack.id.startsWith('surah-')) {
      const num = parseInt(activeTrack.id.replace('surah-', ''), 10);
      if (!isNaN(num)) return num;
    }
    return null;
  }, [activeTrack]);

  // Audio active condition
  const isAudioActive = Boolean(
    activeTrack &&
    (isPlaying || isPaused || isBuffering || (position > 0 && duration > 0))
  );

  // Un-dismiss whenever user starts playing new track
  useEffect(() => {
    if (isPlaying && miniPlayerDismissed) {
      undismissMiniPlayer();
    }
  }, [isPlaying, miniPlayerDismissed, undismissMiniPlayer]);

  // Timestamps for ayah-level progress
  const [timestamps, setTimestamps] = useState([]);
  const lastFetchedSurahRef = useRef(null);

  useEffect(() => {
    let isCancelled = false;
    if (!surahNumber || !isAudioActive) {
      return;
    }
    if (lastFetchedSurahRef.current === surahNumber) {
      return;
    }
    lastFetchedSurahRef.current = surahNumber;

    fetch(`https://api.quran.com/api/v4/chapter_recitations/7/${surahNumber}?segments=true`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!isCancelled && Array.isArray(json?.audio_file?.timestamps)) {
          setTimestamps(json.audio_file.timestamps);
        }
      })
      .catch(() => {});

    return () => { isCancelled = true; };
  }, [surahNumber, isAudioActive]);

  // Current Ayah timing segment
  const currentAyahTiming = useMemo(() => {
    if (!timestamps || timestamps.length === 0) return null;
    const posMs = position * 1000;
    const item = timestamps.find(
      (ts) => posMs >= ts.timestamp_from && posMs < ts.timestamp_to
    );
    if (item) return item;
    if (posMs < timestamps[0].timestamp_from) return timestamps[0];
    return timestamps[timestamps.length - 1];
  }, [timestamps, position]);

  const activeRecitingAyah = useMemo(() => {
    if (currentAyahTiming?.verse_key) {
      const num = parseInt(currentAyahTiming.verse_key.split(':')[1], 10);
      if (!isNaN(num)) return num;
    }
    return null;
  }, [currentAyahTiming]);

  // Ayah progress percentage (0-100%)
  const ayahProgressPercent = useMemo(() => {
    if (currentAyahTiming) {
      const ayahDurationMs = currentAyahTiming.timestamp_to - currentAyahTiming.timestamp_from;
      if (ayahDurationMs > 0) {
        const elapsedMs = (position * 1000) - currentAyahTiming.timestamp_from;
        return Math.min(100, Math.max(0, (elapsedMs / ayahDurationMs) * 100));
      }
    }
    return duration > 0 ? Math.min(100, Math.max(0, (position / duration) * 100)) : 0;
  }, [currentAyahTiming, position, duration]);

  // ── Handlers ───────────────────────────────────────────────
  const handleTogglePlay = useCallback(async (e) => {
    e?.stopPropagation?.();
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch (hErr) {}
    try {
      if (isPlaying) {
        await TrackPlayer.pause();
      } else {
        await TrackPlayer.play();
      }
    } catch (err) {}
  }, [isPlaying]);

  const handlePrev = useCallback((e) => {
    e?.stopPropagation?.();
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch (hErr) {}
    if (surahNumber) {
      const prevNum = surahNumber > 1 ? surahNumber - 1 : 114;
      player.setPendingNavigate?.({ surahNumber: prevNum });
      router.push('/quran');
    }
  }, [surahNumber, player, router]);

  const handleNext = useCallback((e) => {
    e?.stopPropagation?.();
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch (hErr) {}
    if (surahNumber) {
      const nextNum = surahNumber < 114 ? surahNumber + 1 : 1;
      player.setPendingNavigate?.({ surahNumber: nextNum });
      router.push('/quran');
    }
  }, [surahNumber, player, router]);

  const handleStop = useCallback(async (e) => {
    e?.stopPropagation?.();
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch (hErr) {}
    try { await TrackPlayer.reset(); } catch (err) {}
    dismissMiniPlayer();
  }, [dismissMiniPlayer]);

  const handleOpen = useCallback(() => {
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch (e) {}
    setIsFullPlayerOpen(true);
  }, []);

  // ── Show condition ─────────────────────────────────────────
  // Do NOT render when SurahScreen itself is open (to avoid double player)
  const shouldShow = !isSurahScreenOpen && isAudioActive && !miniPlayerDismissed;

  // Slide animation — translateY only (never animate opacity, as iOS UIVisualEffectView loses blur on opacity transitions)
  const slideAnim = useRef(new Animated.Value(shouldShow ? 0 : 160)).current;

  useEffect(() => {
    if (shouldShow) {
      Animated.spring(slideAnim, {
        toValue: 0,
        damping: 24,
        stiffness: 280,
        mass: 0.8,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 160,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [shouldShow, slideAnim]);

  if (!isAudioActive && !isFullPlayerOpen) {
    return null;
  }

  const canUseGlass =
    Platform.OS === 'ios' &&
    GlassView !== null &&
    (typeof isLiquidGlassAvailable === 'function' ? isLiquidGlassAvailable() : false) &&
    (typeof isGlassEffectAPIAvailable === 'function' ? isGlassEffectAPIAvailable() : false);

  // Position above the tab bar or safe area
  const TAB_BAR_HEIGHT = Platform.OS === 'ios' ? 49 : 56;
  const isTabBarScreen = !pathname || pathname === '/' || pathname === '' ||
    ['duas', 'quran', 'prayer', 'profile', 'index'].some((r) => pathname.includes(r));

  const bottomOffset = isTabBarScreen
    ? Math.max(insets.bottom, 0) + TAB_BAR_HEIGHT + 8
    : Math.max(insets.bottom, 12);

  const titleText = activeTrack?.title || t('surah');
  const artistText = activeTrack?.artist || '';

  return (
    <>
      {isAudioActive && (
        <Animated.View
          style={[
            styles.outerWrap,
            {
              bottom: bottomOffset,
              transform: [{ translateY: slideAnim }],
            },
          ]}
          pointerEvents={shouldShow ? 'auto' : 'none'}
        >
          <PanGestureHandler
            onHandlerStateChange={(e) => {
              if (e.nativeEvent.translationY < -12 || e.nativeEvent.velocityY < -200) {
                handleOpen();
              }
            }}
            activeOffsetY={[-10, 10]}
          >
            <TouchableOpacity
              activeOpacity={0.92}
              onPress={handleOpen}
              style={[
                styles.miniPlayerWrap,
                { shadowOpacity: isDark ? 0.38 : 0.16 },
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
                {/* ── Liquid Glass / BlurView matching Navbar fog & transparency ── */}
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

                {/* Bottom Sheen */}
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

                {/* Apple Music Row: Artwork + Info + Controls */}
                <View style={[styles.contentRow, isRTL && { flexDirection: 'row-reverse' }]}>
                  {/* Artwork Thumbnail */}
                  <View
                    style={[
                      styles.artworkBox,
                      isRTL && { marginRight: 0, marginLeft: 10 },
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

                  {/* Title & Artist */}
                  <View
                    style={[
                      styles.labelContainer,
                      isRTL
                        ? { paddingLeft: 6, paddingRight: 0, alignItems: 'flex-end' }
                        : { paddingRight: 6, alignItems: 'flex-start' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.titleText,
                        { color: colors.text, textAlign: isRTL ? 'right' : 'left' },
                      ]}
                      numberOfLines={1}
                    >
                      {titleText}
                      {activeRecitingAyah
                        ? ` · ${t('ayahNumbered', { count: formatNumber(activeRecitingAyah, isRTL) })}`
                        : ''}
                    </Text>
                    <Text
                      style={[
                        styles.artistText,
                        { color: colors.textSecondary, textAlign: isRTL ? 'right' : 'left' },
                      ]}
                      numberOfLines={1}
                    >
                      {artistText}
                    </Text>
                  </View>

                  {/* Controls */}
                  <View style={[styles.controlsRow, isRTL && { flexDirection: 'row-reverse' }]}>
                    {/* Prev Surah */}
                    <TouchableOpacity
                      style={styles.controlBtn}
                      onPress={handlePrev}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={isRTL ? 'play-skip-forward' : 'play-skip-back'}
                        size={20}
                        color={colors.text}
                      />
                    </TouchableOpacity>

                    {/* Play / Pause */}
                    <TouchableOpacity
                      style={[
                        styles.playBtn,
                        {
                          backgroundColor: isDark ? '#FFFFFF' : '#1C1C1E',
                          shadowColor: isDark ? '#FFFFFF' : '#000000',
                        },
                      ]}
                      onPress={handleTogglePlay}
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
                      style={styles.controlBtn}
                      onPress={handleNext}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={isRTL ? 'play-skip-back' : 'play-skip-forward'}
                        size={20}
                        color={colors.text}
                      />
                    </TouchableOpacity>

                    {/* Stop / Close */}
                    <TouchableOpacity
                      style={[styles.controlBtn, { marginLeft: 2 }]}
                      onPress={handleStop}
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
        </Animated.View>
      )}

      {/* Full Screen Audio Player Sheet (opens directly over current screen without navigating away) */}
      {surahNumber ? (
        <SurahAudioPlayer
          visible={isFullPlayerOpen}
          onClose={() => setIsFullPlayerOpen(false)}
          surahNumber={surahNumber}
          surahName={activeTrack?.title || ''}
          reciterSlug={reciterSlug}
          reciterName={activeTrack?.artist || reciterName}
        />
      ) : null}
    </>
  );
};

const styles = StyleSheet.create({
  outerWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 9999,
    elevation: 9999,
  },
  miniPlayerWrap: {
    marginHorizontal: TAB_BAR_H,
    borderRadius: 32,
    borderCurve: 'continuous',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 30,
    elevation: 14,
  },
  miniPlayerGlass: {
    borderRadius: 32,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  artworkBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    marginRight: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 4,
    elevation: 2,
  },
  labelContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  titleText: {
    fontSize: 13.5,
    lineHeight: 19,
    fontWeight: '700',
  },
  artistText: {
    fontSize: 11.5,
    lineHeight: 16,
    marginTop: 2,
    fontWeight: '500',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 3,
  },
  controlBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
  },
  playBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 4,
  },
});

export default GlobalMiniPlayer;
