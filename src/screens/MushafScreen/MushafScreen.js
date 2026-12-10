import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  useWindowDimensions,
  ActivityIndicator,
  Animated,
  TouchableOpacity,
  ScrollView,
  PanResponder,
  AppState,
} from 'react-native';
import { styles } from './MushafScreen.styles';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../utils/formatUtils';
import MushafPage, { PageMeasurer } from '../../components/MushafPage/MushafPage';
import { fetchPageText, prefetchPages } from '../../services/mushafTextService';
import { fetchTafseer } from '../../services/quranApi';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PixelRatio } from 'react-native';

let pageMeasurementsCache = new Map();
let cacheLoaded = false;
let cacheDirty = false;

const loadLayoutCache = async () => {
  if (cacheLoaded) return;
  try {
    const data = await AsyncStorage.getItem('mushaf_layout_cache');
    if (data) {
      const parsed = JSON.parse(data);
      pageMeasurementsCache = new Map(Object.entries(parsed));
    }
  } catch (e) {}
  cacheLoaded = true;
};

const markCacheDirty = () => {
  cacheDirty = true;
};

const flushCacheToStorage = () => {
  if (!cacheDirty) return;
  cacheDirty = false;
  AsyncStorage.setItem(
    'mushaf_layout_cache',
    JSON.stringify(Object.fromEntries(pageMeasurementsCache))
  ).catch(() => {});
};

