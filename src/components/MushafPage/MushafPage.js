/**
 * MushafPage.js
 * Text-based Mushaf page renderer.
 *
 * Layout strategy:
 *  - The page is split into "sections" at surah boundaries.
 *  - Surah banners & Basmala are plain <View>/<Text> between sections.
 *  - Within each section, ONE parent <Text> holds all ayahs as nested
 *    <Text onPress> spans — this keeps the full-page RTL justified flow
 *    while still giving per-ayah tap zones.
 *  - The page uses a fixed height (pageHeight) so text fills the screen
 *    like a real printed mushaf.
 *  - When a surah starts at the top of the page, the page header is
 *    merged with the surah banner into one combined row to save space.
 */
import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, Dimensions } from 'react-native';
import { mushafPageStyles as s } from './MushafPage.styles';
import { SURAH_META } from '../../data/mushafMeta';

const { width } = Dimensions.get('window');

const toAI = (n) =>
  String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);

const ayahEndText = (num) => ` ﴿${toAI(num)}﴾ `;

export function useMushafPageData(pageNumber, words) {
  const surahsOnPage = useMemo(() => {
    const result = [];
    for (const [numStr, meta] of Object.entries(SURAH_META)) {
      if (meta.page === pageNumber) result.push({ num: Number(numStr), ...meta });
    }
    return result.sort((a, b) => a.num - b.num);
  }, [pageNumber]);

  const surahStartSet = useMemo(() => {
    const set = new Set(surahsOnPage.map(s => s.num));
    return set;
  }, [surahsOnPage]);

  const headerSurahMeta = useMemo(() =>
    words.length > 0 ? SURAH_META[words[0].surahNum] : null,
  [words]);

  const juzApprox = useMemo(() => {
    if (pageNumber <= 21)  return 1;  if (pageNumber <= 41)  return 2;
    if (pageNumber <= 61)  return 3;  if (pageNumber <= 81)  return 4;
    if (pageNumber <= 101) return 5;  if (pageNumber <= 121) return 6;
    if (pageNumber <= 141) return 7;  if (pageNumber <= 161) return 8;
    if (pageNumber <= 181) return 9;  if (pageNumber <= 201) return 10;
    if (pageNumber <= 221) return 11; if (pageNumber <= 241) return 12;
    if (pageNumber <= 261) return 13; if (pageNumber <= 281) return 14;
    if (pageNumber <= 301) return 15; if (pageNumber <= 321) return 16;
    if (pageNumber <= 341) return 17; if (pageNumber <= 361) return 18;
    if (pageNumber <= 381) return 19; if (pageNumber <= 401) return 20;
    if (pageNumber <= 421) return 21; if (pageNumber <= 441) return 22;
    if (pageNumber <= 461) return 23; if (pageNumber <= 481) return 24;
    if (pageNumber <= 501) return 25; if (pageNumber <= 521) return 26;
    if (pageNumber <= 541) return 27; if (pageNumber <= 561) return 28;
    if (pageNumber <= 581) return 29; return 30;
  }, [pageNumber]);

  const ayahGroups = useMemo(() => {
    const groups = [];
    let current = null;
    for (const word of words) {
      const key = `${word.surahNum}-${word.ayahNum}`;
      if (!current || current.key !== key) {
        if (current) groups.push(current);
        current = { key, surahNum: word.surahNum, ayahNum: word.ayahNum, words: [] };
      }
      current.words.push(word);
    }
    if (current) groups.push(current);
    return groups;
  }, [words]);

  const sections = useMemo(() => {
    const result = [];
    let currentAyahs = [];
    let seenSurahs = new Set();

    for (const group of ayahGroups) {
      const isNewSurah = !seenSurahs.has(group.surahNum) && surahStartSet.has(group.surahNum);
      seenSurahs.add(group.surahNum);

      if (isNewSurah) {
        if (currentAyahs.length > 0) {
          result.push({ type: 'text', ayahs: currentAyahs });
          currentAyahs = [];
        }
        const meta = SURAH_META[group.surahNum];
        result.push({ type: 'banner', meta, surahNum: group.surahNum });
        if (meta?.showBasmala) result.push({ type: 'basmala' });
      }

      currentAyahs.push(group);
    }

    if (currentAyahs.length > 0) {
      result.push({ type: 'text', ayahs: currentAyahs });
    }

    return result;
  }, [ayahGroups, surahStartSet]);

  const firstSectionIsBanner = sections.length > 0 && sections[0].type === 'banner';
  const firstBannerMeta = firstSectionIsBanner ? sections[0].meta : null;

  return {
    surahsOnPage,
    surahStartSet,
    headerSurahMeta,
    juzApprox,
    ayahGroups,
    sections,
    firstSectionIsBanner,
    firstBannerMeta
  };
}

