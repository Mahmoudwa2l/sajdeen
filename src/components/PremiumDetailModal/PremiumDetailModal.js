import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  StatusBar, Animated, Alert, Dimensions, TouchableWithoutFeedback
} from 'react-native';
import { PanGestureHandler, State, ScrollView as GHScrollView, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles } from './PremiumDetailModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { arBold, arSemi, arReg } from '../../theme/fonts';
import { STORAGE_KEYS } from '../../constants/storageKeys';
import { RECITERS } from '../ReciterModal/ReciterModal';
const PREMIUM_KEY = STORAGE_KEYS.PREMIUM;
const GOLD       = '#D4A017';
const GOLD_LIGHT = '#F5D76E';
const GOLD_DARK  = '#8B6914';
const GOLD_BG    = 'rgba(212,160,23,0.08)';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;
const FEATURES = [
  { icon: 'sparkles',              color: '#8B5CF6', key: 'premDetailF1',     descKey: 'premDetailF1Desc' },
  { icon: 'mic-outline',           color: '#EC4899', key: 'premDetailF2',     descKey: 'premDetailF2Desc' },
  { icon: 'volume-high-outline',   color: '#F59E0B', key: 'premDetailF3',     descKey: 'premDetailF3Desc' },
  { icon: 'download-outline',      color: '#6366F1', key: 'premDetailF4',     descKey: 'premDetailF4Desc' },
  { icon: 'stats-chart-outline',   color: '#10B981', key: 'premDetailF5',     descKey: 'premDetailF5Desc' },
  { icon: 'cloud-upload-outline',  color: '#3B82F6', key: 'premDetailF6',     descKey: 'premDetailF6Desc' },
  { icon: 'color-wand-outline',    color: '#D946EF', key: 'premDetailF7',     descKey: 'premDetailF7Desc' },
  { icon: 'notifications-outline', color: '#F97316', key: 'premDetailF8',     descKey: 'premDetailF8Desc' },
];

/* ══════════════════════════════════════
   PremiumDetailModal
   ══════════════════════════════════════ */