// ─────────────────────────────────────────────────────────────────────────────
// MushafScreen
// Root component — manages paging state, delegates rendering to MushafPageRenderer
// ─────────────────────────────────────────────────────────────────────────────
const MushafScreen = ({
  initialPage = 1,
  surahId = null,
  ayahNumber = null,
  targetPage = null,
  onPageChange = () => {},
  onAyahClick = () => {},
  showMiniPlayer = false,
  verses = [],
  chapterMeta = null,
}) => {
  const { colors, isDark } = useTheme();
  const [cacheReady, setCacheReady] = useState(cacheLoaded);
  const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.dir() === 'rtl';
  const listRef = useRef(null);

  useEffect(() => {
    if (!cacheLoaded) {
      loadLayoutCache().then(() => setCacheReady(true));
    }
  }, []);

  // Persist layout cache on unmount or when the app goes to background
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') {
        flushCacheToStorage();
      }
    });
    return () => {
      subscription.remove();
      flushCacheToStorage();
    };
  }, []);

  const mushafBg = isDark ? '#1a1a1a' : '#fcf5e5';

  const safeInitialPage = Math.max(1, Math.min(604, Number(targetPage || initialPage) || 1));
  const NAV_BAR_HEIGHT = 60;
  // pageHeight is no longer manually calculated; flex: 1 will handle it naturally.
  const [activePage, setActivePage] = useState(safeInitialPage);

  // ─── Ayah info panel state ──────────────
  const [selectedInfo, setSelectedInfo] = useState(null);
  const [tafseer, setTafseer] = useState({ text: '', source: '', loading: false });
  const infoPanelAnim = useRef(new Animated.Value(0)).current;

  const showAyahInfo = useCallback((clickedSurahId, clickedAyahNumber) => {
    const verse = verses.find(v => v.number === clickedAyahNumber);

    setSelectedInfo({
      surahId: clickedSurahId,
      ayahNumber: clickedAyahNumber,
      arabic: verse?.arabic || '',
      translation: verse?.translation || '',
      transliteration: verse?.transliteration || '',
      surahName: isRTL ? (chapterMeta?.arabicName || '') : (chapterMeta?.name || ''),
    });

    setTafseer({ text: '', source: '', loading: true });
    fetchTafseer(clickedSurahId, clickedAyahNumber, isRTL ? 'ar' : 'en')
      .then(result => setTafseer({ ...result, loading: false }))
      .catch(() => setTafseer({ text: '', source: '', loading: false }));

    Animated.spring(infoPanelAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 65,
      friction: 10,
    }).start();
  }, [verses, chapterMeta, isRTL]);

  const hideAyahInfo = useCallback(() => {
    Animated.timing(infoPanelAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setSelectedInfo(null));
  }, []);

  const pages = useMemo(() => Array.from({ length: 604 }, (_, i) => i + 1), []);

  useEffect(() => {
    const target = targetPage !== null
      ? Math.max(1, Math.min(604, Number(targetPage)))
      : (initialPage ? Math.max(1, Math.min(604, Number(initialPage))) : null);

    if (target && target !== activePage && listRef.current) {
      listRef.current.scrollToIndex({ index: target - 1, animated: true });
      setActivePage(target);
    }
  }, [targetPage, initialPage]);

  const handleScroll = useCallback((event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const newIndex = Math.round(offsetX / SCREEN_WIDTH);
    const newPage = newIndex + 1;
    if (newPage !== activePage && newPage >= 1 && newPage <= 604) {
      setActivePage(newPage);
      onPageChange(newPage);
      hideAyahInfo();
      // Prefetch adjacent pages up to 3 for aggressive text fetching and pre-measuring
      prefetchPages(newPage, 3);
    }
  }, [activePage, SCREEN_WIDTH, onPageChange, hideAyahInfo]);

  const goToNextPage = useCallback(() => {
    if (activePage < 604 && listRef.current) {
      listRef.current.scrollToIndex({ index: activePage, animated: true });
    }
  }, [activePage]);

  const goToPrevPage = useCallback(() => {
    if (activePage > 1 && listRef.current) {
      listRef.current.scrollToIndex({ index: activePage - 2, animated: true });
    }
  }, [activePage]);

  const renderItem = useCallback(({ item: pageNum }) => (
    <MushafPageRenderer
      pageNum={pageNum}
      activePage={activePage}
      activeSurah={surahId}
      activeAyah={ayahNumber}
      pageWidth={SCREEN_WIDTH}
      mushafBg={mushafBg}
      onAyahTap={onAyahClick}
      onAyahLongPress={showAyahInfo}
    />
  ), [activePage, surahId, ayahNumber, SCREEN_WIDTH, onAyahClick, showAyahInfo, mushafBg]);

  // ─── Drag-to-dismiss for info panel ──────
  const dragY = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => g.dy > 5,
      onPanResponderMove: (_, g) => {
        if (g.dy > 0) dragY.setValue(g.dy);
      },
      onPanResponderRelease: (_, g) => {
        if (g.dy > 80 || g.vy > 0.5) {
          Animated.timing(dragY, {
            toValue: 400,
            duration: 200,
            useNativeDriver: true,
          }).start(() => {
            setSelectedInfo(null);
            dragY.setValue(0);
            infoPanelAnim.setValue(0);
          });
        } else {
          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
            tension: 100,
            friction: 10,
          }).start();
        }
      },
    })
  ).current;

  const panelTranslateY = Animated.add(
    infoPanelAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [300, 0],
    }),
    dragY
  );

  if (!cacheReady) {
    return <View style={{ flex: 1, backgroundColor: mushafBg }} />;
  }

  return (
    <View style={[styles.container, { backgroundColor: mushafBg }]}>
      <FlatList
        style={{ flex: 1 }}
        ref={listRef}
        data={pages}
        keyExtractor={(item) => String(item)}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        getItemLayout={(_, index) => ({
          length: SCREEN_WIDTH,
          offset: SCREEN_WIDTH * index,
          index,
        })}
        initialScrollIndex={safeInitialPage - 1}
        onScrollToIndexFailed={(info) => {
          setTimeout(() => {
            listRef.current?.scrollToIndex({ index: info.index, animated: false });
          }, 150);
        }}
        windowSize={3}
        initialNumToRender={1}
        maxToRenderPerBatch={2}
        removeClippedSubviews={false}
        inverted={true}
      />

      {/* Floating Pagination removed by user request */}

      {/* Explicit Bottom Navigation Bar */}
      <View style={{
        height: NAV_BAR_HEIGHT,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: isDark ? '#333' : '#E5E5E5',
        paddingBottom: insets.bottom > 0 ? 0 : 10,
      }}>
        <TouchableOpacity 
          onPress={goToNextPage} 
          disabled={activePage === 604}
          style={{ padding: 10, opacity: activePage === 604 ? 0.3 : 1 }}
        >
          <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={24} color={colors.primary} />
        </TouchableOpacity>
        
        <Text style={{ fontSize: 14, color: colors.text, fontWeight: '600' }}>
          {isRTL ? 'الصفحة ' : 'Page '}{formatNumber(activePage, isRTL)}
        </Text>

        <TouchableOpacity 
          onPress={goToPrevPage} 
          disabled={activePage === 1}
          style={{ padding: 10, opacity: activePage === 1 ? 0.3 : 1 }}
        >
          <Ionicons name={isRTL ? "chevron-forward" : "chevron-back"} size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* ── Ayah Info Panel ── */}
      {selectedInfo && (
        <Animated.View
          style={[
            styles.infoPanel,
            {
              backgroundColor: colors.surface,
              paddingBottom: insets.bottom + (showMiniPlayer ? 90 : 16),
              transform: [{ translateY: panelTranslateY }],
            },
          ]}
        >
          {/* Drag handle */}
          <View {...panResponder.panHandlers} style={styles.infoPanelHandle}>
            <View style={[styles.infoPanelHandleBar, { backgroundColor: colors.border }]} />
          </View>

          {/* Header */}
          <View style={[styles.infoPanelHeader, isRTL && { flexDirection: 'row-reverse' }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.infoPanelTitle, { color: colors.text }, isRTL && { textAlign: 'right' }]}>
                {selectedInfo.surahName}
              </Text>
              <Text style={[styles.infoPanelSubtitle, { color: colors.primary }, isRTL && { textAlign: 'right' }]}>
                {t('ayahNumbered', { count: formatNumber(selectedInfo.ayahNumber, isRTL) })}
              </Text>
            </View>
            <TouchableOpacity
              onPress={hideAyahInfo}
              style={[styles.infoPanelCloseBtn, { backgroundColor: colors.textSecondary + '15' }]}
            >
              <Ionicons name="close" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Content */}
          {!!selectedInfo.arabic && (
            <ScrollView style={styles.infoPanelScroll} showsVerticalScrollIndicator={false}>
              <Text style={[styles.infoPanelArabic, { color: colors.text }]}>
                {selectedInfo.arabic}
              </Text>
              {!!selectedInfo.transliteration && (
                <Text style={[styles.infoPanelTranslit, { color: colors.primary + 'CC' }]}>
                  {selectedInfo.transliteration}
                </Text>
              )}
              {!!selectedInfo.translation && (
                <Text style={[styles.infoPanelTranslation, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>
                  {selectedInfo.translation}
                </Text>
              )}

              {/* Tafseer Section */}
              <View style={[styles.tafseerSection, { borderTopColor: colors.border }]}>
                <View style={[styles.tafseerHeader, isRTL && { flexDirection: 'row-reverse' }]}>
                  <Ionicons name="book-outline" size={14} color={colors.primary} />
                  <Text style={[styles.tafseerLabel, { color: colors.primary }]}>
                    {isRTL ? 'التفسير' : 'Tafseer'}
                  </Text>
                  {!!tafseer.source && (
                    <Text style={[styles.tafseerSource, { color: colors.textSecondary }]}>
                      {` · ${tafseer.source}`}
                    </Text>
                  )}
                </View>
                {tafseer.loading ? (
                  <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 10 }} />
                ) : tafseer.text ? (
                  <Text style={[styles.tafseerText, { color: colors.text }, isRTL && { textAlign: 'right' }]}>
                    {tafseer.text}
                  </Text>
                ) : (
                  <Text style={[styles.tafseerEmpty, { color: colors.textSecondary }]}>
                    {isRTL ? 'التفسير غير متوفر' : 'Tafseer not available'}
                  </Text>
                )}
              </View>
            </ScrollView>
          )}
        </Animated.View>
      )}
    </View>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// MushafPageRenderer
