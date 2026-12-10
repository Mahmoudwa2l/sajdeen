import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  View, Text, FlatList, StatusBar, Modal,
  ActivityIndicator, TouchableOpacity, SectionList, Dimensions
} from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { FlatList as GHFlatList } from 'react-native-gesture-handler';

import { styles } from './QuranScreen.styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import SearchBar from '../../components/SearchBar';
import TabSelector from '../../components/TabSelector';
import SurahListItem from '../../components/SurahListItem';
import SurahScreen from '../SurahScreen';
import MemorizeQuranScreen from '../MemorizeQuranScreen';
import MushafScreen from '../MushafScreen';
import { SURAH_META } from '../../data/mushafMeta';
import ModeSwitchPullGesture from '../../components/ModeSwitchPullGesture';
import ModeSwitchTipModal from '../../components/ModeSwitchTipModal/ModeSwitchTipModal';
import useChapters from '../../hooks/useChapters';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getChapters, getBookmarks, removeBookmark, getLastRead, subscribeToBookmarks
} from '../../services/quranStorage';
import { GenericListItem } from '../../components/GenericListItem';
import { formatNumber } from '../../utils/formatUtils';
import juzData from '../../data/juzData';
import { useQuranPlayerContext } from '../../utils/QuranPlayerContext';

const { width: screenWidth } = Dimensions.get('window');
const SURAH_ITEM_HEIGHT = 72;
const getItemLayout = (_, index) => ({
  length: SURAH_ITEM_HEIGHT,
  offset: SURAH_ITEM_HEIGHT * index,
  index,
});

