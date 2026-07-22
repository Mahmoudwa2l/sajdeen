import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  StatusBar, Animated, ScrollView, Dimensions, TouchableWithoutFeedback,
} from 'react-native';
import { PanGestureHandler, State, ScrollView as GHScrollView, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles } from './TasbeehModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../utils/formatUtils';
import PhysicalSubha from './PhysicalSubha';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

const DHIKR_LIST = [
  {
    id: 'subhan',
    arabic: 'سُبْحَانَ اللهِ',
    transliteration: 'Subhan Allah',
    target: 33,
    color: '#10B981',
    gradient: ['#10B981', '#059669'],
  },
  {
    id: 'hamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Alhamdulillah',
    target: 33,
    color: '#3B82F6',
    gradient: ['#3B82F6', '#6366F1'],
  },
  {
    id: 'allahu',
    arabic: 'اللهُ أَكْبَرُ',
    transliteration: 'Allahu Akbar',
    target: 33,
    color: '#F59E0B',
    gradient: ['#F59E0B', '#F97316'],
  },
  {
    id: 'la_ilaha',
    arabic: 'لاَ إِلَهَ إِلاَّ اللهُ',
    transliteration: 'La ilaha illallah',
    target: 100,
    color: '#8B5CF6',
    gradient: ['#8B5CF6', '#6366F1'],
  },
  {
    id: 'astaghfir',
    arabic: 'أَسْتَغْفِرُ اللهَ',
    transliteration: 'Astaghfirullah',
    target: 100,
    color: '#EF4444',
    gradient: ['#EF4444', '#F97316'],
  },
  {
    id: 'salawat',
    arabic: 'صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ',
    transliteration: 'Sallallahu alayhi wa sallam',
    target: 100,
    color: '#14B8A6',
    gradient: ['#14B8A6', '#3B82F6'],
  },
];

