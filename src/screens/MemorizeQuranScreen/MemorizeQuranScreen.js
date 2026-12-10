/**
 * MemorizeQuranScreen — Full-screen "Memorize al-Quran" view.
 *
 * Renders when the user switches to memorization mode via pull-down gesture
 * on the Quran surah list. Design based on the uploaded reference image.
 *
 * Features:
 *   - Juz' / Surah pill tabs
 *   - Expandable Juz gradient cards with circular progress
 *   - Per-surah progress bars and memorized toggles
 *   - Three-dot menu per Juz (mark all memorized, reset)
 *
 * Props:
 *   onBack         {function}   — return to reading mode
 *   allChapters    {Array}      — chapter metadata from useChapters
 *   onOpenSurah    {function(surahId)}  — open a surah in memorization reader
 */
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, StatusBar,
  ActivityIndicator, LayoutAnimation, Platform, UIManager,
} from 'react-native';
import { FlatList as GHFlatList } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../utils/formatUtils';

import CircularProgress from '../../components/CircularProgress';
import juzData from '../../data/juzData';
import {
  getAllProgress,
  toggleSurahMemorized,
  getJuzProgress,
  markJuzMemorized,
  resetJuzProgress,
} from '../../services/memorizationStorage';
import ModeSwitchPullGesture from '../../components/ModeSwitchPullGesture/ModeSwitchPullGesture';
import { styles } from './MemorizeQuranScreen.styles';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ── Juz Card Component ──────────────────────────
const JuzCard = React.memo(({
  juz,
  surahs,
  progress,
  allProgress,
  isExpanded,
  onToggleExpand,
  onToggleMemorized,
  onMarkAllMemorized,
  onResetJuz,
  onOpenSurah,
  colors,
  isDark,
  isRTL,
  t,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const percentage = Math.round(progress * 100);

  // Build surah subtitle text
  const surahNames = surahs.slice(0, 2).map(
    (s) => `${isRTL ? s.arabicName : s.name} (${s.startAyah || 1}-${s.ayahs})`
  );
  const subtitle = surahNames.join(isRTL ? ' ، ' : ', ') + (surahs.length > 2 ? '...' : '');

  return (
    <View style={[styles.juzCard, { backgroundColor: isDark ? colors.surfaceElevated : colors.surface }]}>
      {/* Gradient header */}
      <TouchableOpacity activeOpacity={0.85} onPress={onToggleExpand}>
        <LinearGradient
          colors={
            percentage === 100
              ? [colors.primary, colors.primaryDark]
              : isDark
                ? [colors.surfaceElevated, colors.surfaceElevated]
                : ['#F8FAFA', '#F0F4F4']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.juzCardHeader, isRTL && styles.juzCardHeaderRTL]}
        >
          <View style={styles.juzCardTitleArea}>
            <Text style={[
              styles.juzCardTitle,
              percentage === 100 ? { color: '#FFF' } : { color: colors.text },
              isRTL && styles.juzCardTitleRTL,
            ]}>
              {isRTL
                ? `الجزء ${formatNumber(juz.juz, isRTL)}`
                : `${t('juzNo', { number: juz.juz })}`
              }
            </Text>
            <Text style={[
              styles.juzCardSubtitle,
              percentage === 100 ? { color: 'rgba(255,255,255,0.75)' } : { color: colors.textSecondary },
              isRTL && styles.juzCardSubtitleRTL,
            ]} numberOfLines={1}>
              {subtitle}
            </Text>
          </View>

          {/* Circular progress */}
          <CircularProgress
            progress={progress}
            size={48}
            strokeWidth={3.5}
            color={percentage === 100 ? '#FFFFFF' : colors.primary}
            trackColor={percentage === 100 ? 'rgba(255,255,255,0.25)' : (isDark ? colors.border : 'rgba(0,0,0,0.06)')}
            textColor={percentage === 100 ? '#FFFFFF' : colors.primary}
            fontSize={11}
          />

          {/* Menu button */}
          <TouchableOpacity
            style={[
              styles.juzMenuBtn,
              percentage !== 100 && {
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
              },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              setShowMenu(!showMenu);
            }}
            activeOpacity={0.7}
          >
            <Ionicons
              name="ellipsis-horizontal"
              size={18}
              color={percentage === 100 ? '#FFF' : colors.textSecondary}
            />
          </TouchableOpacity>
        </LinearGradient>
      </TouchableOpacity>

      {/* Menu dropdown */}
      {showMenu && (
        <View style={{
          flexDirection: isRTL ? 'row-reverse' : 'row',
          paddingHorizontal: 18,
          paddingVertical: 10,
          gap: 10,
          borderBottomWidth: 1,
          borderBottomColor: isDark ? colors.border : colors.divider,
        }}>
          <TouchableOpacity
            style={[styles.surahActionBtn, { backgroundColor: colors.primary + '15' }]}
            onPress={() => {
              onMarkAllMemorized();
              setShowMenu(false);
            }}
          >
            <Ionicons name="checkmark-done" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.surahActionBtn, { backgroundColor: colors.accent + '15' }]}
            onPress={() => {
              onResetJuz();
              setShowMenu(false);
            }}
          >
            <Ionicons name="refresh" size={18} color={colors.accent} />
          </TouchableOpacity>
        </View>
      )}

      {/* Expanded surah list */}
      {isExpanded && (
        <View style={styles.juzExpandedContent}>
          {surahs.map((surah, idx) => {
            const sp = allProgress[surah.number] || { memorized: false, progress: 0 };
            const surahPct = sp.memorized ? 100 : Math.round(sp.progress * 100);
            const isLast = idx === surahs.length - 1;

            return (
              <View key={surah.number}>
                <TouchableOpacity
                  style={[styles.surahRow, isRTL && styles.surahRowRTL]}
                  activeOpacity={0.7}
                  onPress={() => onOpenSurah(surah.number)}
                >
                  {/* Number badge */}
                  <View style={[styles.surahNumberBadge, { backgroundColor: colors.primary + '12' }]}>
                    <Text style={[styles.surahNumberText, { color: colors.primary }]}>
                      {formatNumber(surah.number, isRTL)}
                    </Text>
                  </View>

                  {/* Surah info */}
                  <View style={[styles.surahInfo, isRTL && styles.surahInfoRTL]}>
                    <Text style={[styles.surahName, { color: colors.text }, isRTL && styles.surahNameRTL]}>
                      {isRTL ? surah.arabicName : surah.name}
                    </Text>
                    <Text style={[styles.surahMeta, { color: colors.textSecondary }, isRTL && styles.surahMetaRTL]}>
                      {isRTL ? surah.translationName : surah.arabicName}  ·  {formatNumber(surah.ayahs, isRTL)} {t('ayah')}
                    </Text>

                    {/* Progress bar */}
                    <View style={[styles.surahProgressBar, { backgroundColor: isDark ? colors.border : colors.divider }]}>
                      <View style={[
                        styles.surahProgressFill,
                        {
                          backgroundColor: sp.memorized ? colors.primary : colors.primary + '80',
                          width: `${surahPct}%`,
                        },
                        isRTL && { position: 'absolute', right: 0 },
                      ]} />
                    </View>
                  </View>

                  {/* Actions */}
                  <View style={[styles.surahActions, isRTL && styles.surahActionsRTL]}>
                    {/* Memorized toggle */}
                    <TouchableOpacity
                      style={[
                        styles.surahActionBtn,
                        {
                          backgroundColor: sp.memorized ? colors.primary + '20' : (isDark ? colors.border : colors.divider),
                        },
                      ]}
                      onPress={() => {
                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                        onToggleMemorized(surah.number);
                      }}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={sp.memorized ? 'checkmark-circle' : 'checkmark-circle-outline'}
                        size={18}
                        color={sp.memorized ? colors.primary : colors.textSecondary}
                      />
                    </TouchableOpacity>

                    {/* Play */}
                    <TouchableOpacity
                      style={[styles.surahActionBtn, { backgroundColor: isDark ? colors.border : colors.divider }]}
                      onPress={() => onOpenSurah(surah.number)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="play" size={16} color={colors.primary} />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>

                {!isLast && (
                  <View style={[styles.surahDivider, { backgroundColor: isDark ? colors.border : colors.divider }]} />
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
});

JuzCard.displayName = 'JuzCard';

// ── Main Screen ──────────────────────────────────
const MemorizeQuranScreen = ({ onBack, allChapters, onOpenSurah, scrollRef, onScroll, isAtTop, currentMode, onModeSwitch }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const [activeTab, setActiveTab] = useState('juz'); // 'juz' | 'surah'
  const [expandedJuz, setExpandedJuz] = useState(null);
  const [allProgress, setAllProgress] = useState({});
  const [loading, setLoading] = useState(true);

  // Load progress on mount
  useEffect(() => {
    getAllProgress()
      .then((data) => {
        setAllProgress(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // ── Toggle expand Juz card ──
  const handleToggleExpand = useCallback((juzNumber) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedJuz((prev) => (prev === juzNumber ? null : juzNumber));
  }, []);

  // ── Toggle surah memorized ──
  const handleToggleMemorized = useCallback(async (surahId) => {
    const { allProgress: updated } = await toggleSurahMemorized(surahId);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setAllProgress(updated);
  }, []);

  // ── Mark all in Juz memorized ──
  const handleMarkAllMemorized = useCallback(async (juzNumber) => {
    const updated = await markJuzMemorized(juzNumber);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setAllProgress(updated);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, []);

  // ── Reset Juz progress ──
  const handleResetJuz = useCallback(async (juzNumber) => {
    const updated = await resetJuzProgress(juzNumber);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setAllProgress(updated);
  }, []);

  // ── Build Juz list data ──
  const juzList = useMemo(() => {
    if (!allChapters.length) return [];
    return juzData.map((juz) => {
      const surahs = juz.surahs
        .map((num) => allChapters.find((c) => c.number === num))
        .filter(Boolean);
      const progress = getJuzProgress(allProgress, juz.juz);
      return { juz, surahs, progress };
    });
  }, [allChapters, allProgress]);

  // ── Render Juz card ──
  const renderJuzCard = useCallback(({ item }) => (
    <JuzCard
      juz={item.juz}
      surahs={item.surahs}
      progress={item.progress}
      allProgress={allProgress}
      isExpanded={expandedJuz === item.juz.juz}
      onToggleExpand={() => handleToggleExpand(item.juz.juz)}
      onToggleMemorized={handleToggleMemorized}
      onMarkAllMemorized={() => handleMarkAllMemorized(item.juz.juz)}
      onResetJuz={() => handleResetJuz(item.juz.juz)}
      onOpenSurah={onOpenSurah}
      colors={colors}
      isDark={isDark}
      isRTL={isRTL}
      t={t}
    />
  ), [allProgress, expandedJuz, colors, isDark, isRTL, t, handleToggleExpand, handleToggleMemorized, handleMarkAllMemorized, handleResetJuz, onOpenSurah]);

  // ── Render Surah list item (Surah tab) ──
  const renderSurahItem = useCallback(({ item }) => {
    const sp = allProgress[item.number] || { memorized: false, progress: 0 };
    const pct = sp.memorized ? 100 : Math.round(sp.progress * 100);

    return (
      <TouchableOpacity
        style={[styles.surahListItem, { borderBottomColor: isDark ? colors.border : colors.divider }, isRTL && styles.surahListItemRTL]}
        onPress={() => onOpenSurah(item.number)}
        activeOpacity={0.7}
      >
        {/* Number badge */}
        <View style={[styles.surahNumberBadge, { backgroundColor: colors.primary + '12' }]}>
          <Text style={[styles.surahNumberText, { color: colors.primary }]}>
            {formatNumber(item.number, isRTL)}
          </Text>
        </View>

        {/* Info */}
        <View style={[styles.surahListInfo, isRTL && styles.surahListInfoRTL]}>
          <Text style={[styles.surahListName, { color: colors.text }, isRTL && styles.surahListNameRTL]}>
            {isRTL ? item.arabicName : item.name}
          </Text>
          <Text style={[styles.surahListSubtext, { color: colors.textSecondary }, isRTL && styles.surahListSubtextRTL]}>
            {isRTL ? item.translationName : item.arabicName}  ·  {formatNumber(item.ayahs, isRTL)} {t('ayah')}
          </Text>

          {/* Progress bar */}
          <View style={[styles.surahListProgressBar, { backgroundColor: isDark ? colors.border : colors.divider }]}>
            <View style={[
              styles.surahListProgressFill,
              {
                backgroundColor: sp.memorized ? colors.primary : colors.primary + '80',
                width: `${pct}%`,
              },
              isRTL && { position: 'absolute', right: 0 },
            ]} />
          </View>
        </View>

        {/* Circular progress */}
        <CircularProgress
          progress={sp.memorized ? 1 : sp.progress}
          size={40}
          strokeWidth={3}
          color={colors.primary}
          trackColor={isDark ? colors.border : 'rgba(0,0,0,0.06)'}
          textColor={colors.primary}
          fontSize={10}
        />

        {/* Memorized toggle */}
        <TouchableOpacity
          style={[
            styles.memorizedBadge,
            {
              backgroundColor: sp.memorized ? colors.primary : 'transparent',
              borderWidth: sp.memorized ? 0 : 1.5,
              borderColor: sp.memorized ? colors.primary : colors.border,
            },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            handleToggleMemorized(item.number);
          }}
          activeOpacity={0.7}
        >
          {sp.memorized && (
            <Ionicons name="checkmark" size={14} color="#FFF" />
          )}
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }, [allProgress, colors, isDark, isRTL, t, onOpenSurah, handleToggleMemorized]);

  // ── Tab pills ──
  const tabs = [
    { key: 'juz', label: isRTL ? 'جزء' : t('juz') },
    { key: 'surah', label: t('surah') },
  ];

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      {/* ── Header ── */}
      <View style={[styles.headerRow, isRTL && styles.headerRowRTL]}>
        <TouchableOpacity
          style={[styles.backButton, { backgroundColor: isDark ? colors.surfaceElevated : '#FFFFFF' }]}
          onPress={onBack}
          activeOpacity={0.7}
        >
          <Ionicons
            name={isRTL ? 'chevron-forward' : 'chevron-back'}
            size={22}
            color={colors.text}
          />
        </TouchableOpacity>

        <Text style={[
          styles.headerTitle,
          { color: colors.text },
          isRTL && { textAlign: 'right', fontFamily: 'Cairo_700Bold' },
        ]}>
          {t('memorizeQuran')}
        </Text>

        <TouchableOpacity
          style={[styles.headerAction, { backgroundColor: isDark ? colors.surfaceElevated : '#FFFFFF' }]}
          activeOpacity={0.7}
        >
          <Ionicons name="options-outline" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* ── Tab pills ── */}
      <View style={[styles.tabPillsWrapper, isRTL && styles.tabPillsWrapperRTL]}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tabPill,
                {
                  backgroundColor: isActive ? colors.primary : 'transparent',
                  borderColor: isActive ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.8}
            >
              <Text style={[
                styles.tabPillText,
                { color: isActive ? '#FFF' : colors.textSecondary },
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── Content ── */}
      <ModeSwitchPullGesture
        isAtTop={isAtTop}
        currentMode={currentMode}
        onModeSwitch={onModeSwitch}
        scrollRef={scrollRef}
      >
        {activeTab === 'juz' ? (
          <GHFlatList
            ref={scrollRef}
            onScroll={onScroll}
            scrollEventThrottle={16}
            bounces={false}
            overScrollMode="never"
            data={juzList}
            renderItem={renderJuzCard}
            keyExtractor={(item) => `juz-${item.juz.juz}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
            extraData={`${JSON.stringify(expandedJuz)}-${JSON.stringify(allProgress)}`}
          />
        ) : (
          <GHFlatList
            ref={scrollRef}
            onScroll={onScroll}
            scrollEventThrottle={16}
            bounces={false}
            overScrollMode="never"
            data={allChapters}
            renderItem={renderSurahItem}
            keyExtractor={(item) => `mem-surah-${item.number}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
            initialNumToRender={15}
            maxToRenderPerBatch={10}
            windowSize={5}
            extraData={allProgress}
          />
        )}
      </ModeSwitchPullGesture>
    </View>
  );
};

export default MemorizeQuranScreen;
