import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Dimensions,
  Animated,
  TouchableWithoutFeedback,
} from 'react-native';
import { PanGestureHandler, State, ScrollView as GHScrollView, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles, setupStyles } from './KhatmaCard.styles';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../utils/formatUtils';

const TOTAL_PAGES = 604; // Total Quran pages
const STORAGE_KEY = '@sajdeen_khatma';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

/* ══════════════════════════════════════
   Setup Modal
   ══════════════════════════════════════ */
const KhatmaSetupModal = ({ visible, onClose, onSave, colors, isRTL, t }) => {
  const [khatmaCount, setKhatmaCount] = useState(1);
  const [days, setDays] = useState(30);

  const [isAtTop, setIsAtTop] = useState(true);
  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const panRef = useRef(null);
  const scrollRef = useRef(null);
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const isDismissing = useRef(false);
  const scrollOffsetY = useRef(0);

  useEffect(() => {
    if (visible) {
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
    }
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
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  }, [onClose]);

  const dismissRef = useRef(dismissSheet);
  dismissRef.current = dismissSheet;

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
    outputRange: [16, 24],
    extrapolate: 'clamp',
  });
  const backdropDragOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const backdropOpacity = Animated.multiply(backdropAnim, backdropDragOpacity);
  const shadowOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT * 0.4],
    outputRange: [0.25, 0.05],
    extrapolate: 'clamp',
  });

  const totalPages = TOTAL_PAGES * khatmaCount;
  const pagesPerDay = Math.ceil(totalPages / days);

  const KHATMA_OPTIONS = [1, 2, 3, 5];
  const DAY_OPTIONS = [7, 15, 30, 60, 90];

  return (
    <Modal visible={visible} transparent={true} animationType="none" statusBarTranslucent={true} onRequestClose={dismissSheet}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Animated.View style={[setupStyles.overlay, { opacity: backdropOpacity }]}>
          <TouchableWithoutFeedback onPress={dismissSheet}>
            <View style={{ flex: 1 }} />
          </TouchableWithoutFeedback>
        </Animated.View>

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
              setupStyles.sheet,
              {
                backgroundColor: colors.surface,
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
            <GHScrollView
              ref={scrollRef}
              simultaneousHandlers={panRef}
              showsVerticalScrollIndicator={false}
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
              {/* Handle */}
              <View style={setupStyles.handle} />

          {/* Title */}
          <Text style={[setupStyles.title, { color: colors.text }]}>
            {t('khatmaSetupTitle')}
          </Text>

          {/* How many Khatmas */}
          <Text style={[setupStyles.label, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
            {t('howManyKhatmas')}
          </Text>
          <View style={[setupStyles.optionRow, isRTL && styles.rowRTL]}>
            {KHATMA_OPTIONS.map((n) => (
              <TouchableOpacity
                key={n}
                onPress={() => setKhatmaCount(n)}
                activeOpacity={0.7}
                style={[
                  setupStyles.optionBtn,
                  {
                    backgroundColor: khatmaCount === n ? colors.primary : (colors.primaryLight || 'rgba(27,158,142,0.1)'),
                    borderColor: khatmaCount === n ? colors.primary : 'transparent',
                  },
                ]}
              >
                <Text
                  style={[
                    setupStyles.optionText,
                    { color: khatmaCount === n ? '#FFF' : colors.text },
                  ]}
                >
                  {n}×
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Duration */}
          <Text style={[setupStyles.label, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
            {t('inHowManyDays')}
          </Text>
          <View style={[setupStyles.optionRow, isRTL && styles.rowRTL]}>
            {DAY_OPTIONS.map((d) => (
              <TouchableOpacity
                key={d}
                onPress={() => setDays(d)}
                activeOpacity={0.7}
                style={[
                  setupStyles.optionBtn,
                  {
                    backgroundColor: days === d ? colors.primary : (colors.primaryLight || 'rgba(27,158,142,0.1)'),
                    borderColor: days === d ? colors.primary : 'transparent',
                  },
                ]}
              >
                <Text
                  style={[
                    setupStyles.optionText,
                    { color: days === d ? '#FFF' : colors.text },
                  ]}
                >
                  {d}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Summary */}
          <View style={[setupStyles.summaryCard, { backgroundColor: colors.primaryLight || 'rgba(27,158,142,0.1)' }, isRTL && styles.rowRTL]}>
            <MaterialCommunityIcons name="book-open-page-variant" size={28} color={colors.primary} />
            <View style={{ flex: 1, marginLeft: isRTL ? 0 : 14, marginRight: isRTL ? 14 : 0 }}>
              <Text style={[setupStyles.summaryBig, { color: colors.primary }, isRTL && styles.textRTL]}>
                {pagesPerDay} {t('pagesPerDayLabel')}
              </Text>
              <Text style={[setupStyles.summarySub, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
                {totalPages} {t('totalPagesLabel')}{" • "}{days} {t('daysLabel')}
              </Text>
            </View>
          </View>

          {/* Buttons */}
          <View style={setupStyles.btnRow}>
            <TouchableOpacity
              style={[setupStyles.cancelBtn, { borderColor: colors.textSecondary + '40' }]}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={[setupStyles.cancelText, { color: colors.textSecondary }]}>
                {t('cancel')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[setupStyles.startBtn, { backgroundColor: colors.primary }]}
              onPress={() => onSave({ khatmaCount, days, pagesPerDay, totalPages })}
              activeOpacity={0.7}
            >
              <Text style={setupStyles.startText}>
                {t('startNow')}
              </Text>
            </TouchableOpacity>
            </View>
            </GHScrollView>
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};


/* ══════════════════════════════════════
   Main Khatma Card
   ══════════════════════════════════════ */
const KhatmaCard = () => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const [khatma, setKhatma] = useState(null); // { khatmaCount, days, pagesPerDay, totalPages, pagesRead, startDate }
  const [khatmaLoaded, setKhatmaLoaded] = useState(false);
  const [setupVisible, setSetupVisible] = useState(false);

  useEffect(() => {
    loadKhatma();
  }, []);

  useEffect(() => {
    if (!khatmaLoaded) return;
    const syncWidget = async () => {
      try {
        const { updateKhatmaWidget } = require('../../services/PrayerWidgetBridge');
        if (!khatma) {
          await updateKhatmaWidget({ number: 1, juzCompleted: 0, percentage: 0 });
          return;
        }
        const percentage = khatma.totalPages > 0 ? khatma.pagesRead / khatma.totalPages : 0;
        const juzCompleted = Math.min(30, Math.floor((khatma.pagesRead / TOTAL_PAGES) * 30));
        await updateKhatmaWidget({
          number: khatma.khatmaCount || 1,
          juzCompleted,
          percentage: Math.max(0, Math.min(1, percentage)),
        });
      } catch (_) {}
    };
    syncWidget();
  }, [khatma, khatmaLoaded]);

  const loadKhatma = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) setKhatma(JSON.parse(raw));
    } catch (e) {}
    setKhatmaLoaded(true);
  };

  const saveKhatma = async (data) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setKhatma(data);
    } catch (e) {}
  };

  const handleSetupSave = ({ khatmaCount, days, pagesPerDay, totalPages }) => {
    const data = {
      khatmaCount,
      days,
      pagesPerDay,
      totalPages,
      pagesRead: 0,
      startDate: new Date().toISOString(),
    };
    saveKhatma(data);
    setSetupVisible(false);
  };

  const handleLogPages = () => {
    if (!khatma) return;
    const remaining = khatma.totalPages - khatma.pagesRead;
    const todayTarget = Math.min(khatma.pagesPerDay, remaining);

    Alert.alert(
      t('logReading'),
      t('pagesTodayQ', { count: formatNumber(todayTarget, isRTL) }),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('yes'),
          onPress: () => {
            const updated = {
              ...khatma,
              pagesRead: Math.min(khatma.pagesRead + todayTarget, khatma.totalPages),
            };
            saveKhatma(updated);
          },
        },
      ]
    );
  };

  const handleReset = () => {
    Alert.alert(
      t('resetKhatma'),
      t('confirmResetKhatma'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('resetKhatma'), // Reuse reset title as button text
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem(STORAGE_KEY);
            setKhatma(null);
          },
        },
      ]
    );
  };

  // ── No active khatma → show start card ──
  if (!khatma) {
    return (
      <>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setSetupVisible(true)}
        >
          <LinearGradient
            colors={['#1A3A4A', '#0F5046', '#1B9E8E']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.emptyCard}
          >
            <MaterialCommunityIcons name="book-open-page-variant" size={36} color="rgba(255,255,255,0.85)" />
            <Text style={styles.emptyTitle}>
              {t('khatmaGoalTitle')}
            </Text>
            <Text style={styles.emptySub}>
              {t('khatmaGoalSub')}
            </Text>
            <View style={[styles.emptyBtn, isRTL && styles.rowRTL]}>
              <Text style={styles.emptyBtnText}>{t('getStarted')}</Text>
              <Ionicons name={isRTL ? 'arrow-back' : 'arrow-forward'} size={16} color="#FFFFFF" />
            </View>
          </LinearGradient>
        </TouchableOpacity>
        <KhatmaSetupModal
          visible={setupVisible}
          onClose={() => setSetupVisible(false)}
          onSave={handleSetupSave}
          colors={colors}
          isRTL={isRTL}
          t={t}
        />
      </>
    );
  }

  // ── Active khatma → show progress ──
  const progress = khatma.pagesRead / khatma.totalPages;
  const pagesLeft = khatma.totalPages - khatma.pagesRead;
  const daysElapsed = Math.max(1, Math.floor((Date.now() - new Date(khatma.startDate).getTime()) / 86400000));
  const daysLeft = Math.max(0, khatma.days - daysElapsed);
  const isComplete = khatma.pagesRead >= khatma.totalPages;

  return (
    <>
      <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
        {/* Header */}
        <View style={[styles.headerRow, isRTL && styles.rowRTL]}>
          <View style={[styles.headerLeft, isRTL && styles.rowRTL]}>
            <MaterialCommunityIcons name="book-open-page-variant" size={20} color={colors.primary} />
            <Text style={[styles.title, { color: colors.text }]}>
              {t('khatmaTitle')}
            </Text>
          </View>
          <TouchableOpacity onPress={handleReset} activeOpacity={0.7}>
            <Ionicons name="refresh-outline" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Khatma info */}
        <Text style={[styles.subtitle, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
          {khatma.khatmaCount}{"× "} {t('khatmaUnit')} {" • "}{khatma.pagesPerDay} {t('pagesPerDayLabel')}
        </Text>

        {/* Circular-ish progress */}
        <View style={[styles.progressSection, isRTL && styles.rowRTL]}>
          <View style={[styles.progressRing, { borderColor: colors.primary + '25' }, isRTL && styles.progressRingRTL]}>
            <Text style={[styles.progressPercent, { color: colors.primary }]}>
              {isComplete ? '✓' : `${Math.round(progress * 100)}%`}
            </Text>
            <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>
              {isComplete
                ? t('khatmaComplete')
                : `${formatNumber(khatma.pagesRead, isRTL)}/${formatNumber(khatma.totalPages, isRTL)}`
              }
            </Text>
          </View>

          {/* Stats */}
          <View style={styles.statsCol}>
            <View style={[styles.statItem, isRTL && styles.rowRTL]}>
              <Text style={[styles.statValue, { color: colors.text }]}>{formatNumber(pagesLeft, isRTL)}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                {t('pagesLeft')}
              </Text>
            </View>
            <View style={[styles.statItem, isRTL && styles.rowRTL]}>
              <Text style={[styles.statValue, { color: colors.text }]}>{formatNumber(daysLeft, isRTL)}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                {t('daysLeft')}
              </Text>
            </View>
            <View style={[styles.statItem, isRTL && styles.rowRTL]}>
              <Text style={[styles.statValue, { color: colors.text }]}>{formatNumber(daysElapsed, isRTL)}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                {t('daysIn')}
              </Text>
            </View>
          </View>
        </View>

        {/* Progress bar */}
        <View style={[styles.progressBar, { backgroundColor: colors.progressEmpty || '#E8E8E8' }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.min(progress * 100, 100)}%`,
                backgroundColor: isComplete ? '#50C878' : colors.primary,
              },
              isRTL && { alignSelf: 'flex-end' }
            ]}
          />
        </View>

        {/* Log button */}
        {!isComplete && (
          <TouchableOpacity
            style={[styles.logBtn, { backgroundColor: colors.primary }]}
            onPress={handleLogPages}
            activeOpacity={0.7}
          >
            <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
            <Text style={styles.logBtnText}>
              {t('logReading') + ` (${formatNumber(Math.min(khatma.pagesPerDay, pagesLeft), isRTL)})`}
            </Text>
          </TouchableOpacity>
        )}

        {isComplete && (
          <View style={styles.completeBanner}>
            <Text style={styles.completeBannerText}>
              {t('khatmaBanner')}
            </Text>
          </View>
        )}
      </View>

      <KhatmaSetupModal
        visible={setupVisible}
        onClose={() => setSetupVisible(false)}
        onSave={handleSetupSave}
        colors={colors}
        isRTL={isRTL}
        t={t}
      />
    </>
  );
};


export default KhatmaCard;