const PremiumDetailModal = ({ visible, onClose }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const [selectedPlan, setSelectedPlan] = useState('yearly');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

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
      fadeAnim.setValue(0);
      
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
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        })
      ]).start();
    }
  }, [visible]);

  const dismissSheet = React.useCallback(() => {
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
    outputRange: [0, 24], // Start flat, become rounded on swipe
    extrapolate: 'clamp',
  });
  const backdropDragOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const backdropOpacity = Animated.multiply(backdropAnim, backdropDragOpacity);

  const handleBtnPressIn = () => {
    Animated.spring(btnScale, { toValue: 0.96, useNativeDriver: true }).start();
  };
  const handleBtnPressOut = () => {
    Animated.spring(btnScale, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  };

  const handleUpgrade = () => {
    const planLabel = selectedPlan === 'yearly' ? t('premiumYearly') : t('premiumMonthly');
    Alert.alert(
      t('premiumUpgradeTitle'),
      t('premiumUpgradeMsg', { plan: planLabel }),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('premiumConfirm'),
          onPress: async () => {
            const renew = new Date();
            renew.setFullYear(renew.getFullYear() + (selectedPlan === 'yearly' ? 1 : 0));
            renew.setMonth(renew.getMonth() + (selectedPlan === 'monthly' ? 1 : 0));
            const data = { active: true, plan: selectedPlan, renewDate: renew.toISOString() };
            await AsyncStorage.setItem(PREMIUM_KEY, JSON.stringify(data));
            onClose();
          },
        },
      ]
    );
  };

  const handleRestore = () => {
    Alert.alert(t('premiumRestoreTitle'), t('premiumRestoreMsg'), [{ text: t('ok') }]);
  };

  const bgSubtle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';

  return (
    <Modal visible={visible} transparent={true} animationType="none" statusBarTranslucent={true} onRequestClose={dismissSheet}>
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: 'transparent' }}>
        <Animated.View style={[styles.container, { opacity: backdropOpacity, backgroundColor: colors.background, position: 'absolute', width: '100%', height: '100%' }]} />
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
              styles.container,
              { 
                backgroundColor: colors.background,
                opacity: sheetOpacity,
                transform: [{ translateY: panY }, { scale: sheetScale }],
                borderTopLeftRadius: borderRadius,
                borderTopRightRadius: borderRadius,
                overflow: 'hidden'
              }
            ]}
          >
            <StatusBar barStyle="light-content" />
            <GHScrollView 
              ref={scrollRef}
              simultaneousHandlers={panRef}
              bounces={false} 
              showsVerticalScrollIndicator={false}
              overScrollMode="never"
              onScroll={(e) => { 
                const y = e.nativeEvent.contentOffset.y;
                scrollOffsetY.current = y; 
                if (y <= 3 && !isAtTop) setIsAtTop(true);
                else if (y > 3 && isAtTop) setIsAtTop(false);
              }}
              scrollEventThrottle={16}
            >
          {/* ── Gold Hero Header ── */}
          <LinearGradient
            colors={isDark ? ['#3D2E00', '#6B4F00', '#8B6914'] : [GOLD_DARK, GOLD, GOLD_LIGHT]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.hero, { paddingTop: insets.top + 10 }]}
          >
            {/* Ornament stars */}
            <View style={styles.starTL}>
              <MaterialCommunityIcons name="star-four-points" size={40} color="#FFFFFF" />
            </View>
            <View style={styles.starBR}>
              <MaterialCommunityIcons name="star-four-points" size={30} color="#FFFFFF" />
            </View>

            {/* Top bar */}
            <View style={[styles.heroTopBar, isRTL && styles.rowRTL]}>
              <TouchableOpacity style={styles.closeBtn} onPress={dismissSheet} activeOpacity={0.7}>
                <Ionicons name="close" size={22} color="#FFFFFF" />
              </TouchableOpacity>
              <View style={styles.heroBadge}>
                <Text style={[styles.heroBadgeText, isRTL && arBold]}>{t('premDetailBadge')}</Text>
              </View>
            </View>

            {/* Crown icon */}
            <View style={styles.crownCircle}>
              <MaterialCommunityIcons name="crown" size={36} color="#FFFFFF" />
            </View>

            {/* Title & subtitle */}
            <Text style={[styles.heroTitle, isRTL && [styles.textRTL, arBold]]}>
              {t('premDetailTitle')}
            </Text>
            <Text style={[styles.heroSubtitle, isRTL && [styles.textRTL, arReg]]}>
              {t('premDetailSubtitle')}
            </Text>
          </LinearGradient>

          {/* ── Content ── */}
          <Animated.View style={[styles.content, { opacity: fadeAnim }]}>

            {/* Features list */}
            <Text style={[styles.featuresSectionTitle, { color: colors.text }, isRTL && [styles.textRTL, arBold]]}>
              {t('premDetailFeaturesTitle')}
            </Text>

            {FEATURES.map((f) => (
              <View
                key={f.key}
                style={[styles.featureCard, { backgroundColor: bgSubtle }, isRTL && styles.rowRTL]}
              >
                <View style={[styles.featureIconCircle, { backgroundColor: f.color + '18' }]}>
                  <Ionicons name={f.icon} size={20} color={f.color} />
                </View>
                <View style={[styles.featureTextBlock, isRTL && { alignItems: 'flex-end' }]}>
                  <Text style={[styles.featureTitle, { color: colors.text }, isRTL && [styles.textRTL, arSemi]]}>
                    {t(f.key, { count: RECITERS.length })}
                  </Text>
                  <Text style={[styles.featureDesc, { color: colors.textSecondary }, isRTL && [styles.textRTL, arReg]]}>
                    {t(f.descKey, { count: RECITERS.length })}
                  </Text>
                </View>
                <View style={styles.featureCheck}>
                  <Ionicons name="checkmark" size={14} color="#50C878" />
                </View>
              </View>
            ))}

            {/* Pricing */}
            <Text style={[styles.pricingTitle, { color: colors.text }, isRTL && [styles.textRTL, arBold]]}>
              {t('premDetailPricing')}
            </Text>

            <View style={[styles.planRow, isRTL && styles.rowRTL]}>
              {/* Monthly */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setSelectedPlan('monthly')}
                style={[
                  styles.planCard,
                  {
                    borderColor: selectedPlan === 'monthly' ? GOLD : (colors.border || 'rgba(120,120,120,0.15)'),
                    backgroundColor: selectedPlan === 'monthly' ? GOLD_BG : colors.surface,
                  },
                  selectedPlan === 'monthly' && styles.planCardSelected,
                ]}
              >
                <Text style={[styles.planDuration, { color: colors.textSecondary }, isRTL && arSemi]}>
                  {t('premiumMonthly')}
                </Text>
                <Text style={[styles.planPrice, { color: selectedPlan === 'monthly' ? GOLD : colors.text }, isRTL && arBold]}>
                  10
                </Text>
                <Text style={[styles.planPeriod, { color: colors.textSecondary }, isRTL && arReg]}>
                  {t('premiumEgpMonth')}
                </Text>
              </TouchableOpacity>

              {/* Yearly */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setSelectedPlan('yearly')}
                style={[
                  styles.planCard,
                  {
                    borderColor: selectedPlan === 'yearly' ? GOLD : (colors.border || 'rgba(120,120,120,0.15)'),
                    backgroundColor: selectedPlan === 'yearly' ? GOLD_BG : colors.surface,
                  },
                  selectedPlan === 'yearly' && styles.planCardSelected,
                ]}
              >
                <View style={styles.bestBadge}>
                  <Text style={[styles.bestBadgeText, isRTL && arBold]}>{t('premiumBestValue')}</Text>
                </View>
                <Text style={[styles.planDuration, { color: colors.textSecondary }, isRTL && arSemi]}>
                  {t('premiumYearly')}
                </Text>
                <Text style={[styles.planPrice, { color: selectedPlan === 'yearly' ? GOLD : colors.text }, isRTL && arBold]}>
                  90
                </Text>
                <Text style={[styles.planPeriod, { color: colors.textSecondary }, isRTL && arReg]}>
                  {t('premiumEgpYear')}
                </Text>
                <Text style={[styles.planSavings, { color: '#2E8B57', backgroundColor: 'rgba(80,200,120,0.12)' }, isRTL && arSemi]}>
                  {t('premiumSave25')}
                </Text>
              </TouchableOpacity>
            </View>

            {/* CTA button */}
            <Animated.View style={{ transform: [{ scale: btnScale }] }}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPressIn={handleBtnPressIn}
                onPressOut={handleBtnPressOut}
                onPress={handleUpgrade}
              >
                <LinearGradient
                  colors={[GOLD_DARK, GOLD]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.ctaBtn, { shadowColor: GOLD }, isRTL && styles.rowRTL]}
                >
                  <MaterialCommunityIcons name="crown" size={20} color="#FFFFFF" />
                  <Text style={[styles.ctaBtnText, isRTL && arBold]}>{t('premDetailCTA')}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Restore */}
            <TouchableOpacity style={styles.restoreBtn} onPress={handleRestore} activeOpacity={0.7}>
              <Text style={[styles.restoreText, isRTL && arSemi]}>{t('premiumRestore')}</Text>
            </TouchableOpacity>

            {/* Guarantee */}
            <View style={[styles.guaranteeRow, isRTL && styles.rowRTL]}>
              <Ionicons name="shield-checkmark" size={14} color="#50C878" />
              <Text style={[styles.guaranteeText, { color: colors.textSecondary }, isRTL && arReg]}>
                {t('premDetailGuarantee')}
              </Text>
            </View>

            {/* Testimonial */}
            <View style={[styles.testimonialCard, { backgroundColor: bgSubtle }]}>
              <Text style={[styles.testimonialText, { color: colors.textSecondary }, isRTL && [styles.textRTL, arReg]]}>
                {t('premDetailTestimonial')}
              </Text>
              <Text style={[styles.testimonialAuthor, { color: colors.text }, isRTL && [styles.textRTL, arSemi]]}>
                {t('premDetailTestimonialAuthor')}
              </Text>
            </View>

          </Animated.View>
            </GHScrollView>
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default PremiumDetailModal;
