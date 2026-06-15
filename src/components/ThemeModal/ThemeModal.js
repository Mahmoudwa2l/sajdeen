import React, { useState, useEffect } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  ScrollView, StatusBar, Alert,
} from 'react-native';
import { styles } from './ThemeModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PREMIUM_KEY = '@sajdeen_premium';

/* ── Arabic font helpers ── */
const arBold = { fontFamily: 'Cairo_700Bold' };
const arSemi = { fontFamily: 'Cairo_600SemiBold' };
const arReg  = { fontFamily: 'Cairo_400Regular' };

/* ══════════════════════════════════════
   Theme definitions
   ══════════════════════════════════════ */
const THEMES = [
  {
    id: 'default',
    nameKey: 'themeDefault',
    subKey: 'themeDefaultSub',
    gradient: ['#0F4A42', '#1B9E8E', '#2EC4B6'],
    colors: ['#1B9E8E', '#2EC4B6', '#0F4A42'],
    icon: 'leaf',
    premium: false,
  },
  {
    id: 'dark',
    nameKey: 'themeDark',
    subKey: 'themeDarkSub',
    gradient: ['#1A1A2E', '#16213E', '#0F3460'],
    colors: ['#1A1A2E', '#0F3460', '#533483'],
    icon: 'moon',
    premium: false,
  },
  {
    id: 'ocean',
    nameKey: 'themeOcean',
    subKey: 'themeOceanSub',
    gradient: ['#0077B6', '#00B4D8', '#90E0EF'],
    colors: ['#0077B6', '#00B4D8', '#90E0EF'],
    icon: 'water',
    premium: true,
  },
  {
    id: 'sunset',
    nameKey: 'themeSunset',
    subKey: 'themeSunsetSub',
    gradient: ['#E63946', '#F4845F', '#F7B267'],
    colors: ['#E63946', '#F4845F', '#F7B267'],
    icon: 'sunny',
    premium: true,
  },
  {
    id: 'royal',
    nameKey: 'themeRoyal',
    subKey: 'themeRoyalSub',
    gradient: ['#4A0E4E', '#8E24AA', '#CE93D8'],
    colors: ['#4A0E4E', '#8E24AA', '#CE93D8'],
    icon: 'diamond',
    premium: true,
  },
  {
    id: 'desert',
    nameKey: 'themeDesert',
    subKey: 'themeDesertSub',
    gradient: ['#8B6914', '#D4A017', '#F0D060'],
    colors: ['#8B6914', '#D4A017', '#F0D060'],
    icon: 'partly-sunny',
    premium: true,
  },
  {
    id: 'forest',
    nameKey: 'themeForest',
    subKey: 'themeForestSub',
    gradient: ['#1B4332', '#2D6A4F', '#52B788'],
    colors: ['#1B4332', '#2D6A4F', '#52B788'],
    icon: 'leaf',
    premium: true,
  },
  {
    id: 'midnight',
    nameKey: 'themeMidnight',
    subKey: 'themeMidnightSub',
    gradient: ['#0D1B2A', '#1B263B', '#415A77'],
    colors: ['#0D1B2A', '#1B263B', '#415A77'],
    icon: 'star',
    premium: true,
  },
];

/* ══════════════════════════════════════
   ThemeModal
   ══════════════════════════════════════ */
