import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
  PanResponder,
} from 'react-native';
import { PanGestureHandler, State, GestureHandlerRootView } from 'react-native-gesture-handler';
import Svg, { Path } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../utils/formatUtils';
import PhysicalSubha, { BEAD_THEMES } from './PhysicalSubha';
import MisbahaThemeModal from './MisbahaThemeModal';
import TasbeehEditModal from './TasbeehEditModal';
import { styles } from './TasbeehModal.styles';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

export const INITIAL_DHIKR_LIST = [
  {
    id: 'tahlil_complete',
    arabic: 'لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِير',
    translation: 'None has the right to be worshipped except Allah, alone, without partner. To Him belongs all sovereignty and praise and He is over all things omnipotent',
    transliteration: 'La ilaha illal-lahu wahdahu la shareeka lah, lahul-mulku walahul-hamd, wahuwa AAala kulli shayin qadeer',
    target: 33,
  },
  {
    id: 'subhan',
    arabic: 'سُبْحَانَ اللَّهِ',
    translation: 'Glory be to Allah and He is free from all imperfections and deficiencies',
    transliteration: 'Subhana Allah',
    target: 33,
  },
  {
    id: 'hamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    translation: 'All praise and gratitude are due to Allah alone for His blessings',
    transliteration: 'Alhamdulillah',
    target: 33,
  },
  {
    id: 'allahu',
    arabic: 'اللهُ أَكْبَرُ',
    translation: 'Allah is the Greatest, supreme above all of creation and existence',
    transliteration: 'Allahu Akbar',
    target: 33,
  },
  {
    id: 'astaghfir',
    arabic: 'أَسْتَغْفِرُ اللهَ وَأَتُوبُ إِلَيْهِ',
    translation: 'I seek forgiveness from Allah and turn to Him in sincere repentance',
    transliteration: 'Astaghfiru Allaha wa atoobu ilayh',
    target: 100,
  },
  {
    id: 'salawat',
    arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    translation: 'O Allah, bestow peace, mercy, and blessings upon our Prophet Muhammad',
    transliteration: 'Allahumma salli wa sallim ala nabiyyina Muhammad',
    target: 100,
  },
  {
    id: 'hawqala',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ',
    translation: 'There is no power nor might except with Allah, the Most High, the Supreme',
    transliteration: 'La hawla wa la quwwata illa billahil aliyyil azeem',
    target: 33,
  },
  {
    id: 'subhan_wa_bihamdih',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    translation: 'Glory be to Allah and His is the praise, Glory be to Allah the Supreme',
    transliteration: 'Subhanallahi wa bihamdihi, Subhanallahil azeem',
    target: 100,
  },
];

// Delicate SVG Corner Ornament for the Dhikr Card
const CornerFlourish = ({ style, color }) => (
  <Svg width={28} height={28} viewBox="0 0 28 28" style={style}>
    <Path
      d="M 3 25 C 3 14, 14 3, 25 3 M 7 23 C 7 15, 15 7, 23 7 M 4 4 C 10 10, 10 10, 14 14"
      stroke={color}
      strokeWidth={1.2}
      fill="none"
      opacity={0.35}
    />
  </Svg>
);

