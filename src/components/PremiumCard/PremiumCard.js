import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity,
  Animated, Alert,
} from 'react-native';
import { styles } from './PremiumCard.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PREMIUM_KEY = '@sajdeen_premium';

/* ── Gold palette ── */
const GOLD       = '#D4A017';
const GOLD_LIGHT = '#F5D76E';
const GOLD_DARK  = '#8B6914';
const GOLD_BG    = 'rgba(212,160,23,0.08)';

/* ── Feature list ── */
const FEATURES = [
  { icon: 'sparkles',            key: 'premiumFeature1' },
  { icon: 'book-outline',        key: 'premiumFeature2' },
  { icon: 'notifications-off-outline', key: 'premiumFeature3' },
  { icon: 'color-palette-outline', key: 'premiumFeature4' },
];

/* ── Arabic font helpers ── */
const arBold = { fontFamily: 'Cairo_700Bold' };
const arSemi = { fontFamily: 'Cairo_600SemiBold' };
const arReg  = { fontFamily: 'Cairo_400Regular' };

/* ══════════════════════════════════════
   PremiumCard
   ══════════════════════════════════════ */
const PremiumCard = ({ onOpenDetail }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const [isPremium, setIsPremium] = useState(false);
  const [renewDate, setRenewDate] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState('yearly');
  const [expanded, setExpanded] = useState(false);

  /* Animations */
  const expandAnim  = useRef(new Animated.Value(0)).current;
  const btnScale    = useRef(new Animated.Value(1)).current;
  const shimmer     = useRef(new Animated.Value(0)).current;

  /* Load premium status */
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(PREMIUM_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          setIsPremium(data.active);
          setRenewDate(data.renewDate || null);
        }
      } catch (e) {}
    })();
  }, []);

  /* Shimmer loop on the upgrade button */
  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 2400,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  /* Expand/collapse plans */
  useEffect(() => {
    Animated.timing(expandAnim, {
      toValue: expanded ? 1 : 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [expanded]);

  const expandHeight = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 260],
  });
  const expandOpacity = expandAnim.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [0, 0, 1],
  });

  /* Button press animation */
  const handleBtnPressIn = () => {
    Animated.spring(btnScale, { toValue: 0.96, useNativeDriver: true }).start();
  };
  const handleBtnPressOut = () => {
    Animated.spring(btnScale, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  };

  /* Upgrade handler (mock) */
  const handleUpgrade = () => {
    const planLabel = selectedPlan === 'yearly'
      ? t('premiumYearly')
      : t('premiumMonthly');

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
            setIsPremium(true);
            setRenewDate(renew.toISOString());
          },
        },
      ]
    );
  };

  /* Restore handler (mock) */
  const handleRestore = () => {
    Alert.alert(
      t('premiumRestoreTitle'),
      t('premiumRestoreMsg'),
      [{ text: t('ok') }]
    );
  };

  /* Cancel subscription handler */
  const handleCancel = () => {
    Alert.alert(
      t('premiumCancelTitle'),
      t('premiumCancelMsg'),
      [
        { text: t('premiumKeep'), style: 'cancel' },
        {
          text: t('premiumCancelConfirm'),
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem(PREMIUM_KEY);
            setIsPremium(false);
            setRenewDate(null);
          },
        },
      ]
    );
  };

  /* ── Active premium state ── */
  if (isPremium) {
    const renewLabel = renewDate
      ? new Date(renewDate).toLocaleDateString(i18n.language, {
          year: 'numeric', month: 'long', day: 'numeric',
        })
      : '—';

    return (
      <View style={[styles.wrapper, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
        {/* Gold banner */}
        <LinearGradient
          colors={isDark ? ['#0A2E2A', '#0F4A42', '#1B9E8E'] : ['#0F4A42', '#1B9E8E', '#2EC4B6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.banner}
        >
          <View style={styles.starTop}>
            <MaterialCommunityIcons name="star-four-points" size={28} color="#FFFFFF" />
          </View>
          <View style={[styles.bannerRow, isRTL && styles.rowRTL]}>
            <View style={styles.bannerIconCircle}>
              <MaterialCommunityIcons name="crown" size={22} color="#FFFFFF" />
            </View>
            <View style={[styles.bannerTextBlock, isRTL && { alignItems: 'flex-end' }]}>
              <Text style={[styles.bannerTitle, isRTL && [styles.textRTL, arBold]]}>
                {t('premiumActive')}
              </Text>
              <Text style={[styles.bannerSub, isRTL && [styles.textRTL, arReg]]}>
                {t('premiumActiveDesc')}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Active info */}
        <View style={styles.activeCard}>
          <View style={[styles.activeRow, isRTL && styles.rowRTL]}>
            <View style={styles.activeDot} />
            <Text style={[styles.activeLabel, { color: colors.text }, isRTL && [styles.textRTL, arSemi]]}>
              {t('premiumSubscription')}
            </Text>
            <View style={{ flex: 1 }} />
            <View style={styles.activeStatusBadge}>
              <Text style={[styles.activeStatusText, isRTL && arSemi]}>{t('premiumStatusActive')}</Text>
            </View>
          </View>

          <View style={[styles.renewalRow, { borderTopColor: colors.divider || 'rgba(120,120,120,0.1)' }, isRTL && styles.rowRTL]}>
            <Ionicons name="calendar-outline" size={14} color={colors.primary} />
            <Text style={[styles.renewalText, { color: colors.textSecondary }, isRTL && [styles.textRTL, arReg]]}>
              {t('premiumRenews', { date: renewLabel })}
            </Text>
          </View>

          {/* Cancel subscription button */}
          <TouchableOpacity
            style={[styles.cancelBtn, { borderColor: colors.divider || 'rgba(120,120,120,0.15)' }]}
            onPress={handleCancel}
            activeOpacity={0.7}
          >
            <Ionicons name="close-circle-outline" size={16} color="#FF4444" />
            <Text style={[styles.cancelText, isRTL && [styles.textRTL, arSemi]]}>
              {t('premiumCancelBtn')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  /* ── Free user — simple upgrade banner ── */
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onOpenDetail}
      style={[styles.wrapper, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}
    >
      <LinearGradient
        colors={isDark ? ['#0A2E2A', '#0F4A42', '#1B9E8E'] : ['#0F4A42', '#1B9E8E', '#2EC4B6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.banner}
      >
        <View style={styles.starTop}>
          <MaterialCommunityIcons name="star-four-points" size={28} color="#FFFFFF" />
        </View>
        <View style={styles.starBottom}>
          <MaterialCommunityIcons name="star-four-points" size={18} color="#FFFFFF" />
        </View>

        <View style={[styles.bannerRow, isRTL && styles.rowRTL]}>
          <View style={styles.bannerIconCircle}>
            <MaterialCommunityIcons name="crown" size={22} color="#FFFFFF" />
          </View>
          <View style={[styles.bannerTextBlock, isRTL && { alignItems: 'flex-end' }]}>
            <Text style={[styles.bannerTitle, isRTL && [styles.textRTL, arBold]]}>
              {t('premiumTitle')}
            </Text>
            <Text style={[styles.bannerSub, isRTL && [styles.textRTL, arReg]]}>
              {t('premiumSubtitle')}
            </Text>
          </View>
          <Ionicons
            name={isRTL ? 'chevron-back' : 'chevron-forward'}
            size={20}
            color="rgba(255,255,255,0.7)"
          />
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default PremiumCard;