// Math function removed as we now use native flex measurement

const MushafTextFragment = React.memo(({
  renderSections,
  lineHeight,
  activeSurah = null,
  activeAyah = null,
  onAyahTap = () => {},
  onAyahLongPress = () => {},
}) => {
  return (
    <>
      {renderSections.map((section, si) => {
        if (section.type === 'banner') {
          return <SurahBanner key={`banner-${si}`} meta={section.meta} />;
        }
        if (section.type === 'basmala') {
          return (
            <Text key={`basmala-${si}`} style={s.basmala}>
              {'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ'}
            </Text>
          );
        }
        return (
          <Text 
            key={`section-${si}`} 
            style={[s.mushafText, { lineHeight }]}
          >
            {section.ayahs.map((group) => {
              const isActive =
                activeSurah !== null &&
                activeAyah !== null &&
                group.surahNum === activeSurah &&
                group.ayahNum === activeAyah;

              return (
                <Text
                  key={group.key}
                  onPress={() => onAyahTap(group.surahNum, group.ayahNum)}
                  onLongPress={() => onAyahLongPress(group.surahNum, group.ayahNum)}
                  delayLongPress={400}
                  style={isActive ? s.ayahActive : undefined}
                >
                  {group.words.map((w) => w.isAyahEnd ? '' : w.text).filter(Boolean).join(' ') + ' '}
                  <Text style={s.ayahMarker}>{ayahEndText(group.ayahNum)}</Text>
                </Text>
              );
            })}
          </Text>
        );
      })}
    </>
  );
});

// ── PURE SYNCHRONOUS LAYOUT ────────────────────────────────────────────────
// We rely entirely on JS math to compute line height based on character counts.