const TasbeehModal = ({ visible, onClose }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  const [dhikrList, setDhikrList] = useState(INITIAL_DHIKR_LIST);
  const [selected, setSelected] = useState(0);
  const [themeIndex, setThemeIndex] = useState(0);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Counter state
  const [count, setCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [round, setRound] = useState(1);
  const [customTarget, setCustomTarget] = useState(null);

  const dhikr = dhikrList[selected] || dhikrList[0];
  const currentTarget = customTarget || dhikr.target || 33;
  const activeTheme = BEAD_THEMES[themeIndex] || BEAD_THEMES[0];

  /* ── Sheet gesture / animation ── */
  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const isDismissing = useRef(false);

  useEffect(() => {
    if (!visible) return;
    isDismissing.current = false;
    panY.setValue(SCREEN_HEIGHT);
    Animated.parallel([
      Animated.spring(panY, {
        toValue: 0,
        damping: 28,
        stiffness: 300,
        mass: 1,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 1,
        duration: 320,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible]);

  const dismissSheet = useCallback(() => {
    if (isDismissing.current) return;
    isDismissing.current = true;
    Animated.parallel([
      Animated.spring(panY, {
        toValue: SCREEN_HEIGHT,
        damping: 30,
        stiffness: 250,
        mass: 1,
        overshootClamping: true,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 260,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  }, [onClose]);

  const onGestureEvent = (e) => {
    const { translationY } = e.nativeEvent;
    if (translationY > 0) {
      panY.setValue(translationY);
    }
  };

  const onHandlerStateChange = (e) => {
    if (e.nativeEvent.oldState === State.ACTIVE) {
      const { translationY, velocityY } = e.nativeEvent;
      if (translationY > DISMISS_THRESHOLD || velocityY > 500) {
        dismissSheet();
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

  /* ── Dhikr Switching (< > and swipe) ── */
  const handlePrevDhikr = () => {
    Haptics.selectionAsync().catch(() => {});
    const nextIdx = selected > 0 ? selected - 1 : dhikrList.length - 1;
    setSelected(nextIdx);
    setCount(0);
    setTotalCount(0);
    setRound(1);
    setCustomTarget(null);
  };

  const handleNextDhikr = () => {
    Haptics.selectionAsync().catch(() => {});
    const nextIdx = selected < dhikrList.length - 1 ? selected + 1 : 0;
    setSelected(nextIdx);
    setCount(0);
    setTotalCount(0);
    setRound(1);
    setCustomTarget(null);
  };

  // Card horizontal swipe responder
  const cardPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 20 && Math.abs(g.dy) < 20,
      onPanResponderRelease: (_, g) => {
        if (g.dx > 40) {
          // Swipe right
          if (isRTL) handleNextDhikr();
          else handlePrevDhikr();
        } else if (g.dx < -40) {
          // Swipe left
          if (isRTL) handlePrevDhikr();
          else handleNextDhikr();
        }
      },
    })
  ).current;

  /* ── Counting logic ── */
  const handleCount = () => {
    const nextCount = count + 1;
    const nextTotal = totalCount + 1;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    if (nextCount >= currentTarget) {
      // Completed round
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setCount(0);
      setRound((r) => r + 1);
    } else {
      setCount(nextCount);
    }
    setTotalCount(nextTotal);
  };

  const handleResetCurrent = () => {
    setCount(0);
  };

  const handleResetAll = () => {
    setCount(0);
    setTotalCount(0);
    setRound(1);
  };

  const handleSelectTarget = (newTarget) => {
    setCustomTarget(newTarget);
    if (count >= newTarget) {
      setCount(0);
    }
  };

  const handleAddCustomDhikr = (newDhikr) => {
    setDhikrList((prev) => [newDhikr, ...prev]);
    setSelected(0);
    setCount(0);
    setTotalCount(0);
    setRound(1);
    setCustomTarget(newDhikr.target);
  };

  // Warm theme colors for the Dhikr Card
  const cardBackground = isDark ? '#14221F' : '#FAF4EB';
  const cardBorder = isDark ? 'rgba(255, 255, 255, 0.09)' : '#EFE4D6';
  const arabicColor = isDark ? '#F4F7F5' : '#2A2017';
  const translationColor = isDark ? '#D3DDD8' : '#3F3429';
  const transliterationColor = isDark ? '#A9BDB5' : '#5E4E40';
  const dividerColor = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(170, 140, 115, 0.35)';
  const navChevronColor = isDark ? 'rgba(255, 255, 255, 0.35)' : 'rgba(120, 100, 85, 0.45)';
  const ornamentColor = isDark ? '#3D5A52' : '#C8B6A4';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={dismissSheet}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

        {/* ── Backdrop ── */}
        <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]}>
          <TouchableWithoutFeedback onPress={dismissSheet}>
            <View style={styles.backdropTouch} />
          </TouchableWithoutFeedback>
        </Animated.View>

        {/* ── Sheet Container ── */}
        <PanGestureHandler
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={onHandlerStateChange}
          activeOffsetY={[-10, 10]}
        >
          <Animated.View
            style={[
              styles.sheet,
              {
                top: Math.max(insets.top + 6, 40),
                backgroundColor: isDark ? colors.background : '#FBF9F5',
                transform: [{ translateY: panY }],
              },
            ]}
          >
            {/* Drag Handle */}
            <View style={styles.dragHandle}>
              <View
                style={[
                  styles.dragHandleBar,
                  { backgroundColor: isDark ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.18)' },
                ]}
              />
            </View>

            {/* Top Bar with Dismiss Button */}
            <View style={[styles.topBar, isRTL && styles.rowRTL]}>
              <TouchableOpacity
                onPress={dismissSheet}
                activeOpacity={0.7}
                style={[
                  styles.closeBtn,
                  { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' },
                ]}
              >
                <Ionicons name="close" size={20} color={colors.text} />
              </TouchableOpacity>
              <Text style={[styles.topBarTitle, { color: colors.textSecondary }]}>
                {t('digitalTasbeeh')} ({selected + 1}/{dhikrList.length})
              </Text>
              <TouchableOpacity
                onPress={handleResetCurrent}
                activeOpacity={0.7}
                style={[
                  styles.resetBtn,
                  { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' },
                ]}
              >
                <Ionicons name="refresh-outline" size={15} color={colors.textSecondary} />
                <Text style={[styles.resetBtnText, { color: colors.textSecondary }]}>
                  {isRTL ? 'إعادة' : 'Reset'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* ── 3-TIER DHIKR CARD ── */}
            <View style={styles.cardWrapper} {...cardPanResponder.panHandlers}>
              <View
                style={[
                  styles.dhikrCard,
                  {
                    backgroundColor: cardBackground,
                    borderColor: cardBorder,
                  },
                ]}
              >
                {/* 4 Corner Arabesque Flourishes */}
                <CornerFlourish style={styles.cornerOrnamentTL} color={ornamentColor} />
                <CornerFlourish style={styles.cornerOrnamentTR} color={ornamentColor} />
                <CornerFlourish style={styles.cornerOrnamentBL} color={ornamentColor} />
                <CornerFlourish style={styles.cornerOrnamentBR} color={ornamentColor} />

                {/* Left Navigation Chevron */}
                <TouchableOpacity
                  onPress={handlePrevDhikr}
                  style={styles.cardNavBtnLeft}
                  hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                  activeOpacity={0.6}
                >
                  <Ionicons name="chevron-back" size={20} color={navChevronColor} />
                </TouchableOpacity>

                {/* Right Navigation Chevron */}
                <TouchableOpacity
                  onPress={handleNextDhikr}
                  style={styles.cardNavBtnRight}
                  hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
                  activeOpacity={0.6}
                >
                  <Ionicons name="chevron-forward" size={20} color={navChevronColor} />
                </TouchableOpacity>

                {/* Card Content Tiers */}
                <View style={styles.cardInner}>
                  {/* Tier 1: Arabic */}
                  <Text style={[styles.arabicTextCard, { color: arabicColor }]}>
                    {dhikr.arabic}
                  </Text>

                  {/* Dashed Divider */}
                  <View style={[styles.dashedDivider, { borderColor: dividerColor }]} />

                  {/* Tier 2: Translation */}
                  <Text style={[styles.translationCard, { color: translationColor }]}>
                    {dhikr.translation}
                  </Text>

                  {/* Dashed Divider */}
                  <View style={[styles.dashedDivider, { borderColor: dividerColor }]} />

                  {/* Tier 3: Transliteration */}
                  <Text style={[styles.transliterationCard, { color: transliterationColor }]}>
                    {dhikr.transliteration}
                  </Text>
                </View>
              </View>
            </View>

            {/* ── COUNTER DISPLAY (0 / 33, Round:1) ── */}
            <View style={[styles.counterContainer, isRTL && styles.counterContainerRTL]}>
              <View style={styles.counterRow}>
                <Text style={[styles.mainCountNumber, { color: colors.text }]}>
                  {formatNumber(count, isRTL)}
                </Text>
                <Text style={[styles.targetCountSlash, { color: colors.text }]}>
                  {' '}/ {formatNumber(currentTarget, isRTL)}
                </Text>
              </View>
              <Text style={[styles.roundLabel, { color: colors.textSecondary }]}>
                {isRTL ? `الجولة:${formatNumber(round, isRTL)}` : `Round:${round}`}
              </Text>
            </View>

            {/* ── REALISTIC CURVED PHYSICAL SUBHA BEAD STRAND ── */}
            <View style={styles.beadArea}>
              <PhysicalSubha
                count={count}
                totalCount={totalCount}
                onCount={handleCount}
                theme={activeTheme}
                isRTL={isRTL}
              />
            </View>

            {/* ── FLOATING BOTTOM BUTTONS (PALETTE & PENCIL) ── */}
            <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom + 16, 28) }]}>
              {/* Palette Button (Theme Selector) */}
              <TouchableOpacity
                testID="tasbeeh-palette-button"
                activeOpacity={0.85}
                onPress={() => setShowThemeModal(true)}
                style={[
                  styles.floatingActionBtn,
                  {
                    backgroundColor: isDark ? '#1C2E2A' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.07)',
                  },
                ]}
              >
                <Ionicons
                  name="color-palette-outline"
                  size={24}
                  color={isDark ? '#F1F5F9' : '#1E293B'}
                />
              </TouchableOpacity>

              {/* Pencil / Settings Button */}
              <TouchableOpacity
                testID="tasbeeh-edit-button"
                activeOpacity={0.85}
                onPress={() => setShowEditModal(true)}
                style={[
                  styles.floatingActionBtn,
                  {
                    backgroundColor: isDark ? '#1C2E2A' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.07)',
                  },
                ]}
              >
                <Ionicons
                  name="pencil-outline"
                  size={22}
                  color={isDark ? '#F1F5F9' : '#1E293B'}
                />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>

      {/* Misbaha Theme Modal */}
      <MisbahaThemeModal
        visible={showThemeModal}
        onClose={() => setShowThemeModal(false)}
        selectedIndex={themeIndex}
        onSelectTheme={(idx) => setThemeIndex(idx)}
        colors={colors}
        isDark={isDark}
        isRTL={isRTL}
      />

      {/* Tasbeeh Edit / Settings Modal */}
      <TasbeehEditModal
        visible={showEditModal}
        onClose={() => setShowEditModal(false)}
        currentTarget={currentTarget}
        onSelectTarget={handleSelectTarget}
        onResetCount={handleResetCurrent}
        onResetAll={handleResetAll}
        dhikrList={dhikrList}
        selectedDhikrIndex={selected}
        onSelectDhikr={(idx) => {
          setSelected(idx);
          setCount(0);
          setTotalCount(0);
          setRound(1);
          setCustomTarget(null);
        }}
        onAddCustomDhikr={handleAddCustomDhikr}
        colors={colors}
        isDark={isDark}
        isRTL={isRTL}
      />
    </Modal>
  );
};

export default TasbeehModal;
