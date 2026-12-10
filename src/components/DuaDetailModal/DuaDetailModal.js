import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, Animated,
  TouchableOpacity, Modal, StatusBar, Share, Dimensions,
} from 'react-native';
import { PanGestureHandler, State, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles } from './DuaDetailModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import FanosRamadanIcon from '../FanosRamadanIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import duasData from '../../data/duasData';
import { formatNumber, translateSource } from '../../utils/formatUtils';
import { getSavedDuas, toggleSavedDua, isDuaSaved } from '../../services/duaStorage';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = 270;
const DISMISS_THRESHOLD_X = SCREEN_WIDTH * 0.25;

const DATA_KEY_MAP = {
  '1': 'morning', '2': 'travel', '3': 'protection', '4': 'eating',
  '5': 'sleeping', '6': 'waking', '7': 'success', '8': 'forgiveness',
  '9': 'toilet', '10': 'ablution', '11': 'mosque', '12': 'prayer',
  '13': 'home', '14': 'garment', '15': 'after_prayers', '16': 'rizq',
  '17': 'knowledge', '18': 'faith', '19': 'day_of_judgement', '20': 'praising_allah',
  '21': 'family', '22': 'health', '23': 'loss', '24': 'sorrow',
  '25': 'patience', '26': 'debt', '27': 'menstruation', '28': 'deceased',
  '29': 'hajj_umrah', '30': 'ramadan', '31': 'nature', '32': 'etiquette', '33': 'guidance',
};

/* Safe rgba() converter — avoids 8-digit hex crashes */
const hexToRgba = (hex, alpha) => {
  const h = String(hex).replace('#', '');
  if (h.length !== 6) return 'rgba(0,0,0,' + alpha + ')';
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
};