const MushafPage = React.memo(({
  pageNumber,
  words = [],
  loading = false,
  error = false,
  activeSurah = null,
  activeAyah = null,
  onAyahTap = () => {},
  onAyahLongPress = () => {},
  pageHeight = null,
  lineHeight = null, // Injected by the measurer cache
}) => {
  const FONT_SIZE = Math.max(16, width / 22);

  const {
    headerSurahMeta,
    juzApprox,
    sections,
    firstSectionIsBanner,
    firstBannerMeta
  } = useMushafPageData(pageNumber, words);

  // ── Early returns AFTER all hooks ──────────────────────────────────────────

  if (loading) {
    return (
      <View style={[s.centerState, { width, height: pageHeight || width * 1.42 }]}>
        <ActivityIndicator size="large" color="#1B6B5A" />
        <Text style={s.stateText}>{'جارٍ التحميل…\nLoading…'}</Text>
      </View>
    );
  }

  if (error || words.length === 0) {
    return (
      <View style={[s.centerState, { width, height: pageHeight || width * 1.42 }]}>
        <Text style={[s.stateText, { fontSize: 28 }]}>📵</Text>
        <Text style={s.stateText}>{`Page ${pageNumber} unavailable\nCheck internet connection`}</Text>
      </View>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  const renderSections = firstSectionIsBanner ? sections.slice(1) : sections;

  if (!lineHeight) {
    return <View style={[s.page, { flex: 1 }]} />;
  }

  return (
    <View style={[s.page, { flex: 1 }]}>
      {firstSectionIsBanner ? (
        /* Combined header: merges page info with surah banner */
        <CombinedHeader
          juz={juzApprox}
          pageNumber={pageNumber}
          meta={firstBannerMeta}
        />
      ) : (
        /* Standard header: juz / surah name / page number */
        <View style={s.pageHeader}>
          <Text style={s.headerText}>{`جزء ${toAI(juzApprox)}`}</Text>
          <Text style={s.headerSurahName} numberOfLines={1}>{headerSurahMeta?.nameAr || ''}</Text>
          <Text style={[s.headerText, { textAlign: 'right' }]}>{toAI(pageNumber)}</Text>
        </View>
      )}

      {/* ── Page content (fills available space) ── */}
      <View style={[s.contentArea, { justifyContent: 'space-between' }]}>
        <View>
          <MushafTextFragment
            renderSections={renderSections}
            lineHeight={lineHeight}
            activeSurah={activeSurah}
            activeAyah={activeAyah}
            onAyahTap={onAyahTap}
            onAyahLongPress={onAyahLongPress}
          />
        </View>
      </View>

      {/* ── Page footer ──────────────────────────── */}
      <View style={s.footer}>
        <Text style={s.footerText}>{headerSurahMeta?.nameAr || ''}</Text>
        <Text style={s.footerOrnament}>❋</Text>
        <Text style={[s.footerText, s.footerTextRight]}>{toAI(pageNumber)}</Text>
      </View>
    </View>
  );
});

// ── Combined Header — merges page info with surah banner ──────────────────────
// Shows: [جزء X] ── سورة الفاتحة ── [page#]
const CombinedHeader = React.memo(({ juz, pageNumber, meta }) => (
  <View style={s.combinedHeader}>
    <View style={s.combinedHeaderSide}>
      <Text style={s.combinedHeaderSideText}>{`جزء ${toAI(juz)}`}</Text>
    </View>
    <View style={s.combinedHeaderCenter}>
      <View style={s.combinedHeaderLine} />
      <View style={s.combinedHeaderPill}>
        <Text style={s.combinedHeaderSurahName}>{meta?.nameAr || ''}</Text>
      </View>
      <View style={s.combinedHeaderLine} />
    </View>
    <View style={[s.combinedHeaderSide, { alignItems: 'flex-end' }]}>
      <Text style={s.combinedHeaderSideText}>{toAI(pageNumber)}</Text>
    </View>
  </View>
));

// ── Surah Banner — Clean minimalist design ────────────────────────────────────
const SurahBanner = React.memo(({ meta }) => (
  <View style={s.surahBanner}>
    <View style={s.bannerLine} />
    <View style={s.bannerPill}>
      <Text style={s.surahNameAr}>{meta.nameAr}</Text>
    </View>
    <View style={s.bannerLine} />
  </View>
));

// ── Page Measurer — Invisible Node for Layout Math ────────────────────────────
export const PageMeasurer = React.memo(({ pageNumber, words, onMeasured }) => {
  const {
    headerSurahMeta,
    juzApprox,
    sections,
    firstSectionIsBanner,
    firstBannerMeta
  } = useMushafPageData(pageNumber, words);
  const FONT_SIZE = Math.max(16, width / 22);

  const renderSections = firstSectionIsBanner ? sections.slice(1) : sections;

  const BASELINE_MULT = 1.5;
  const BASELINE_LINE_HEIGHT = FONT_SIZE * BASELINE_MULT;
  
  const [metrics, setMetrics] = React.useState({
    containerHeight: null,
    fixedHeights: {},
    textHeights: {},
  });

  // Count how many of each we expect so we know when to calculate
  const expectedFixed = renderSections.filter(s => s.type === 'banner' || s.type === 'basmala').length;
  const expectedText = renderSections.filter(s => s.type === 'text').length;

  React.useEffect(() => {
    const fixedKeys = Object.keys(metrics.fixedHeights);
    const textKeys = Object.keys(metrics.textHeights);

    if (
      metrics.containerHeight !== null &&
      fixedKeys.length === expectedFixed &&
      textKeys.length === expectedText &&
      textKeys.length > 0
    ) {
      const totalFixed = fixedKeys.reduce((sum, k) => sum + metrics.fixedHeights[k], 0);
      const totalText = textKeys.reduce((sum, k) => sum + metrics.textHeights[k], 0);

      // All measurements are in!
      const H2_text = metrics.containerHeight - totalFixed;
      const H1_text = totalText;
      const L1 = BASELINE_LINE_HEIGHT;
      
      const lines = Math.round(H1_text / L1);
      if (lines > 0) {
        // Distribute the exact remaining space across the true line count!
        const targetLineHeight = H2_text / lines;
        
        console.log(`[Mushaf Layout] Page ${pageNumber}: H1(text)=${H1_text.toFixed(1)} H2(text)=${H2_text.toFixed(1)} FixedH=${totalFixed.toFixed(1)} ContainerH=${metrics.containerHeight.toFixed(1)} L1=${L1.toFixed(1)} L2=${targetLineHeight.toFixed(1)} lines=${lines}`);
        
        // No clamping! Trust the line count!
        onMeasured(targetLineHeight);
      }
    }
  }, [metrics, expectedFixed, expectedText, BASELINE_LINE_HEIGHT, onMeasured]);

  return (
    <View style={{ position: 'absolute', opacity: 0, top: 0, bottom: 0, left: 0, right: 0, zIndex: -100 }} pointerEvents="none">
      <View style={[s.page, { flex: 1 }]}>
        {/* Headers */}
        {firstSectionIsBanner ? (
          <CombinedHeader juz={juzApprox} pageNumber={pageNumber} meta={firstBannerMeta} />
        ) : (
          <View style={s.pageHeader}>
            <Text style={s.headerText}>{`جزء ${toAI(juzApprox)}`}</Text>
            <Text style={s.headerSurahName} numberOfLines={1}>{headerSurahMeta?.nameAr || ''}</Text>
            <Text style={[s.headerText, { textAlign: 'right' }]}>{toAI(pageNumber)}</Text>
          </View>
        )}

        <View 
          style={[s.contentArea, { justifyContent: 'space-between' }]}
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height;
            setMetrics(prev => ({ ...prev, containerHeight: h }));
          }}
        >
          <View>
            {renderSections.map((section, si) => {
              if (section.type === 'banner') {
                return (
                  <View 
                    key={`banner-${si}`} 
                    onLayout={(e) => {
                      const h = e.nativeEvent.layout.height;
                      setMetrics(prev => ({ ...prev, fixedHeights: { ...prev.fixedHeights, [`banner-${si}`]: h } }));
                    }}
                  >
                    <SurahBanner meta={section.meta} />
                  </View>
                );
              }
              if (section.type === 'basmala') {
                return (
                  <View 
                    key={`basmala-${si}`}
                    onLayout={(e) => {
                      const h = e.nativeEvent.layout.height;
                      setMetrics(prev => ({ ...prev, fixedHeights: { ...prev.fixedHeights, [`basmala-${si}`]: h } }));
                    }}
                  >
                    <Text style={s.basmala}>
                      {'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ'}
                    </Text>
                  </View>
                );
              }
              
              // Text section
              return (
                <View
                  key={`section-${si}`}
                  onLayout={(e) => {
                    const h = e.nativeEvent.layout.height;
                    setMetrics(prev => ({ ...prev, textHeights: { ...prev.textHeights, [`section-${si}`]: h } }));
                  }}
                >
                  <Text style={[s.mushafText, { lineHeight: BASELINE_LINE_HEIGHT }]}>
                    {section.ayahs.map((group) => {
                      return (
                        <Text key={group.key}>
                          {group.words.map((w) => w.isAyahEnd ? '' : w.text).filter(Boolean).join(' ') + ' '}
                          <Text style={s.ayahMarker}>{ayahEndText(group.ayahNum)}</Text>
                        </Text>
                      );
                    })}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Footers */}
        <View style={s.footer}>
          <Text style={s.footerText}>{headerSurahMeta?.nameAr || ''}</Text>
          <Text style={s.footerOrnament}>❋</Text>
          <Text style={[s.footerText, s.footerTextRight]}>{toAI(pageNumber)}</Text>
        </View>
      </View>
    </View>
  );
});

export default MushafPage;