const QuranScreen = () => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('surah');
  const [selectedSurahId, setSelectedSurahId] = useState(null);
  const [selectedAyahNumber, setSelectedAyahNumber] = useState(null);
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [mushafOpen, setMushafOpen] = useState(false);
  const [mushafPage, setMushafPage] = useState(1);
  const [mushafSurahId, setMushafSurahId] = useState(1);
  const searchInputRef = useRef(null);
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  // Listen for floating mini-player navigation requests
  const player = useQuranPlayerContext();
  useEffect(() => {
    if (player.pendingNavigate) {
      const { surahNumber, ayahIndex } = player.pendingNavigate;
      player.setPendingNavigate(null);
      if (surahNumber) {
        setSelectedSurahId(surahNumber);
        // ayahIndex is 0-based track index; ayah numbers are 1-based
        setSelectedAyahNumber(ayahIndex != null ? ayahIndex + 1 : null);
      }
    }
  }, [player.pendingNavigate]);

  // ─── Memorization Mode (managed here, passed to SurahScreen) ────
  const [quranMode, setQuranMode] = useState('reading'); // 'reading' | 'memorization'
  const isAtTop = useSharedValue(true);
  const surahScrollRef = useRef(null);

  const [hasSeenModeSwitchTip, setHasSeenModeSwitchTip] = useState(true);
  const [isTipModalVisible, setIsTipModalVisible] = useState(false);

  useEffect(() => {
    const loadTipPref = async () => {
      try {
        const val = await AsyncStorage.getItem('hasSeenModeSwitchTip');
        if (val !== 'true') {
          setHasSeenModeSwitchTip(false);
        }
      } catch (e) {}
    };
    loadTipPref();
  }, []);

  const handleDismissTip = async () => {
    setIsTipModalVisible(false);
    setHasSeenModeSwitchTip(true);
    try {
      await AsyncStorage.setItem('hasSeenModeSwitchTip', 'true');
    } catch (e) {}
  };

  const handleModeSwitch = useCallback(() => {
    setQuranMode((prev) => prev === 'reading' ? 'memorization' : 'reading');
  }, []);

  const handleBackFromMemorize = useCallback(() => {
    setQuranMode('reading');
  }, []);

  const handleOpenSurahFromMemorize = useCallback((surahId) => {
    setSelectedAyahNumber(null);
    setSelectedSurahId(surahId);
  }, []);

  const { chapters, allChapters, loading, error, search, setSearch } = useChapters();

  const [lastRead, setLastRead] = useState(null);
  useEffect(() => {
    getLastRead().then(setLastRead).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedSurahId) {
      getLastRead().then(setLastRead).catch(() => {});
    }
  }, [selectedSurahId]);

  // ─── Bookmarks state ──────────────────────
  const [bookmarks, setBookmarks] = useState([]);
  const [filteredBookmarks, setFilteredBookmarks] = useState([]);

  useEffect(() => {
    getBookmarks().then((data) => {
      setBookmarks(data);
      setFilteredBookmarks(data);
    }).catch(() => {});

    const unsubscribe = subscribeToBookmarks((data) => {
      setBookmarks(data);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (activeTab === 'bookmarks') {
      getBookmarks().then((data) => {
        setBookmarks(data);
      }).catch(() => {});
    }
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'bookmarks') {
      if (!search.trim()) {
        setFilteredBookmarks(bookmarks);
      } else {
        const q = search.trim().toLowerCase();
        const filtered = bookmarks.filter(b => 
          b.surahName?.toLowerCase().includes(q) || 
          b.arabic?.includes(q) ||
          String(b.surahId).startsWith(q)
        );
        setFilteredBookmarks(filtered);
      }
    }
  }, [search, bookmarks, activeTab]);

  // ─── Juz sections ─────────────────────────
  const juzSections = useMemo(() => {
    if (!allChapters.length) return [];
    const q = search.trim().toLowerCase();

    return juzData.map((juz) => {
      let surahs = juz.surahs
        .map((num) => allChapters.find((c) => c.number === num))
        .filter(Boolean);

      if (q) {
        surahs = surahs.filter(
          (c) =>
            c.name?.toLowerCase().includes(q) ||
            c.arabicName?.includes(q) ||
            c.translationName?.toLowerCase().includes(q) ||
            String(c.number).startsWith(q)
        );
      }

      return {
        juz: juz.juz,
        title: isRTL
          ? `الجزء ${formatNumber(juz.juz, isRTL)}  –  ${juz.arabicName}`
          : `${t('juzNumbered', { count: juz.juz })}  –  ${juz.name}`,
        data: surahs,
      };
    }).filter((section) => section.data.length > 0);
  }, [allChapters, search, isRTL]);

  // ─── Haptic feedback for Juz scrolling ────
  const activeJuzRef = useRef(null);
  
  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems && viewableItems.length > 0) {
      // Look for the topmost visible item/header to determine current Juz
      const topItem = viewableItems[0];
      const section = topItem.section;
      if (section && section.juz) {
        if (activeJuzRef.current !== null && activeJuzRef.current !== section.juz) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        activeJuzRef.current = section.juz;
      }
    }
  }, []);

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 10,
    minimumViewTime: 50,
  }).current;

  // ─── Last Read card data ───────────────────
  const lastReadMeta = useMemo(() => {
    if (!lastRead || !allChapters.length) return null;
    const ch = allChapters.find((c) => c.number === lastRead.surahId);
    if (!ch) return null;
    return {
      surahId: lastRead.surahId,
      ayahNumber: lastRead.ayahNumber,
      surahName: isRTL ? ch.arabicName : ch.name,
      surahNumber: ch.number,
      totalAyahs: ch.ayahs,
    };
  }, [lastRead, allChapters, isRTL]);

  // ─── Bookmark list item ───────────────────
  const renderBookmark = useCallback(({ item, index }) => {
    const chapterMeta = allChapters.find((c) => c.number === item.surahId);
    const surahLabel = isRTL
      ? (chapterMeta?.arabicName ?? item.surahName)
      : (chapterMeta?.name ?? item.surahName);

    const iconComponent = (
      <View style={[styles.bookmarkIcon, { backgroundColor: colors.primary + '18' }]}>
        <Ionicons name="bookmark" size={16} color={colors.primary} />
      </View>
    );

    return (
      <GenericListItem
        key={String(item.surahId) + ':' + item.ayahNumber}
        iconComponent={iconComponent}
        title={`${formatNumber(item.surahId, isRTL)}. ${surahLabel}  –  ${t('ayahNumbered', { count: formatNumber(item.ayahNumber, isRTL) })}`}
        subtitle={item.arabic}
        onPress={() => {
          setSelectedAyahNumber(item.ayahNumber);
          setSelectedSurahId(item.surahId);
        }}
        isRTL={isRTL}
      />
    );
  }, [allChapters, colors, isRTL, t]);

  // ─── Surah list ───────────────────────────
  const renderSurah = useCallback(({ item, index }) => (
    <SurahListItem
      number={item.number}
      name={['ar', 'ur'].includes(i18n.language) ? item.arabicName : item.name}
      arabicName={item.arabicName}
      translation={item.translationName}
      ayahs={item.ayahs}
      ayahLabel={t('ayah')}
      isLast={index === chapters.length - 1}
      onPress={() => {
        setSelectedAyahNumber(null);
        setSelectedSurahId(item.number);
      }}
    />
  ), [chapters, i18n.language, t]);

  // ─── Juz section item ─────────────────────
  const renderJuzSurah = useCallback(({ item }) => (
    <SurahListItem
      number={item.number}
      name={['ar', 'ur'].includes(i18n.language) ? item.arabicName : item.name}
      arabicName={item.arabicName}
      translation={item.translationName}
      ayahs={item.ayahs}
      ayahLabel={t('ayah')}
      isLast={false}
      onPress={() => {
        setSelectedAyahNumber(null);
        setSelectedSurahId(item.number);
      }}
    />
  ), [i18n.language, t]);

  // ─── Juz section header ───────────────────
  const renderJuzHeader = useCallback(({ section }) => (
    <View style={[styles.juzHeader, { backgroundColor: isDark ? colors.surfaceElevated : colors.primaryLight, borderColor: colors.border }]}>
      <View style={[styles.juzBadge, { backgroundColor: colors.primary }]}>
        <Text style={styles.juzBadgeText}>{formatNumber(section.juz, isRTL)}</Text>
      </View>
      <Text style={[styles.juzTitle, { color: colors.text }, isRTL && styles.juzTitleRTL]}>
        {section.title}
      </Text>
    </View>
  ), [colors, isDark, isRTL]);

  // ─── Header components (Inline for stability) ───
  const renderHeader = () => (
    <View>
      {lastReadMeta && (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            setSelectedAyahNumber(lastReadMeta.ayahNumber);
            setSelectedSurahId(lastReadMeta.surahId);
          }}
          style={styles.lastReadWrapper}
        >
          <LinearGradient
            colors={[colors.headerGradientStart, colors.headerGradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.slimLastReadCard, isRTL && { flexDirection: 'row-reverse' }]}
          >
            <View style={styles.slimLastReadIconBox}>
              <Ionicons name="book" size={18} color={colors.primary} />
            </View>

            <View style={[styles.slimLastReadContent, isRTL && { alignItems: 'flex-end' }]}>
              <View style={[styles.slimLastReadTitleRow, isRTL && { flexDirection: 'row-reverse' }]}>
                <Text style={[styles.slimLastReadLabel, isRTL && { textAlign: 'right' }]}>
                  {t('continueReading')}
                </Text>
                <Text style={[styles.slimLastReadSurah, isRTL && { textAlign: 'right' }]}>
                  {lastReadMeta.surahName}
                </Text>
                <Text style={[styles.slimLastReadAyah, isRTL && { textAlign: 'right' }]}>
                  • {t('ayahNumbered', { count: formatNumber(lastReadMeta.ayahNumber, isRTL) })}
                </Text>
              </View>

              <View style={[styles.slimProgressContainer, isRTL && { flexDirection: 'row-reverse' }]}>
                <View style={styles.slimProgressBarBg}>
                  <View 
                    style={[
                      styles.slimProgressBarFill, 
                      isRTL ? { right: 0 } : { left: 0 },
                      { width: `${Math.min(100, Math.max(0, (lastReadMeta.ayahNumber / lastReadMeta.totalAyahs) * 100))}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.slimProgressText}>
                  {formatNumber(Math.round((lastReadMeta.ayahNumber / lastReadMeta.totalAyahs) * 100), isRTL)}٪
                </Text>
              </View>
            </View>

            <View style={styles.slimLastReadArrowBox}>
              <Ionicons
                name={isRTL ? 'chevron-back' : 'chevron-forward'}
                size={20}
                color="rgba(255,255,255,0.8)"
              />
            </View>
          </LinearGradient>
        </TouchableOpacity>
      )}
      <TabSelector activeTab={activeTab} onTabChange={setActiveTab} />
    </View>
  );

  // ─── Tab content ──────────────────────────
  const renderContent = () => {
    if (loading && !allChapters.length) {
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      );
    }
    if (error && !allChapters.length) {
      return (
        <View style={styles.center}>
          <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>
            {t('failedToLoad')}
          </Text>
        </View>
      );
    }

    // ── Bookmarks tab ─────────────────────────────
    if (activeTab === 'bookmarks') {
      if (!filteredBookmarks.length) {
        return (
          <FlatList
            data={[]}
            ListEmptyComponent={
              <View style={styles.center}>
                <MaterialCommunityIcons name={search ? "search-outline" : "bookmark-outline"} size={48} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  {search ? (isRTL ? 'لا توجد نتائج' : 'No results found.') : t('noBookmarksYet')}
                </Text>
              </View>
            }
          />
        );
      }
      return (
        <FlatList
          data={filteredBookmarks}
          renderItem={renderBookmark}
          keyExtractor={(item) => `${item.surahId}:${item.ayahNumber}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
          initialNumToRender={12}
          maxToRenderPerBatch={8}
          windowSize={5}
          removeClippedSubviews={true}
        />
      );
    }

    // ── Juz tab ───────────────────────────────
    if (activeTab === 'juz') {
      if (!juzSections.length) {
        return (
          <SectionList
            sections={[]}
            ListEmptyComponent={
              <View style={styles.center}>
                <Ionicons name="search-outline" size={40} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  {isRTL ? 'لا توجد نتائج' : 'No results found.'}
                </Text>
              </View>
            }
            contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
          />
        );
      }
      return (
        <SectionList
          sections={juzSections}
          renderItem={renderJuzSurah}
          renderSectionHeader={renderJuzHeader}
          keyExtractor={(item) => `juz-${item.number}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
          stickySectionHeadersEnabled={true}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
        />
      );
    }

    // ── Surah tab (default) ───────────────────
    return (
      <ModeSwitchPullGesture
        isAtTop={isAtTop}
        currentMode={quranMode}
        onModeSwitch={handleModeSwitch}
        scrollRef={surahScrollRef}
      >
        <GHFlatList
          ref={surahScrollRef}
          data={chapters}
          renderItem={renderSurah}
          keyExtractor={(item) => item.number.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
          getItemLayout={getItemLayout}
          initialNumToRender={15}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews={true}
          bounces={false}
          overScrollMode="never"
          onScroll={(e) => {
            const y = e.nativeEvent.contentOffset.y;
            isAtTop.value = y <= 2;
          }}
          scrollEventThrottle={16}
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons name="search-outline" size={40} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {t('noResults')}
              </Text>
            </View>
          }
        />
      </ModeSwitchPullGesture>
    );
  };

  // ── Memorization Mode: render MemorizeQuranScreen ──
  if (quranMode === 'memorization') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <MemorizeQuranScreen
          onBack={handleBackFromMemorize}
          allChapters={allChapters}
          onOpenSurah={handleOpenSurahFromMemorize}
          scrollRef={surahScrollRef}
          isAtTop={isAtTop}
          currentMode={quranMode}
          onModeSwitch={handleModeSwitch}
          onScroll={(e) => {
            const y = e.nativeEvent.contentOffset.y;
            isAtTop.value = y <= 2;
          }}
        />

        {/* ── Surah reader modal — available in memorization mode too ─── */}
        {selectedSurahId !== null && (
          <SurahScreen
            visible={true}
            surahNumber={selectedSurahId}
            initialAyahNumber={selectedAyahNumber}
            onClose={() => {
              setSelectedSurahId(null);
              setSelectedAyahNumber(null);
            }}
            onNavigate={(num) => {
              setSelectedAyahNumber(null);
              setSelectedSurahId(num);
            }}
            allChapters={allChapters}
            quranMode={quranMode}
            onModeSwitch={handleModeSwitch}
          />
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      {/* ── Title row: "Al Quran" + Header Icons ──────────────── */}
      <View style={[styles.headerRow, isRTL && styles.headerRowRTL]}>
        <Text style={[styles.title, { color: colors.text }, isRTL && { textAlign: 'right', fontFamily: 'Cairo_700Bold' }]}>
          {t('alQuran')}
        </Text>
        <View style={[styles.headerIcons, isRTL && styles.headerIconsRTL]}>
          {!hasSeenModeSwitchTip && (
            <TouchableOpacity 
              style={[styles.iconButton, { backgroundColor: isDark ? colors.surfaceElevated : '#FFFFFF', marginRight: 8 }]} 
              onPress={() => setIsTipModalVisible(true)}
            >
              <Ionicons name="information" size={20} color={colors.primary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.iconButton, { backgroundColor: isDark ? colors.surfaceElevated : '#FFFFFF' }]}
            onPress={async () => {
              const last = await getLastRead();
              const surahId = last?.surahId || 1;
              setMushafSurahId(surahId);
              setMushafPage(SURAH_META[surahId]?.page || 1);
              setMushafOpen(true);
            }}
            accessibilityLabel={isRTL ? 'المصحف' : 'Mushaf'}
          >
            <Ionicons name="book-outline" size={20} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.iconButton, { backgroundColor: isDark ? colors.surfaceElevated : '#FFFFFF' }, activeTab === 'bookmarks' && { shadowColor: colors.primary, elevation: 4 }]} 
            onPress={() => setActiveTab(activeTab === 'bookmarks' ? 'surah' : 'bookmarks')}
          >
            <Ionicons name={activeTab === 'bookmarks' ? "bookmark" : "bookmark-outline"} size={20} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.iconButton, { backgroundColor: isDark ? colors.surfaceElevated : '#FFFFFF' }, isSearchVisible && { shadowColor: colors.primary, elevation: 4 }]} 
            onPress={() => {
              const nextVisible = !isSearchVisible;
              setIsSearchVisible(nextVisible);
              if (!nextVisible) {
                setSearch('');
              } else {
                // Focus after render
                setTimeout(() => searchInputRef.current?.focus(), 100);
              }
            }}
          >
            <Ionicons name={isSearchVisible ? "close" : "search"} size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Expandable Search Bar ──────────────────────────────── */}
      {isSearchVisible && (
        <View style={styles.searchContainer}>
          <SearchBar ref={searchInputRef} value={search} onChangeText={setSearch} compact />
        </View>
      )}

      {/* ── Fixed Header Elements ──────────────────────────── */}
      {renderHeader()}

      {/* ── Content ────────────────────────────────────────── */}
      {renderContent()}

      {/* ── Surah reader modal — only mount when needed ─── */}
      {selectedSurahId !== null && (
        <SurahScreen
          visible={true}
          surahNumber={selectedSurahId}
          initialAyahNumber={selectedAyahNumber}
          onClose={() => {
            setSelectedSurahId(null);
            setSelectedAyahNumber(null);
          }}
          onNavigate={(num) => {
            setSelectedAyahNumber(null);
            setSelectedSurahId(num);
          }}
          allChapters={allChapters}
          quranMode={quranMode}
          onModeSwitch={handleModeSwitch}
        />
      )}

      <Modal
        visible={mushafOpen}
        animationType="slide"
        onRequestClose={() => setMushafOpen(false)}
      >
        <View style={{ flex: 1, backgroundColor: isDark ? '#1a1a1a' : '#fcf5e5' }}>
          <MushafScreen initialPage={mushafPage} surahId={mushafSurahId} />
          <TouchableOpacity
            onPress={() => setMushafOpen(false)}
            accessibilityLabel={isRTL ? 'إغلاق' : 'Close'}
            style={{
              position: 'absolute',
              top: insets.top + 8,
              [isRTL ? 'left' : 'right']: 16,
              width: 36,
              height: 36,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.9)',
            }}
          >
            <Ionicons name="close" size={22} color={colors.text} />
          </TouchableOpacity>
        </View>
      </Modal>

      {/* ── Mode Switch Tip Modal ─── */}
      <ModeSwitchTipModal
        visible={isTipModalVisible}
        onClose={() => setIsTipModalVisible(false)}
        onDismissForever={handleDismissTip}
      />
    </View>
  );
};


export default QuranScreen;