/* ── Single dua card ── */
const DuaCard = ({
  dua,
  index,
  totalDuas = 1,
  colors,
  isRTL,
  accentColor,
  t,
  initialSaved,
  onToggleSave,
  onNext,
  onPrev,
  isLastDua,
}) => {
  const [saved, setSaved] = useState(initialSaved);

  useEffect(() => {
    setSaved(initialSaved);
  }, [dua?.id, initialSaved]);

  if (!dua) return null;

  const handleToggleSave = async () => {
    const newVal = !saved;
    setSaved(newVal);
    await toggleSavedDua(dua.id);
    if (onToggleSave) onToggleSave(dua.id, newVal);
  };

  const handleShare = async () => {
    const shareTrans = t(`dua_${dua.id}_translation`, { defaultValue: dua.translation });
    const shareSource = t(`dua_${dua.id}_source`, { defaultValue: dua.source });
    try {
      await Share.share({
        message:
          String(dua.arabic) + '\n\n' +
          (!isRTL ? String(dua.transliteration) + '\n\n' : '') +
          (!isRTL ? String(shareTrans) + '\n\n' : '') + '— ' +
          String(translateSource(shareSource, isRTL)),
      });
    } catch (_) { }
  };

  return (
    <View style={[styles.duaCard, { backgroundColor: colors.surface }]}>
      {/* Number + source */}
      <View style={[styles.duaTop, isRTL && styles.rowRTL]}>
        <View style={[styles.numBadge, {
          backgroundColor: hexToRgba(accentColor, 0.12),
          borderColor: hexToRgba(accentColor, 0.32),
        }]}>
          <Text style={[styles.numText, { color: accentColor }]}>
            {formatNumber(index + 1, isRTL)}
          </Text>
        </View>
        <Text style={[styles.sourceText, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
          {t(`dua_${dua.id}_source`, { defaultValue: translateSource(dua.source, isRTL) })}
        </Text>
      </View>

      {/* Arabic */}
      <View style={[styles.arabicBox, {
        borderTopColor: colors.border,
        borderBottomColor: colors.border,
      }]}>
        <Text style={[styles.arabicText, { color: colors.text }]}>
          {String(dua.arabic)}
        </Text>
      </View>

      {/* Transliteration & Translation (hidden in Arabic as it's redundant) */}
      {!isRTL && (
        <>
          <Text style={[styles.translitText, { color: accentColor }]}>
            {String(dua.transliteration)}
          </Text>
          <Text style={[styles.translationText, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
            {t(`dua_${dua.id}_translation`, { defaultValue: dua.translation })}
          </Text>
        </>
      )}

      {/* Benefit */}
      {(dua.benefit || t(`dua_${dua.id}_benefit`, { defaultValue: '' })) ? (
        <View style={[styles.benefitRow, isRTL && styles.rowRTL, { borderTopColor: colors.border }]}>
          <Ionicons name="sparkles-outline" size={13} color={accentColor} />
          <Text style={[styles.benefitText, { color: accentColor }, isRTL && styles.textRTL]}>
            {t(`dua_${dua.id}_benefit`, { defaultValue: dua.benefit })}
          </Text>
        </View>
      ) : null}

      {/* Actions (Share & Save) */}
      <View style={[styles.actions, isRTL && styles.rowRTL]}>
        <TouchableOpacity
          style={[styles.actionBtn, { borderColor: colors.border }]}
          onPress={handleShare}
          activeOpacity={0.7}
        >
          <Ionicons name="share-outline" size={15} color={colors.textSecondary} />
          <Text style={[styles.actionLabel, { color: colors.textSecondary }]}>{t('share')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionBtn,
            { borderColor: saved ? hexToRgba(accentColor, 0.38) : colors.border },
            saved ? { backgroundColor: hexToRgba(accentColor, 0.08) } : null,
          ]}
          onPress={handleToggleSave}
          activeOpacity={0.7}
        >
          <Ionicons
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={15}
            color={saved ? accentColor : colors.textSecondary}
          />
          <Text style={[styles.actionLabel, { color: saved ? accentColor : colors.textSecondary }]}>
            {saved ? t('saved') : t('save')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Inline Next / Previous Buttons */}
      {totalDuas > 1 && (
        <View style={[styles.inlineNavContainer, isRTL && styles.rowRTL, { borderTopColor: colors.border }]}>
          {index > 0 ? (
            <TouchableOpacity
              style={[styles.inlineNavBtn, styles.inlinePrevBtn, { borderColor: colors.border }]}
              onPress={onPrev}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isRTL ? "chevron-forward" : "chevron-back"}
                size={18}
                color={colors.textSecondary}
              />
              <Text style={[styles.inlineNavBtnText, { color: colors.textSecondary }]}>
                {t('previousDua', { defaultValue: 'Previous' })}
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={{ flex: 1 }} />
          )}

          <TouchableOpacity
            style={[styles.inlineNavBtn, styles.inlineNextBtn, { backgroundColor: accentColor }]}
            onPress={onNext}
            activeOpacity={0.8}
          >
            <Text style={styles.inlineNextBtnText}>
              {isLastDua
                ? (isRTL ? 'تم' : t('done', { defaultValue: 'Done' }))
                : t('nextDua', { defaultValue: 'Next Dua' })}
            </Text>
            <Ionicons
              name={isLastDua ? "checkmark-circle" : (isRTL ? "chevron-back" : "chevron-forward")}
              size={18}
              color="#FFF"
            />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

/* ══════════════ Modal ══════════════ */
const DuaDetailModal = ({
  visible,
  category,
  customDuas,
  initialIndex = 0,
  customTitle,
  customIcon,
  customPack,
  customColor,
  onClose,
  onBookmarksChanged,
}) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const scrollViewRef = useRef(null);

  const [savedDuas, setSavedDuas] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(initialIndex || 0);

  /* Horizontal Slide Animation for modal dismissal */
  const panX = useRef(new Animated.Value(SCREEN_WIDTH)).current;
  const isDismissing = useRef(false);

  /* Transition animation between duas */
  const cardAnim = useRef(new Animated.Value(1)).current;

  // Resolve list of duas
  const dataKey = category?.dataKey || (category?.id && DATA_KEY_MAP[category.id]);
  const duas = (customDuas && customDuas.length > 0)
    ? customDuas
    : (dataKey ? duasData[dataKey] : []) || [];

  const accentColor = String(customColor || category?.color || colors.primary);
  const title = customTitle || (category?.titleKey ? t(category.titleKey) : category?.label) || 'Duas';
  const icon = customIcon || category?.icon || 'book-open-variant';
  const pack = customPack || category?.pack || 'material';

  useEffect(() => {
    if (visible) {
      isDismissing.current = false;
      scrollY.setValue(0);
      panX.setValue(SCREEN_WIDTH); // Start off-screen to the right

      const validIndex = (initialIndex >= 0 && initialIndex < (duas.length || 1)) ? initialIndex : 0;
      setCurrentIndex(validIndex);
      cardAnim.setValue(1);

      Animated.spring(panX, {
        toValue: 0,
        damping: 24,
        stiffness: 250,
        mass: 0.8,
        useNativeDriver: true,
      }).start();

      getSavedDuas().then(setSavedDuas).catch(() => {});
    }
  }, [visible, initialIndex, category?.id, customDuas]);

  const dismissSheet = useCallback(() => {
    if (isDismissing.current) return;
    isDismissing.current = true;

    // Slide out from left to right (back to +SCREEN_WIDTH)
    Animated.timing(panX, {
      toValue: SCREEN_WIDTH,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      onClose();
    });
  }, [onClose]);

  const dismissRef = useRef(dismissSheet);
  dismissRef.current = dismissSheet;

  /* Horizontal Pan Gesture for dismissal */
  const onGestureEvent = (e) => {
    const { translationX } = e.nativeEvent;
    if (translationX > 0) {
      panX.setValue(translationX);
    }
  };

  const onHandlerStateChange = (e) => {
    if (e.nativeEvent.oldState === State.ACTIVE) {
      const { translationX, velocityX } = e.nativeEvent;
      if (translationX > DISMISS_THRESHOLD_X || velocityX > 600) {
        dismissRef.current();
      } else {
        Animated.spring(panX, {
          toValue: 0,
          damping: 22,
          stiffness: 300,
          mass: 0.8,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  /* Navigation between duas */
  const handleNext = () => {
    if (currentIndex < duas.length - 1) {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (_) {}

      cardAnim.setValue(0.2);
      setCurrentIndex(prev => prev + 1);
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      Animated.timing(cardAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }).start();
    } else {
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (_) {}
      dismissSheet();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (_) {}

      cardAnim.setValue(0.2);
      setCurrentIndex(prev => prev - 1);
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      Animated.timing(cardAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }).start();
    }
  };

  if (!category && !customDuas) return null;

  const currentDua = duas[currentIndex] || duas[0];
  const isLastDua = currentIndex === duas.length - 1;

  /* ── Parallax animations ── */
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, HERO_HEIGHT * 0.55],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const headerScale = scrollY.interpolate({
    inputRange: [-50, 0],
    outputRange: [1.04, 1],
    extrapolate: 'clamp',
  });
  const sheetRadius = scrollY.interpolate({
    inputRange: [0, HERO_HEIGHT * 0.75],
    outputRange: [28, 0],
    extrapolate: 'clamp',
  });

  return (
    <Modal visible={visible} animationType="none" presentationStyle="overFullScreen" transparent={true}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <PanGestureHandler
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={onHandlerStateChange}
          activeOffsetX={[-20, 20]}
          failOffsetY={[-20, 20]}
        >
          <Animated.View
            style={[
              styles.container,
              {
                backgroundColor: colors.background,
                transform: [{ translateX: panX }],
              }
            ]}
          >
            <StatusBar barStyle="light-content" />

            {/* ── Fixed hero – fades as content scrolls over it ── */}
            <Animated.View
              style={[
                styles.hero,
                { opacity: headerOpacity, transform: [{ scale: headerScale }] },
              ]}
              pointerEvents="none"
            >
              <LinearGradient
                colors={[
                  accentColor,
                  hexToRgba(accentColor, 0.82),
                  hexToRgba(accentColor, 0.38),
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.heroGradient, { paddingTop: insets.top + 10 }]}
              >
                <View style={styles.decCircle1} />
                <View style={styles.decCircle2} />

                <View style={styles.heroCenter}>
                  <View style={styles.heroIconWrap}>
                    {pack === 'custom' && icon === 'fanos-ramadan' ? (
                      <FanosRamadanIcon size={42} color="#FFF" />
                    ) : pack === 'ion' ? (
                      <Ionicons name={icon} size={40} color="#FFF" />
                    ) : pack === 'fa5' ? (
                      <FontAwesome5 name={icon} size={36} color="#FFF" />
                    ) : (
                      <MaterialCommunityIcons name={icon} size={40} color="#FFF" />
                    )}
                  </View>
                  <Text style={styles.heroTitle}>{String(title)}</Text>
                  <View style={styles.heroPill}>
                    <Text style={styles.heroPillText}>
                      {duas.length > 1
                        ? `${formatNumber(currentIndex + 1, isRTL)} / ${formatNumber(duas.length, isRTL)}`
                        : (formatNumber(duas.length, isRTL) + ' ' + (isRTL ? 'دعاء' : t('duas')))}
                    </Text>
                  </View>
                </View>
              </LinearGradient>
            </Animated.View>

            {/* ── Close button — always visible above hero ── */}
            <TouchableOpacity
              style={[
                styles.closeBtn,
                {
                  top: insets.top + 10,
                  left: isRTL ? undefined : 16,
                  right: isRTL ? 16 : undefined,
                },
              ]}
              onPress={dismissSheet}
              activeOpacity={0.8}
            >
              <Ionicons name={isRTL ? "chevron-forward" : "chevron-back"} size={22} color="#FFF" />
            </TouchableOpacity>

            {/* ── Scrollable sheet that rises over the hero ── */}
            <Animated.ScrollView
              ref={scrollViewRef}
              showsVerticalScrollIndicator={false}
              scrollEventThrottle={16}
              onScroll={Animated.event(
                [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                { useNativeDriver: false }
              )}
              contentContainerStyle={[
                styles.scrollContent,
                {
                  paddingTop: HERO_HEIGHT,
                  paddingBottom: insets.bottom + (duas.length > 1 ? 95 : 40),
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.sheet,
                  {
                    backgroundColor: colors.background,
                    borderTopLeftRadius: sheetRadius,
                    borderTopRightRadius: sheetRadius,
                  },
                ]}
              >
                {/* Handle */}
                <View style={[styles.handle, { backgroundColor: hexToRgba('#8E8E93', 0.4) }]} />

                {/* Dua Content */}
                {duas.length === 0 ? (
                  <View style={styles.emptyWrap}>
                    <MaterialCommunityIcons name="hands-pray" size={52} color={colors.textSecondary} />
                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                      {t('comingSoon')}
                    </Text>
                  </View>
                ) : (
                  <Animated.View style={{ opacity: cardAnim }}>
                    <DuaCard
                      key={String(currentDua?.id || currentIndex)}
                      dua={currentDua}
                      index={currentIndex}
                      totalDuas={duas.length}
                      colors={colors}
                      isRTL={isRTL}
                      accentColor={accentColor}
                      t={t}
                      initialSaved={currentDua ? isDuaSaved(savedDuas, currentDua.id) : false}
                      onToggleSave={(duaId, isSaved) => {
                        setSavedDuas(prev => {
                          if (isSaved) {
                            return [...prev, { id: duaId }];
                          } else {
                            return prev.filter(d => d.id !== duaId);
                          }
                        });
                        if (onBookmarksChanged) onBookmarksChanged();
                      }}
                      onNext={handleNext}
                      onPrev={handlePrev}
                      isLastDua={isLastDua}
                    />
                  </Animated.View>
                )}
              </Animated.View>
            </Animated.ScrollView>

            {/* ── Floating Bottom Navigation Bar ── */}
            {duas.length > 1 && (
              <View
                style={[
                  styles.floatingNav,
                  {
                    backgroundColor: colors.surfaceElevated || colors.surface,
                    borderTopColor: colors.border,
                    paddingBottom: Math.max(insets.bottom, 12),
                  },
                  isRTL && styles.rowRTL,
                ]}
              >
                {/* Previous Button */}
                <TouchableOpacity
                  style={[
                    styles.navBtn,
                    styles.prevBtn,
                    { borderColor: colors.border },
                    currentIndex === 0 && { opacity: 0.35 },
                  ]}
                  onPress={handlePrev}
                  disabled={currentIndex === 0}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={isRTL ? "chevron-forward" : "chevron-back"}
                    size={18}
                    color={currentIndex === 0 ? colors.textSecondary : colors.text}
                  />
                  <Text
                    style={[
                      styles.navBtnText,
                      { color: currentIndex === 0 ? colors.textSecondary : colors.text },
                    ]}
                  >
                    {t('previousDua', { defaultValue: 'Previous' })}
                  </Text>
                </TouchableOpacity>

                {/* Counter Badge */}
                <View
                  style={[
                    styles.counterBadge,
                    {
                      backgroundColor: hexToRgba(accentColor, 0.12),
                      borderColor: hexToRgba(accentColor, 0.28),
                    },
                  ]}
                >
                  <Text style={[styles.counterText, { color: accentColor }]}>
                    {formatNumber(currentIndex + 1, isRTL)} / {formatNumber(duas.length, isRTL)}
                  </Text>
                </View>

                {/* Next Button */}
                <TouchableOpacity
                  style={[
                    styles.navBtn,
                    styles.nextBtn,
                    { backgroundColor: accentColor },
                  ]}
                  onPress={handleNext}
                  activeOpacity={0.8}
                >
                  <Text style={styles.nextBtnText}>
                    {isLastDua
                      ? (isRTL ? 'تم' : t('done', { defaultValue: 'Done' }))
                      : t('nextDua', { defaultValue: 'Next Dua' })}
                  </Text>
                  <Ionicons
                    name={isLastDua ? "checkmark-circle" : (isRTL ? "chevron-back" : "chevron-forward")}
                    size={18}
                    color="#FFF"
                  />
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default DuaDetailModal;
