import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  ActivityIndicator, StatusBar, Image, Animated, TouchableWithoutFeedback, Dimensions
} from 'react-native';
import { PanGestureHandler, State, ScrollView as GHScrollView, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles } from './QuranSettingsModal.styles';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { fetchReciters } from '../../services/quranApi';
import {
  getSettings, saveSettings, getSelectedReciter, saveSelectedReciter,
} from '../../services/quranStorage';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

const SPEEDS = [0.75, 1.0, 1.25, 1.5, 2.0];
const FONT_SIZES = ['small', 'medium', 'large'];

const QuranSettingsModal = ({ visible, onClose, onSettingsChange }) => {
  const { colors, isDark } = useTheme();
  const { i18n, t } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  const [reciters, setReciters] = useState([]);
  const [loadingReciters, setLoadingReciters] = useState(false);
  const [selectedReciter, setSelectedReciter] = useState(null);
  const [settings, setSettings] = useState(null);
  const [activeTab, setActiveTab] = useState('display'); // 'display' | 'audio' | 'reciter'

  /* ── Sheet animation state ── */
  const [isAtTop, setIsAtTop] = useState(true);
  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const panRef = useRef(null);
  const scrollRef = useRef(null);
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const isDismissing = useRef(false);
  const scrollOffsetY = useRef(0);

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
        duration: 350,
        useNativeDriver: true,
      }),
    ]).start();

    // Load saved settings + reciter
    Promise.all([getSettings(), getSelectedReciter()]).then(([s, r]) => {
      setSettings(s);
      setSelectedReciter(r);
    });
    // Fetch reciters
    setLoadingReciters(true);
    fetchReciters()
      .then(setReciters)
      .catch(() => {})
      .finally(() => setLoadingReciters(false));
  }, [visible]);

  /* ── Close ── */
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
    ]).start(() => {
      onClose();
    });
  }, [onClose]);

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
    outputRange: [16, 24],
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
    outputRange: [0.12, 0.02],
    extrapolate: 'clamp',
  });

  const updateSetting = async (key, value) => {
    const updated = await saveSettings({ [key]: value });
    setSettings(updated);
    onSettingsChange?.(updated);
  };

  const selectReciter = async (reciter) => {
    const r = {
      id: reciter.identifier ?? reciter.id ?? 'ar.alafasy',
      name: reciter.englishName ?? reciter.name ?? 'Unknown',
    };
    await saveSelectedReciter(r);
    setSelectedReciter(r);
    onSettingsChange?.({ reciter: r });
  };

  if (!settings) return null;

  const TABS = [
    { key: 'display', icon: 'text-outline', label: t('display') },
    { key: 'audio',   icon: 'volume-medium-outline', label: t('audio') },
    { key: 'reciter', icon: 'mic-outline', label: t('reciter') },
  ];

  return (
    <Modal visible={visible} transparent={true} animationType="none" statusBarTranslucent={true} onRequestClose={dismissSheet}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        
        {/* ── Backdrop ── */}
        <Animated.View style={[styles.backdrop, { opacity: finalBackdropOpacity }]}>
          <TouchableWithoutFeedback onPress={dismissSheet}>
            <View style={styles.backdropTouch}>
              <StatusBar barStyle="light-content" />
            </View>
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
                backgroundColor: colors.background,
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
            {/* Drag Handle */}
            <View style={[styles.dragHandle, { backgroundColor: colors.background }]}>
              <View style={styles.dragHandleBar} />
            </View>

            {/* Header */}
            <View style={[styles.header, { borderBottomColor: colors.border }, isRTL && styles.rowRTL]}>
              <Text style={[styles.headerTitle, { color: colors.text }]}>
                {t('quranSettings')}
              </Text>
              <TouchableOpacity onPress={dismissSheet} style={[styles.closeBtn, { backgroundColor: colors.surface }]} activeOpacity={0.7}>
                <Ionicons name="close" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>

            {/* Tabs */}
            <View style={[styles.tabRow, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
              {TABS.map((tab) => (
                <TouchableOpacity
                  key={tab.key}
                  style={[styles.tab, activeTab === tab.key && { borderBottomColor: colors.primary, borderBottomWidth: 2.5 }, isRTL && styles.rowRTL]}
                  onPress={() => setActiveTab(tab.key)}
                  activeOpacity={0.7}
                >
                  <Ionicons name={tab.icon} size={16} color={activeTab === tab.key ? colors.primary : colors.textSecondary} />
                  <Text style={[styles.tabLabel, { color: activeTab === tab.key ? colors.primary : colors.textSecondary }]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <GHScrollView 
              ref={scrollRef}
              simultaneousHandlers={panRef}
              showsVerticalScrollIndicator={false} 
              contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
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

              {/* ── Display Tab ── */}
              {activeTab === 'display' && (
                <>
                  <SettingRow
                    icon="text-outline" label={t('fontSize')} colors={colors} isRTL={isRTL}
                    control={
                      <View style={[styles.segmented, isRTL && styles.rowRTL]}>
                        {FONT_SIZES.map((f) => (
                          <TouchableOpacity
                            key={f}
                            onPress={() => updateSetting('fontSize', f)}
                            style={[styles.segment, settings.fontSize === f && { backgroundColor: colors.primary }]}
                            activeOpacity={0.7}
                          >
                            <Text style={[styles.segmentText, { color: settings.fontSize === f ? '#FFF' : colors.textSecondary }]}>
                              {f === 'small' ? (isRTL ? 'ص' : 'S') : f === 'medium' ? (isRTL ? 'م' : 'M') : (isRTL ? 'ك' : 'L')}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    }
                  />
                  <SettingRow
                    icon="text-outline" label={t('transliteration')} colors={colors} isRTL={isRTL}
                    control={<Toggle value={settings.showTransliteration} onToggle={(v) => updateSetting('showTransliteration', v)} color={colors.primary} />}
                  />
                  <SettingRow
                    icon="language-outline" label={t('translation')} colors={colors} isRTL={isRTL}
                    control={<Toggle value={settings.showTranslation} onToggle={(v) => updateSetting('showTranslation', v)} color={colors.primary} />}
                  />
                </>
              )}

              {/* ── Audio Tab ── */}
              {activeTab === 'audio' && (
                <>
                  <SettingRow
                    icon="play-skip-forward-outline" label={t('autoPlayNext')} colors={colors} isRTL={isRTL}
                    control={<Toggle value={settings.autoPlay} onToggle={(v) => updateSetting('autoPlay', v)} color={colors.primary} />}
                  />
                  <View style={[styles.settingCard, { backgroundColor: colors.surface }]}>
                    <View style={[styles.settingLabelRow, isRTL && styles.rowRTL]}>
                      <Ionicons name="speedometer-outline" size={18} color={colors.primary} />
                      <Text style={[styles.settingLabel, { color: colors.text }, isRTL && { textAlign: 'right' }]}>
                        {t('playbackSpeed')}
                      </Text>
                    </View>
                    <View style={[styles.speedRow, isRTL && styles.rowRTL]}>
                      {SPEEDS.map((sp) => (
                        <TouchableOpacity
                          key={sp}
                          onPress={() => updateSetting('playbackSpeed', sp)}
                          style={[styles.speedBtn, settings.playbackSpeed === sp && { backgroundColor: colors.primary }]}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.speedText, { color: settings.playbackSpeed === sp ? '#FFF' : colors.textSecondary }]}>
                            {sp + 'x'}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </>
              )}

              {/* ── Reciter Tab ── */}
              {activeTab === 'reciter' && (
                <>
                  {loadingReciters ? (
                    <View style={styles.centered}>
                      <ActivityIndicator size="large" color={colors.primary} />
                    </View>
                  ) : reciters.length === 0 ? (
                    <View style={styles.centered}>
                      <Text style={{ color: colors.textSecondary }}>
                        {t('failedToLoadReciters')}
                      </Text>
                    </View>
                  ) : (
                    reciters.map((rec) => {
                      const recId = rec.identifier ?? rec.id ?? '';
                      const recName = rec.englishName ?? rec.name ?? recId;
                      const recLang = rec.language;
                      const isSelected = selectedReciter?.id === recId;
                      return (
                        <TouchableOpacity
                          key={recId}
                          onPress={() => selectReciter(rec)}
                          activeOpacity={0.7}
                          style={[styles.reciterRow, { backgroundColor: isSelected ? colors.primary + '15' : colors.surface, borderColor: isSelected ? colors.primary : colors.border }, isRTL && styles.rowRTL]}
                        >
                          <View style={[isSelected ? styles.reciterIconSelected : styles.reciterIcon, isRTL && { marginLeft: 0, marginRight: 0 }]}>
                            <Image 
                               source={{ uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(recName)}&size=80&background=${isSelected ? 'transparent' : 'EAEAEA'}&color=${isSelected ? 'FFF' : '555'}`.replace(/background=([0-9A-Fa-f]{6})/, 'background=%23$1').replace(/color=([0-9A-Fa-f]{3,6})/, 'color=%23$1') }} 
                               style={{ width: '100%', height: '100%' }} 
                            />
                          </View>
                          <View style={{ flex: 1, alignItems: isRTL ? 'flex-end' : 'flex-start' }}>
                            <Text style={[styles.reciterName, { color: colors.text }, isRTL && { textAlign: 'right' }]}>{recName}</Text>
                            {recLang ? (
                              <Text style={[styles.reciterStyle, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>{recLang}</Text>
                            ) : null}
                          </View>
                          {isSelected && <Ionicons name="checkmark-circle" size={20} color={colors.primary} />}
                        </TouchableOpacity>
                      );
                    })
                  )}
                </>
              )}

            </GHScrollView>
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const SettingRow = ({ icon, label, control, colors, isRTL }) => (
  <View style={[styles.settingCard, { backgroundColor: colors.surface }]}>
    <View style={[styles.settingLabelRow, isRTL && styles.rowRTL]}>
      <Ionicons name={icon} size={18} color={colors.primary} />
      <Text style={[styles.settingLabel, { color: colors.text }, isRTL && { textAlign: 'right' }]}>{label}</Text>
    </View>
    <View style={isRTL && { alignItems: 'flex-start' }}>
      {control}
    </View>
  </View>
);

const Toggle = ({ value, onToggle, color }) => (
  <TouchableOpacity
    onPress={() => onToggle(!value)}
    activeOpacity={0.8}
    style={[styles.toggle, { backgroundColor: value ? color : '#CCC' }]}
  >
    <View style={[styles.toggleThumb, { left: value ? 22 : 2 }]} />
  </TouchableOpacity>
);

export default QuranSettingsModal;
