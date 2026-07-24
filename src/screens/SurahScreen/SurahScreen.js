import React, { useState, useEffect, useRef, useCallback } from 'react';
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
import { useQuranPlayerContext } from '../../utils/QuranPlayerContext';
import {
  getBookmarks, toggleBookmark, isBookmarked, setLastRead,
  getSettings, getSelectedReciter,
} from '../../services/quranStorage';
import QuranSettingsModal from '../../components/QuranSettingsModal';
import VerseShareModal from '../../components/VerseShareModal';

import { formatNumber } from '../../utils/formatUtils';
import { BlurView } from 'expo-blur';

const FONT_SIZE_MAP = { small: 22, medium: 26, large: 32 };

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
 */
const SurahScreen = ({ visible, surahNumber, initialAyahNumber = null, allChapters = [], onClose, onNavigate }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const ayahLayouts = useRef({});

  // ─── Persisted settings ───────────────────
  const [reciterSlug, setReciterSlug] = useState('ar.alafasy');
  const [reciterName, setReciterName] = useState('Mishary Rashid Alafasy');
  const [showTranslit, setShowTranslit] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showTajweed, setShowTajweed] = useState(false);
  const [arabicFontSize, setArabicFontSize] = useState(FONT_SIZE_MAP.medium);

  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [showMiniPlayer, setShowMiniPlayer] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [verseToShare, setVerseToShare] = useState(null);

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
  const player = useQuranPlayerContext();

  // ─── Smooth progress bar (native-driven) ───
  const progressAnim = useRef(new Animated.Value(0)).current;
  const animRunningRef = useRef(false);

  useEffect(() => {
    if (player.isPlaying && player.durationMillis > 0) {
      if (!animRunningRef.current) {
        const progress = player.positionMillis / player.durationMillis;
        const remainingMs = Math.max(0, player.durationMillis - player.positionMillis);

        progressAnim.setValue(progress);
        animRunningRef.current = true;

        Animated.timing(progressAnim, {
          toValue: 1,
          duration: remainingMs,
          easing: (t) => t,
          useNativeDriver: true, // runs on native thread = smooth
        }).start(({ finished }) => {
          if (finished) animRunningRef.current = false;
        });
      }
    } else {
      if (animRunningRef.current) {
        progressAnim.stopAnimation();
        animRunningRef.current = false;
      }
      if (player.durationMillis > 0) {
        progressAnim.setValue(player.positionMillis / player.durationMillis);
      }
    }
  }, [player.isPlaying, player.positionMillis, player.durationMillis]);

  useEffect(() => {
    progressAnim.stopAnimation();
    progressAnim.setValue(0);
    animRunningRef.current = false;
  }, [player.activeIndex]);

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

  // ─── Reset layouts on surah change ────────
  useEffect(() => {
    ayahLayouts.current = {};
  }, [surahNumber]);

  // ─── Sync verses & metadata into global player ───
  useEffect(() => {
    if (verses && verses.length > 0) {
      player.setSurahVerses(verses, {
        surahName: chapterMeta?.name || '',
        reciterName: reciterName || 'Mishary Rashid Alafasy',
      });
    }
  }, [verses, chapterMeta, reciterName]);

  // ─── Initial Jump ────────────────────────
  useEffect(() => {
    let timer;
    if (visible && verses.length > 0 && initialAyahNumber) {
      const idx = verses.findIndex(v => v.number === initialAyahNumber);
      if (idx !== -1) {
        timer = setTimeout(() => {
          try {
            scrollRef.current?.scrollToIndex({
              index: idx,
              animated: false,
              viewPosition: 0.1, // Show a bit of context above
            });
          } catch (e) {
            // onScrollToIndexFailed will handle the fallback
          }
        }, 300); // slightly longer wait to ensure layout is ready
      }
    }
    return () => clearTimeout(timer);
  }, [visible, verses.length, initialAyahNumber]);

  // ─── Auto-scroll to active ayah ──────────
  useEffect(() => {
    if (player.activeIndex === null || !scrollRef.current) return;
    // Small delay to ensure render cycle completes
    const timer = setTimeout(() => {
      try {
        scrollRef.current?.scrollToIndex({
          index: player.activeIndex,
          animated: true,
          viewPosition: 0.3, // position at ~30% from top
        });
      } catch (e) {
        // Fallback: use stored layout offset
        const y = ayahLayouts.current[player.activeIndex];
        if (y !== undefined) {
          scrollRef.current?.scrollToOffset({ offset: Math.max(0, y - 120), animated: true });
        }
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [player.activeIndex]);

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

  // ─── Track last read on active audio playback ───
  useEffect(() => {
    if (visible && player.activeIndex !== null && verses[player.activeIndex]) {
      const activeVerse = verses[player.activeIndex];
      setLastRead({
        surahId: surahNumber,
        surahName: chapterMeta?.name || '',
        surahNameArabic: chapterMeta?.arabicName || chapterMeta?.name || '',
        ayahNumber: activeVerse.number,
        juz: chapterMeta?.juz || 1,
      });
    }
  }, [visible, player.activeIndex, verses, surahNumber, chapterMeta]);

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

  // ─── Track last read on verse tap ────────
  const onAyahPress = useCallback(async (verse, index) => {
    player.playAyah(index);
    setShowMiniPlayer(true);
    await setLastRead({
      surahId: surahNumber,
      surahName: chapterMeta?.name || '',
      surahNameArabic: chapterMeta?.arabicName || chapterMeta?.name || '',
      ayahNumber: verse.number,
      juz: chapterMeta?.juz || 1,
    });
  }, [surahNumber, chapterMeta, player]);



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
    if (updated.playbackSpeed) player.changeSpeed(updated.playbackSpeed);
    if (updated.autoPlay !== undefined) player.setAutoPlay(updated.autoPlay);
  }, [player]);

  const typeLabel = chapterMeta
    ? chapterMeta.type === 'Makkiyah' ? t('mekkah') : t('madinah')
    : '';

  // ─── Render individual ayah ───────────────
  const renderAyah = useCallback(({ item: ayah, index }) => {
    const isActive = player.activeIndex === index;
    const isHighlighted = ayah.number === highlightedAyah;
    const bookmarked = isBookmarked(bookmarks, surahNumber, ayah.number);

    return (
      <View
        onLayout={(e) => {
          ayahLayouts.current[index] = e.nativeEvent.layout.y;
        }}
        style={[
          styles.ayahCard,
          { borderBottomColor: colors.border + '50' },
          isActive && { backgroundColor: colors.primary + '12' },
          isHighlighted && { backgroundColor: colors.primary + '33' }, // temporary highlight
        ]}
      >
        {/* Badge row */}
        <View style={styles.ayahTopRow}>
          <View style={[styles.badge, {
            borderColor: colors.primary + '55',
            backgroundColor: isActive ? colors.primary : colors.primary + '0D',
          }]}>
            <Text style={[styles.badgeNum, { color: isActive ? '#FFF' : colors.primary }]}>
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
            {!!ayah.audioUrl && (
              <TouchableOpacity onPress={() => onAyahPress(ayah, index)} activeOpacity={0.7} style={styles.ayahActionBtn}>
                <Ionicons
                  name={isActive && player.isPlaying ? 'pause-circle' : 'play-circle'}
                  size={22}
                  color={isActive ? colors.primary : colors.textSecondary}
                />
              </TouchableOpacity>
            )}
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
  }, [player.activeIndex, player.isPlaying, bookmarks, showTranslit, showTranslation, showTajweed, arabicFontSize, colors, isDark, isRTL, surahNumber, onAyahPress, onBookmarkAyah, highlightedAyah]);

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
              <View style={{ width: 84, alignItems: 'flex-start' }}>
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
          <View style={{ width: 84, flexDirection: 'row', justifyContent: 'flex-end' }}>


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
            showsVerticalScrollIndicator={false}
            initialNumToRender={8}
            maxToRenderPerBatch={6}
            windowSize={7}
            removeClippedSubviews={true}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={viewabilityConfig}
            onScrollToIndexFailed={(info) => {
              // Scroll to approximate offset, then retry
              scrollRef.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: true });
              setTimeout(() => {
                try {
                  scrollRef.current?.scrollToIndex({ index: info.index, animated: true, viewPosition: 0.3 });
                } catch (e) {}
              }, 300);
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
            contentContainerStyle={{ paddingBottom: showMiniPlayer ? insets.bottom + 120 : insets.bottom + 40 }}
          />
        )}

        {/* ── Inline Mini Audio Player ── */}
        {showMiniPlayer && player.activeIndex !== null && (
          <View style={[styles.miniPlayer, { 
            backgroundColor: Platform.OS === 'ios' ? 'transparent' : colors.surface, 
            borderTopColor: Platform.OS === 'ios' ? 'transparent' : colors.border,
            borderColor: Platform.OS === 'ios' ? (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.6)') : 'transparent',
            borderWidth: Platform.OS === 'ios' ? 1 : 0,
            paddingBottom: Platform.OS === 'ios' ? 12 : insets.bottom + 12 
          }]}>
            {Platform.OS === 'ios' && (
              <BlurView
                tint={isDark ? "dark" : "light"}
                intensity={80}
                style={[StyleSheet.absoluteFillObject, { backgroundColor: isDark ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.4)' }]}
              />
            )}

            {/* ── Smooth Progress Bar ── */}
            <View style={{ height: 3, backgroundColor: colors.border + '30', marginHorizontal: -16, overflow: 'hidden' }}>
              <Animated.View
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  right: 0,
                  backgroundColor: colors.primary,
                  transform: [
                    { translateX: progressAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: isRTL 
                          ? [Dimensions.get('window').width - (Platform.OS === 'ios' ? 40 : 0), 0] 
                          : [-(Dimensions.get('window').width - (Platform.OS === 'ios' ? 40 : 0)), 0],
                      })
                    },
                  ],
                }}
              />
            </View>
            <View style={[styles.miniContentRow, isRTL && { flexDirection: 'row-reverse' }]}>
              <View style={[styles.miniLabelContainer, isRTL && { paddingRight: 0, paddingLeft: 8, alignItems: 'flex-end' }]}>
                <Text style={[styles.miniLabel, { color: colors.text }]} numberOfLines={1}>
                  {(isRTL ? (chapterMeta?.arabicName ?? '') : (chapterMeta?.name ?? '')) + ' · ' + t('ayahNumbered', { count: formatNumber(verses[player.activeIndex]?.number ?? '', isRTL) })}
                </Text>
                <Text style={[styles.miniReciterLabel, { color: colors.primary }]} numberOfLines={1}>
                  {reciterName}
                </Text>

              </View>

              <View style={[styles.miniMainControls, isRTL && styles.miniMainControlsRTL]}>
                <TouchableOpacity onPress={player.playPrev} activeOpacity={0.7} style={styles.miniBtn}>
                  <Ionicons name={isRTL ? "play-skip-forward" : "play-skip-back"} size={20} color={colors.text} />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={player.togglePlay}
                  activeOpacity={0.8}
                  style={[styles.miniPlayBtn, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
                >
                  {player.isLoading
                    ? <ActivityIndicator size="small" color="#FFF" />
                    : <Ionicons name={player.isPlaying ? 'pause' : 'play'} size={20} color="#FFF" style={{ marginLeft: player.isPlaying ? 0 : 2 }} />}
                </TouchableOpacity>

                <TouchableOpacity onPress={player.playNext} activeOpacity={0.7} style={styles.miniBtn}>
                  <Ionicons name={isRTL ? "play-skip-back" : "play-skip-forward"} size={20} color={colors.text} />
                </TouchableOpacity>

                <View style={{ width: 1, height: 28, backgroundColor: colors.border, marginLeft: isRTL ? 6 : 14, marginRight: isRTL ? 14 : 6 }} />

                <TouchableOpacity 
                  onPress={() => { player.stop(); setShowMiniPlayer(false); }} 
                  activeOpacity={0.7} 
                  style={[styles.miniBtn, { width: 30, height: 30, backgroundColor: colors.textSecondary + '1A', borderRadius: 15 }]}
                >
                  <Ionicons name="close" size={18} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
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
      </Animated.View>
      </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

// ─── Header subcomponent ──────────────────────────────────────────────────────
const ListHeader = React.memo(({ surahNumber, chapterMeta, prevChapter, nextChapter, typeLabel, colors, isDark, isRTL, onNavigate }) => (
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
