import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Switch, ScrollView, Alert } from 'react-native';
import { styles } from './ProfileScreen.styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import LanguageToggle from '../../components/LanguageToggle';
import TimeFormatToggle from '../../components/TimeFormatToggle';
import PremiumCard from '../../components/PremiumCard';
import PremiumDetailModal from '../../components/PremiumDetailModal';
import QuranStatsModal from '../../components/QuranStatsModal';
import ReciterModal from '../../components/ReciterModal';
import ThemeModal from '../../components/ThemeModal';
import PrayerAlertSheet from '../../components/PrayerAlertSheet';
import useSharedPrayerTimes from '../../utils/PrayerTimesContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSettings, saveSettings } from '../../services/quranStorage';

const PREMIUM_KEY = '@sajdeen_premium';
const GOLD = '#D4A017';

/* ── Single settings row ── */
const SettingRow = ({ icon, iconPack, title, subtitle, right, colors, isRTL, noBorder }) => {
  const IconPack = iconPack === 'mci' ? MaterialCommunityIcons : Ionicons;
  return (
    <View
      style={[
        styles.settingRow,
        !noBorder && { borderBottomWidth: 1, borderBottomColor: colors.divider || 'rgba(120,120,120,0.1)' },
        isRTL && styles.rowRTL,
      ]}
    >
      <View style={[styles.settingLeft, isRTL && styles.rowRTL]}>
        <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight || 'rgba(27,158,142,0.12)' }]}>
          <IconPack name={icon} size={18} color={colors.primary} />
        </View>
        <View style={[styles.settingTextBlock, isRTL && { alignItems: 'flex-end' }]}>
          <Text style={[styles.settingTitle, { color: colors.text }, isRTL && { textAlign: 'right' }]}>{title}</Text>
          {subtitle ? (
            <Text style={[styles.settingSubtitle, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>{subtitle}</Text>
          ) : null}
        </View>
      </View>
      {right}
    </View>
  );
};