const TasbeehModal = ({ visible, onClose }) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  const [selected, setSelected] = useState(0);
  const [count, setCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  const completedAnim = useRef(new Animated.Value(0)).current;

  /* ── Sheet animation state ── */
  const [isAtTop, setIsAtTop] = useState(true);
  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const panRef = useRef(null);
  const scrollRef = useRef(null);
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const isDismissing = useRef(false);
  const scrollOffsetY = useRef(0);

  const dhikr = DHIKR_LIST[selected];
  const cycles = Math.floor(totalCount / dhikr.target);

  /* ── Open animation ── */
  React.useEffect(() => {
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
        duration: 350,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible]);

  /* ── Close ── */
  const handleClose = () => {
    onClose();
  };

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
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start(() => handleClose());
  }, []);

  const dismissRef = useRef(dismissSheet);
  dismissRef.current = dismissSheet;

  /* ── Gesture handlers ── */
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

  /* ── Interpolations ── */
  const sheetOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT * 0.6],
    outputRange: [1, 0.92],
    extrapolate: 'clamp',
  });
  const sheetScale = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT],
    outputRange: [1, 0.95],
    extrapolate: 'clamp',
  });
  const borderRadius = panY.interpolate({
    inputRange: [0, 60],
    outputRange: [28, 36],
    extrapolate: 'clamp',
  });
  const backdropDragOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const finalBackdropOpacity = Animated.multiply(backdropAnim, backdropDragOpacity);
  const shadowOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT * 0.4],
    outputRange: [0.25, 0.05],
    extrapolate: 'clamp',
  });

  /* ── Tasbeeh logic ── */
  const handleCount = () => {
    const newCount = count + 1;
    const newTotal = totalCount + 1;

    /* Light tactile haptic click */
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    if (newCount >= dhikr.target) {
      // Success haptic feedback on target completion
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setCount(0);
    } else {
      setCount(newCount);
    }
    setTotalCount(newTotal);
  };

  const handleReset = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setCount(0);
    setTotalCount(0);
  };

  const handleSelect = (idx) => {
    Haptics.selectionAsync().catch(() => {});
    setSelected(idx);
    setCount(0);
    setTotalCount(0);
  };

  const completedOpacity = completedAnim;

  return (
    <Modal visible={visible} transparent={true} animationType="none" statusBarTranslucent={true} onRequestClose={dismissSheet}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar barStyle="light-content" />

        {/* ── Backdrop ── */}
        <Animated.View style={[styles.backdrop, { opacity: finalBackdropOpacity }]}>
          <TouchableWithoutFeedback onPress={dismissSheet}>
            <View style={styles.backdropTouch} />
          </TouchableWithoutFeedback>
        </Animated.View>

        {/* ── Sheet ── */}
        <PanGestureHandler
          ref={panRef}
          enabled={isAtTop}
          simultaneousHandlers={scrollRef}
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={onHandlerStateChange}
          activeOffsetY={[-10, 10]}
        >
          <Animated.View
            style={[
              styles.sheet,
              {
                top: Math.max(insets.top + 10, 48),
                opacity: sheetOpacity,
                transform: [{ translateY: panY }, { scale: sheetScale }],
                borderTopLeftRadius: borderRadius,
                borderTopRightRadius: borderRadius,
                shadowOpacity: shadowOpacity,
                shadowRadius: 20,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -4 },
              },
            ]}
          >
            <LinearGradient
              colors={[dhikr.gradient[0], dhikr.gradient[1], '#0F172A']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0.5, y: 0.7 }}
              style={{ flex: 1 }}
            >
              <GHScrollView
                ref={scrollRef}
                simultaneousHandlers={panRef}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + 40, flexGrow: 1, alignItems: 'center' }}
                bounces={false}
                overScrollMode="never"
                onScroll={(e) => {
                  const y = e.nativeEvent.contentOffset.y;
                  scrollOffsetY.current = y;
                  if (y <= 3 && !isAtTop) setIsAtTop(true);
                  else if (y > 3 && isAtTop) setIsAtTop(false);
                }}
                scrollEventThrottle={16}
              >
                {/* Drag Handle */}
                <View style={styles.dragHandle}>
                  <View style={styles.dragHandleBar} />
                </View>

                {/* Header */}
                <View style={[styles.header, isRTL && styles.rowRTL]}>
                  <TouchableOpacity style={styles.closeBtn} onPress={dismissSheet} activeOpacity={0.7}>
                    <Ionicons name="chevron-down" size={24} color="#FFF" />
                  </TouchableOpacity>
                  <Text style={styles.headerTitle}>
                    {t('digitalTasbeeh')}
                  </Text>
                  <View style={{ width: 40 }} />
                </View>

                {/* Dhikr selector */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.selectorScroll}
                  style={styles.selectorWrap}
                >
                  {DHIKR_LIST.map((d, i) => (
                    <TouchableOpacity
                      key={d.id}
                      onPress={() => handleSelect(i)}
                      activeOpacity={0.8}
                      style={[
                        styles.selectorPill,
                        {
                          backgroundColor: i === selected
                            ? 'rgba(255,255,255,0.92)'
                            : 'rgba(255,255,255,0.18)',
                          borderColor: i === selected
                            ? 'rgba(255,255,255,0.9)'
                            : 'rgba(255,255,255,0.25)',
                        },
                      ]}
                    >
                      <Text style={[
                        styles.selectorText,
                        { color: i === selected ? dhikr.color : '#FFFFFF' },
                        isRTL && { fontFamily: 'Amiri_700Bold', fontSize: 16, lineHeight: 28, paddingTop: 2, paddingBottom: 2 },
                      ]}>
                        {isRTL ? d.arabic : d.transliteration}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {/* Arabic dhikr display */}
                <Text style={styles.arabicDisplay}>{dhikr.arabic}</Text>
                <Text style={styles.translitDisplay}>{dhikr.transliteration}</Text>

                {/* Hero Count Readout (above Subha) */}
                <TouchableOpacity testID="tasbeeh-press-area" onPress={handleCount} activeOpacity={0.9} style={styles.countHeroBox}>
                  <Text style={styles.countHeroNumber}>
                    {formatNumber(count, isRTL)} <Text style={styles.countHeroTarget}>/ {formatNumber(dhikr.target, isRTL)}</Text>
                  </Text>
                  <Text style={styles.countHeroHint}>{t('tapToCount')}</Text>
                </TouchableOpacity>

                {/* ── REALISTIC UNCOVERED PHYSICAL SUBHA COMPONENT ── */}
                <PhysicalSubha
                  count={count}
                  totalCount={totalCount}
                  onCount={handleCount}
                  color={dhikr.color}
                  isRTL={isRTL}
                />

                {/* Stats row */}
                <View style={styles.statsRow}>
                  <View style={styles.statBox}>
                    <Text style={styles.statVal}>{formatNumber(cycles, isRTL)}</Text>
                    <Text style={styles.statLbl}>{t('cycles')}</Text>
                  </View>
                  <View style={[styles.statDivider, { backgroundColor: 'rgba(255,255,255,0.3)' }]} />
                  <View style={styles.statBox}>
                    <Text style={styles.statVal}>{formatNumber(totalCount, isRTL)}</Text>
                    <Text style={styles.statLbl}>{t('total')}</Text>
                  </View>
                  <View style={[styles.statDivider, { backgroundColor: 'rgba(255,255,255,0.3)' }]} />
                  <View style={styles.statBox}>
                    <Text style={styles.statVal}>{formatNumber(dhikr.target, isRTL)}</Text>
                    <Text style={styles.statLbl}>{t('targetLabel')}</Text>
                  </View>
                </View>

                {/* Controls */}
                <View style={styles.controls}>
                  <TouchableOpacity
                    style={[styles.controlBtn, { backgroundColor: 'rgba(255,255,255,0.15)' }]}
                    onPress={handleReset}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="refresh" size={20} color="#FFF" />
                    <Text style={styles.controlBtnText}>{t('reset')}</Text>
                  </TouchableOpacity>
                </View>

              </GHScrollView>
            </LinearGradient>
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default TasbeehModal;
