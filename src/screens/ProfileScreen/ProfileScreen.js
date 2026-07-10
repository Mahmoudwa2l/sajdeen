import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Switch, ScrollView, Alert, Linking } from 'react-native';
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

import { SettingRow, PremiumSettingRow } from '../../components/SettingRow';
import { SectionHeader } from '../../components/SectionHeader';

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


      {/* ── Premium Card (Temporarily removed) ── */}
      {/* <PremiumCard onOpenDetail={() => setPremiumModalOpen(true)} /> */}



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
          noBorder
          right={<TimeFormatToggle />}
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
          title={t('reciterTitle')}
          subtitle={t('premiumRecitersSub')}
          colors={colors}
          isRTL={isRTL}
          noBorder
          onPress={() => setReciterModalOpen(true)}
          right={
            <Ionicons
              name={isRTL ? 'chevron-back' : 'chevron-forward'}
              size={20}
              color={colors.textSecondary}
            />
          }
        />

        {/* Offline Downloads (Temporarily removed)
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
        */}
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

      {/* ── Follow Us Section ── */}
      <SectionHeader title={t('followUs')} colors={colors} isRTL={isRTL} />

      <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
        {/* YouTube */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => Linking.openURL('https://www.youtube.com/@sajdeenapp')}
          style={[
            styles.settingRow,
            { borderBottomWidth: 1, borderBottomColor: colors.divider || 'rgba(120,120,120,0.1)' },
            isRTL && styles.rowRTL,
          ]}
        >
          <View style={[styles.settingLeft, isRTL && styles.rowRTL]}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight || 'rgba(27,158,142,0.12)' }]}> 
              <Ionicons name="logo-youtube" size={18} color="#FF0000" />
            </View>
            <View style={[styles.settingTextBlock, isRTL && { alignItems: 'flex-end' }]}>
              <Text style={[styles.settingTitle, { color: colors.text }, isRTL && { textAlign: 'right' }]}>{t('youtube')}</Text>
              <Text style={[styles.settingSubtitle, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>@sajdeenapp</Text>
            </View>
          </View>
          <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.textSecondary} />
        </TouchableOpacity>

        {/* Instagram */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => Linking.openURL('https://www.instagram.com/sajdeen.app?igsh=ejh5OG02djZqODMx')}
          style={[
            styles.settingRow,
            { borderBottomWidth: 1, borderBottomColor: colors.divider || 'rgba(120,120,120,0.1)' },
            isRTL && styles.rowRTL,
          ]}
        >
          <View style={[styles.settingLeft, isRTL && styles.rowRTL]}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight || 'rgba(27,158,142,0.12)' }]}> 
              <Ionicons name="logo-instagram" size={18} color="#E1306C" />
            </View>
            <View style={[styles.settingTextBlock, isRTL && { alignItems: 'flex-end' }]}>
              <Text style={[styles.settingTitle, { color: colors.text }, isRTL && { textAlign: 'right' }]}>{t('instagram')}</Text>
              <Text style={[styles.settingSubtitle, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>@sajdeen.app</Text>
            </View>
          </View>
          <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.textSecondary} />
        </TouchableOpacity>

        {/* X (Twitter) */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => Linking.openURL('https://x.com/sajdeenapp?s=21')}
          style={[
            styles.settingRow,
            { borderBottomWidth: 1, borderBottomColor: colors.divider || 'rgba(120,120,120,0.1)' },
            isRTL && styles.rowRTL,
          ]}
        >
          <View style={[styles.settingLeft, isRTL && styles.rowRTL]}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight || 'rgba(27,158,142,0.12)' }]}> 
              <Ionicons name="logo-twitter" size={18} color={isDark ? '#FFFFFF' : '#000000'} />
            </View>
            <View style={[styles.settingTextBlock, isRTL && { alignItems: 'flex-end' }]}>
              <Text style={[styles.settingTitle, { color: colors.text }, isRTL && { textAlign: 'right' }]}>X ({t('twitter')})</Text>
              <Text style={[styles.settingSubtitle, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>@sajdeenapp</Text>
            </View>
          </View>
          <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.textSecondary} />
        </TouchableOpacity>

        {/* Snapchat */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => Linking.openURL('https://www.snapchat.com/@sajdeenapp?locale=en_GB%40rg%3Duszzzz&sid=45232f6c001d446d88a6b241d3d11f9a&share_id=XOlfZUvYTzSBiCK8AxlMYg&invite_id=5JF_7xH_')}
          style={[
            styles.settingRow,
            isRTL && styles.rowRTL,
          ]}
        >
          <View style={[styles.settingLeft, isRTL && styles.rowRTL]}>
            <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight || 'rgba(27,158,142,0.12)' }]}> 
              <Ionicons name="logo-snapchat" size={18} color="#F5C518" />
            </View>
            <View style={[styles.settingTextBlock, isRTL && { alignItems: 'flex-end' }]}>
              <Text style={[styles.settingTitle, { color: colors.text }, isRTL && { textAlign: 'right' }]}>{t('snapchat')}</Text>
              <Text style={[styles.settingSubtitle, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>@sajdeenapp</Text>
            </View>
          </View>
          <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.textSecondary} />
        </TouchableOpacity>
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