/* ── Premium-gated setting row ── */
const PremiumSettingRow = ({ icon, iconPack, title, subtitle, colors, isRTL, noBorder, isPremium, onLocked, t }) => {
  const IconPack = iconPack === 'mci' ? MaterialCommunityIcons : Ionicons;
  const locked = !isPremium;

  const handlePress = () => {
    if (locked) onLocked();
  };

  return (
    <TouchableOpacity
      activeOpacity={locked ? 0.6 : 1}
      onPress={handlePress}
      disabled={!locked}
      style={[
        styles.settingRow,
        !noBorder && { borderBottomWidth: 1, borderBottomColor: colors.divider || 'rgba(120,120,120,0.1)' },
        isRTL && styles.rowRTL,
      ]}
    >
      <View style={[styles.settingLeft, isRTL && styles.rowRTL]}>
        <View style={[
          styles.iconCircle,
          { backgroundColor: locked ? 'rgba(212,160,23,0.1)' : (colors.primaryLight || 'rgba(27,158,142,0.12)') },
        ]}>
          <IconPack name={icon} size={18} color={locked ? GOLD : colors.primary} style={locked ? { opacity: 0.7 } : null} />
        </View>
        <View style={[styles.settingTextBlock, isRTL && { alignItems: 'flex-end' }]}>
          <View style={[styles.premiumTitleRow, isRTL && styles.rowRTL]}>
            <Text style={[
              styles.settingTitle,
              { color: locked ? colors.textSecondary : colors.text },
              isRTL && { textAlign: 'right' },
            ]}>{title}</Text>
            {locked ? (
              <View style={styles.premiumBadge}>
                <Ionicons name="diamond" size={8} color="#FFFFFF" />
                <Text style={styles.premiumBadgeText}>{t('premiumBadge')}</Text>
              </View>
            ) : null}
          </View>
          {subtitle ? (
            <Text style={[styles.settingSubtitle, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>{subtitle}</Text>
          ) : null}
        </View>
      </View>

      {/* Right side: lock or chevron */}
      {locked ? (
        <Ionicons name="lock-closed" size={16} color={GOLD} />
      ) : (
        <Ionicons
          name={isRTL ? 'chevron-back' : 'chevron-forward'}
          size={20}
          color={colors.textSecondary}
        />
      )}
    </TouchableOpacity>
  );
};

/* ── Section header ── */
const SectionHeader = ({ title, colors, isRTL }) => (
  <Text style={[styles.sectionHeader, { color: colors.primary }, isRTL && styles.textRTL]}>
    {title}
  </Text>
);

const ProfileScreen = () => {
  const { colors, isDark, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const { prayerTimes, locationName, loading: locationLoading } = useSharedPrayerTimes();

  const [isPremium, setIsPremium] = useState(false);
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);
  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const [reciterModalOpen, setReciterModalOpen] = useState(false);
  const [themeModalOpen, setThemeModalOpen] = useState(false);

  const [showTranslit, setShowTranslit] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);

  const toggleTranslit = async (val) => {
    setShowTranslit(val);
    await saveSettings({ showTransliteration: val });
  };

  const toggleTranslation = async (val) => {
    setShowTranslation(val);
    await saveSettings({ showTranslation: val });
  };

  /* Check premium status on mount (no polling needed) */
  useEffect(() => {
    const check = async () => {
      try {
        const raw = await AsyncStorage.getItem(PREMIUM_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          setIsPremium(!!data.active);
        }

        const s = await getSettings();
        setShowTranslit(s.showTransliteration ?? true);
        setShowTranslation(s.showTranslation ?? true);
      } catch (e) {}
    };
    check();
  }, []);

  /* Show upgrade prompt when tapping a locked feature */
  const showUpgradePrompt = () => {
    Alert.alert(
      t('premiumLockedTitle'),
      t('premiumLockedMsg'),
      [
        { text: t('cancel'), style: 'cancel' },
        { text: t('premiumUpgradeBtn'), style: 'default' },
      ]
    );
  };

  return (
    <>
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Title */}
      <Text style={[styles.title, { color: colors.text }, isRTL && styles.textRTL]}>
        {t('profileTitle')}
      </Text>

      {/* ── Profile Card ── */}
      <View style={[styles.profileCard, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
        <View style={[styles.profileRow, isRTL && styles.rowRTL]}>
          {/* Avatar */}
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Ionicons name="person" size={28} color="#FFFFFF" />
          </View>
          {/* Info */}
          <View style={[styles.profileInfo, isRTL && { alignItems: 'flex-end' }]}>
            <Text style={[styles.profileName, { color: colors.text }]}>{t('profileUser')}</Text>
            <View style={[styles.locationRow, isRTL && styles.rowRTL]}>
              <View style={[styles.locationDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.locationLabel, { color: colors.primary }, isRTL && { textAlign: 'right' }]}>
                {locationLoading ? t('profileLocating') : (locationName || t('profileNoLocation'))}
              </Text>
              <Ionicons name="location-outline" size={14} color={colors.primary} />
            </View>
          </View>
          {/* Edit button */}
          <TouchableOpacity
            style={[styles.editBtn, { backgroundColor: colors.primaryLight || 'rgba(27,158,142,0.12)' }]}
            activeOpacity={0.7}
          >
            <Ionicons name="create-outline" size={18} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>


      {/* ── Premium Card (directly under profile) ── */}
      <PremiumCard onOpenDetail={() => setPremiumModalOpen(true)} />

      {/* ── Quran Analytics ── */}
      <SectionHeader title={t('statsSection')} colors={colors} isRTL={isRTL} />
      <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setStatsModalOpen(true)}
          style={[
            styles.settingRow,
            isRTL && styles.rowRTL,
          ]}
        >
          <View style={[styles.settingLeft, isRTL && styles.rowRTL]}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(27,158,142,0.12)' }]}>
              <Ionicons name="stats-chart" size={18} color={colors.primary} />
            </View>
            <View style={[styles.settingTextBlock, isRTL && { alignItems: 'flex-end' }]}>
              <Text style={[styles.settingTitle, { color: colors.text }, isRTL && { textAlign: 'right' }]}>
                {t('statsTitle')}
              </Text>
              <Text style={[styles.settingSubtitle, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>
                {t('statsModalSubtitle')}
              </Text>
            </View>
          </View>
          <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* ── General Section ── */}
      <SectionHeader title={t('general')} colors={colors} isRTL={isRTL} />

      <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
        {/* Dark Theme */}
        <SettingRow
          icon="moon-outline"
          title={t('darkMode')}
          subtitle={t('switchToDark')}
          colors={colors}
          isRTL={isRTL}
          right={
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: '#E0E0E0', true: colors.primary }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="#E0E0E0"
            />
          }
        />

        {/* Time Format */}
        <SettingRow
          icon="time-outline"
          title={t('timeFormat')}
          subtitle={t('timeFormatSub')}
          colors={colors}
          isRTL={isRTL}
          right={<TimeFormatToggle />}
        />

        {/* Premium Themes */}
        <SettingRow
          icon="color-wand-outline"
          title={t('premiumThemes')}
          subtitle={t('premiumThemesSub')}
          colors={colors}
          isRTL={isRTL}
          noBorder
          right={
            <TouchableOpacity
              onPress={() => setThemeModalOpen(true)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isRTL ? 'chevron-back' : 'chevron-forward'}
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          }
        />
      </View>

      {/* ── Language Section ── */}
      <SectionHeader title={t('language')} colors={colors} isRTL={isRTL} />

      <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
        <SettingRow
          icon="language-outline"
          title={t('language')}
          subtitle={i18n.language.toUpperCase()}
          colors={colors}
          isRTL={isRTL}
          noBorder
          right={<LanguageToggle />}
        />
      </View>

      {/* ── Prayer Setting Section ── */}
      <SectionHeader title={t('prayerSetting')} colors={colors} isRTL={isRTL} />

      <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
        {/* Show Latin Letters */}
        <SettingRow
          icon="format-letter-case"
          iconPack="mci"
          title={t('showLatinLetters')}
          subtitle={t('description')}
          colors={colors}
          isRTL={isRTL}
          right={
            <Switch
              value={showTranslit}
              onValueChange={toggleTranslit}
              trackColor={{ false: '#E0E0E0', true: colors.primary }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="#E0E0E0"
            />
          }
        />

        {/* Show Translation */}
        <SettingRow
          icon="swap-horizontal-outline"
          title={t('showTranslation')}
          subtitle={i18n.language.toUpperCase()}
          colors={colors}
          isRTL={isRTL}
          right={
            <Switch
              value={showTranslation}
              onValueChange={toggleTranslation}
              trackColor={{ false: '#E0E0E0', true: colors.primary }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="#E0E0E0"
            />
          }
        />

        {/* Reciters */}
        <SettingRow
          icon="mic-outline"
          title={t('premiumReciters')}
          subtitle={t('premiumRecitersSub')}
          colors={colors}
          isRTL={isRTL}
          right={
            <TouchableOpacity
              onPress={() => setReciterModalOpen(true)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isRTL ? 'chevron-back' : 'chevron-forward'}
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          }
        />

        {/* Offline Downloads — Premium gated */}
        <PremiumSettingRow
          icon="download-outline"
          title={t('premiumOffline')}
          subtitle={t('premiumOfflineSub')}
          colors={colors}
          isRTL={isRTL}
          noBorder
          isPremium={isPremium}
          onLocked={showUpgradePrompt}
          t={t}
        />
      </View>

      {/* ── Notifications Section ── */}
      <SectionHeader
        title={t('notificationsTitle')}
        colors={colors}
        isRTL={isRTL}
      />

      <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
        {/* Prayer Alerts — opens overlay sheet */}
        <SettingRow
          icon="notifications-outline"
          title={t('notifPrayerAlerts')}
          subtitle={t('notifPrayerAlertsSub')}
          colors={colors}
          isRTL={isRTL}
          right={<PrayerAlertSheet />}
        />

        {/* Quran daily reminder */}
        <SettingRow
          icon="book-outline"
          title={t('notifQuranReminder')}
          subtitle={t('notifQuranReminderSub')}
          colors={colors}
          isRTL={isRTL}
          right={
            <Switch
              value={true}
              trackColor={{ false: '#E0E0E0', true: colors.primary }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="#E0E0E0"
            />
          }
        />

        {/* Azkar reminder */}
        <SettingRow
          icon="sunny-outline"
          title={t('notifAzkarReminder')}
          subtitle={t('notifAzkarReminderSub')}
          colors={colors}
          isRTL={isRTL}
          noBorder
          right={
            <Switch
              value={true}
              trackColor={{ false: '#E0E0E0', true: colors.primary }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="#E0E0E0"
            />
          }
        />
      </View>

    </ScrollView>

      {/* ── Premium Detail Modal ── */}
      <PremiumDetailModal
        visible={premiumModalOpen}
        onClose={() => setPremiumModalOpen(false)}
      />
      <QuranStatsModal
        visible={statsModalOpen}
        onClose={() => setStatsModalOpen(false)}
      />
      <ReciterModal
        visible={reciterModalOpen}
        onClose={() => setReciterModalOpen(false)}
      />
      <ThemeModal
        visible={themeModalOpen}
        onClose={() => setThemeModalOpen(false)}
      />
  </>
  );
};


export default ProfileScreen;