// Fetches text data for the page and renders MushafPage (text-based).
// ALL hooks called unconditionally before any early return.
// ─────────────────────────────────────────────────────────────────────────────

const MushafPageRenderer = React.memo(({
  pageNum,
  activePage,
  activeSurah,
  activeAyah,
  pageWidth,
  mushafBg,
  onAyahTap,
  onAyahLongPress,
}) => {
  const FONT_SIZE = Math.max(16, pageWidth / 22);
  const fontScale = PixelRatio.getFontScale();
  // v6: includeFontPadding false fix
  const cacheKey = `mushaf_layout_v6_${pageNum}_${Math.round(pageWidth)}_${Math.round(FONT_SIZE)}_${fontScale.toFixed(2)}`;

  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [computedLineHeight, setComputedLineHeight] = useState(() => pageMeasurementsCache.get(cacheKey) || null);
  const [canMeasure, setCanMeasure] = useState(false);

  // Pre-measure up to 3 pages away
  const distance = Math.abs(pageNum - activePage);
  const isNearby = distance <= 3;

  useEffect(() => {
    if (!isNearby) return;
    let cancelled = false;
    setLoading(true);
    setError(false);
    fetchPageText(pageNum)
      .then((result) => {
        if (!cancelled) {
          setWords(result);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(true);
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [pageNum, isNearby]);

  const needsMeasurement = !loading && !error && words.length > 0 && !computedLineHeight;

  // Stagger measurement mounting to prioritize the current page
  useEffect(() => {
    if (needsMeasurement) {
      // Current page = 0ms, ±1 = 50ms, ±2 = 100ms, ±3 = 150ms
      const delay = distance * 50;
      const timer = setTimeout(() => setCanMeasure(true), delay);
      return () => clearTimeout(timer);
    } else {
      setCanMeasure(false);
    }
  }, [needsMeasurement, distance]);

  if (!isNearby) {
    return <View style={{ width: pageWidth, flex: 1, backgroundColor: mushafBg }} />;
  }

  return (
    <View style={{ flex: 1, width: pageWidth, backgroundColor: mushafBg, overflow: 'hidden' }}>
      {(needsMeasurement && canMeasure) && (
        <PageMeasurer 
          pageNumber={pageNum} 
          words={words} 
          onMeasured={(val) => {
            pageMeasurementsCache.set(cacheKey, val);
            setComputedLineHeight(val);
            markCacheDirty();
          }} 
        />
      )}
      <MushafPage
        pageNumber={pageNum}
        words={words}
        loading={loading}
        error={error}
        activeSurah={activeSurah}
        activeAyah={activeAyah}
        onAyahTap={onAyahTap}
        onAyahLongPress={onAyahLongPress}
        lineHeight={computedLineHeight}
      />
    </View>
  );
});

// ─────────────────────────────────────────────────────────────────────────────

export default MushafScreen;