const ThemeModal = ({ visible, onClose }) => {
  const { colors, isDark, themeId, setThemeId } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(PREMIUM_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          setIsPremium(!!data.active);
        }
      } catch (e) {}
    })();
  }, [visible]);

  const handleSelect = (theme) => {
    if (theme.premium && !isPremium) {
      Alert.alert(
        t('premiumLockedTitle'),
        t('premiumLockedMsg'),
        [
          { text: t('cancel'), style: 'cancel' },
          { text: t('premiumUpgradeBtn'), style: 'default' },
        ]
      );
      return;
    }
    setThemeId(theme.id);
  };

  const currentTheme = THEMES.find(th => th.id === themeId) || THEMES[0];
  const bgSubtle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';
  const freeThemes = THEMES.filter(th => !th.premium);
  const premThemes = THEMES.filter(th => th.premium);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 10 }]}>

        {/* ── Header ── */}
        <View style={[styles.header, isRTL && styles.rowRTL]}>
          <Text style={[styles.headerTitle, { color: colors.text }, isRTL && [styles.textRTL, arBold]]}>
            {t('themeTitle')}
          </Text>
          <TouchableOpacity
            style={[styles.closeBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' }]}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView bounces={false} showsVerticalScrollIndicator={false}>

          {/* ── Current Theme Preview ── */}
          <LinearGradient
            colors={currentTheme.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.currentCard}
          >
            <Text style={[styles.currentLabel, { color: 'rgba(255,255,255,0.6)' }, isRTL && [styles.textRTL, arSemi]]}>
              {t('themeCurrentLabel')}
            </Text>
            <Text style={[styles.currentName, isRTL && [styles.textRTL, arBold]]}>
              {t(currentTheme.nameKey)}
            </Text>
            <Text style={[styles.currentSub, isRTL && [styles.textRTL, arReg]]}>
              {t(currentTheme.subKey)}
            </Text>
            <View style={[styles.previewRow, isRTL && styles.rowRTL]}>
              {currentTheme.colors.map((c, i) => (
                <View key={i} style={[styles.previewDot, { backgroundColor: c }]} />
              ))}
            </View>
          </LinearGradient>

          {/* ── Free Themes ── */}
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }, isRTL && [styles.textRTL, arSemi]]}>
            {t('themeFreeSection')}
          </Text>

          <View style={styles.grid}>
            {freeThemes.map((theme) => {
              const isActive = themeId === theme.id;
              return (
                <TouchableOpacity
                  key={theme.id}
                  activeOpacity={0.7}
                  onPress={() => handleSelect(theme)}
                  style={[
                    styles.themeCard,
                    {
                      backgroundColor: isActive
                        ? (isDark ? theme.gradient[1] + '20' : theme.gradient[1] + '10')
                        : bgSubtle,
                      borderWidth: isActive ? 1.5 : 0,
                      borderColor: isActive ? theme.gradient[1] + '50' : 'transparent',
                    },
                    isRTL && styles.rowRTL,
                  ]}
                >
                  <LinearGradient
                    colors={theme.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.themePreview}
                  >
                    <Ionicons name={theme.icon} size={20} color="#FFFFFF" />
                  </LinearGradient>
                  <View style={[styles.themeInfo, isRTL && { alignItems: 'flex-end' }]}>
                    <Text style={[styles.themeName, { color: colors.text }, isRTL && [styles.textRTL, arSemi]]}>
                      {t(theme.nameKey)}
                    </Text>
                    <Text style={[styles.themeSub, { color: colors.textSecondary }, isRTL && [styles.textRTL, arReg]]}>
                      {t(theme.subKey)}
                    </Text>
                  </View>
                  {isActive ? (
                    <View style={[styles.selectedBadge, { backgroundColor: theme.gradient[1] }]}>
                      <Text style={[styles.selectedText, isRTL && arBold]}>{t('themeActive')}</Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ── Premium Themes ── */}
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }, isRTL && [styles.textRTL, arSemi]]}>
            {t('themePremiumSection')}
          </Text>

          <View style={styles.grid}>
            {premThemes.map((theme) => {
              const isActive = themeId === theme.id;
              const locked = !isPremium;
              return (
                <TouchableOpacity
                  key={theme.id}
                  activeOpacity={0.7}
                  onPress={() => handleSelect(theme)}
                  style={[
                    styles.themeCard,
                    {
                      backgroundColor: isActive
                        ? (isDark ? theme.gradient[1] + '20' : theme.gradient[1] + '10')
                        : bgSubtle,
                      borderWidth: isActive ? 1.5 : 0,
                      borderColor: isActive ? theme.gradient[1] + '50' : 'transparent',
                      opacity: locked ? 0.7 : 1,
                    },
                    isRTL && styles.rowRTL,
                  ]}
                >
                  <LinearGradient
                    colors={theme.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.themePreview}
                  >
                    <Ionicons name={theme.icon} size={20} color="#FFFFFF" />
                  </LinearGradient>
                  <View style={[styles.themeInfo, isRTL && { alignItems: 'flex-end' }]}>
                    <Text style={[styles.themeName, { color: colors.text }, isRTL && [styles.textRTL, arSemi]]}>
                      {t(theme.nameKey)}
                    </Text>
                    <Text style={[styles.themeSub, { color: colors.textSecondary }, isRTL && [styles.textRTL, arReg]]}>
                      {t(theme.subKey)}
                    </Text>
                  </View>
                  {locked ? (
                    <View style={[styles.lockIcon, { backgroundColor: 'rgba(212,160,23,0.12)' }]}>
                      <Ionicons name="lock-closed" size={14} color="#D4A017" />
                    </View>
                  ) : isActive ? (
                    <View style={[styles.selectedBadge, { backgroundColor: theme.gradient[1] }]}>
                      <Text style={[styles.selectedText, isRTL && arBold]}>{t('themeActive')}</Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>

        </ScrollView>
      </View>
    </Modal>
  );
};

export default ThemeModal;
