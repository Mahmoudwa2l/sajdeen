import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Switch, ScrollView, Alert, Linking, TextInput, Image } from 'react-native';
import { styles } from './ProfileScreen.styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import LanguageToggle from '../../components/LanguageToggle';
import TimeFormatToggle from '../../components/TimeFormatToggle';
import ReciterModal from '../../components/ReciterModal';
import { RECITERS } from '../../components/ReciterModal/ReciterModal';
import FavoritesModal from '../../components/FavoritesModal/FavoritesModal';

import PrayerAlertSheet from '../../components/PrayerAlertSheet';
import useSharedPrayerTimes from '../../utils/PrayerTimesContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSettings, saveSettings } from '../../services/quranStorage';
import { getNotifSettings, saveNotifSettings, scheduleAllNotifications } from '../../services/notificationService';
import appConfig from '../../../app.json';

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
  const [reciterModalOpen, setReciterModalOpen] = useState(false);
  const [favModalOpen, setFavModalOpen] = useState(false);


  const [showTranslit, setShowTranslit] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);

  const [notifSettings, setNotifSettings] = useState(null);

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


        const notifData = await getNotifSettings();
        setNotifSettings(notifData);
      } catch (e) { }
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


  const toggleKhatmaNotif = async (val) => {
    if (!notifSettings) return;
    const updated = { ...notifSettings, khatmaEnabled: val };
    setNotifSettings(updated);
    await saveNotifSettings({ khatmaEnabled: val });
    await scheduleAllNotifications(prayerTimes, updated, i18n.language);
  };

  const toggleAzkarNotif = async (val) => {
    if (!notifSettings) return;
    const updated = { ...notifSettings, azkarEnabled: val };
    setNotifSettings(updated);
    await saveNotifSettings({ azkarEnabled: val });
    await scheduleAllNotifications(prayerTimes, updated, i18n.language);
  };

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <Text style={[styles.title, { color: colors.text }, isRTL && styles.textRTL, isRTL && { letterSpacing: 0 }]}>
          {t('profileTitle')}
        </Text>



        {/* ── Premium Card (Temporarily removed) ── */}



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

          {/* Language */}
          <SettingRow
            icon="globe-outline"
            title={t('language')}
            subtitle={i18n.language.toUpperCase()}
            colors={colors}
            isRTL={isRTL}
            right={<LanguageToggle />}
          />

          {/* Favorites */}
          <SettingRow
            icon="bookmark-outline"
            title={t('favourites', { defaultValue: 'Favorites' })}
            subtitle={t('favouritesSub', { defaultValue: 'Your saved verses and duas' })}
            colors={colors}
            isRTL={isRTL}
            noBorder
            onPress={() => setFavModalOpen(true)}
            right={<Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.textSecondary} />}
          />
        </View>


        {/* ── Quran Settings Section ── */}
        <SectionHeader title={t('quranSettings')} colors={colors} isRTL={isRTL} />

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
            subtitle={t('premiumRecitersSub', { count: RECITERS.length })}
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
                value={notifSettings ? notifSettings.khatmaEnabled : false}
                onValueChange={toggleKhatmaNotif}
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
                value={notifSettings ? notifSettings.azkarEnabled : false}
                onValueChange={toggleAzkarNotif}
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
                <Ionicons name="logo-youtube" size={18} color={colors.primary} />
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
                <Ionicons name="logo-instagram" size={18} color={colors.primary} />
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
                <Ionicons name="logo-twitter" size={18} color={colors.primary} />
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
                <Ionicons name="logo-snapchat" size={18} color={colors.primary} />
              </View>
              <View style={[styles.settingTextBlock, isRTL && { alignItems: 'flex-end' }]}>
                <Text style={[styles.settingTitle, { color: colors.text }, isRTL && { textAlign: 'right' }]}>{t('snapchat')}</Text>
                <Text style={[styles.settingSubtitle, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>@sajdeenapp</Text>
              </View>
            </View>
            <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* ── About & Support Section ── */}
        <SectionHeader title={t('aboutTitle', { defaultValue: 'About & Support' })} colors={colors} isRTL={isRTL} />

        <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow, marginBottom: 40 }]}>
          {/* Contact */}
          <SettingRow
            icon="mail-outline"
            title={t('contactUs', { defaultValue: 'Contact Us' })}
            subtitle="sajdeenapp@gmail.com"
            colors={colors}
            isRTL={isRTL}
            onPress={() => Linking.openURL('mailto:sajdeenapp@gmail.com')}
            right={<Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.textSecondary} />}
          />

          {/* Privacy Policy */}
          <SettingRow
            icon="shield-checkmark-outline"
            title={t('privacyPolicy', { defaultValue: 'Privacy Policy' })}
            colors={colors}
            isRTL={isRTL}
            noBorder
            onPress={() => Linking.openURL('https://docs.google.com/document/d/1RhbjSoNodu7qo3KrAcX8x2RPEv7oPF8C1mX4XhFffFg/edit?usp=sharing')}
            right={<Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.textSecondary} />}
          />
        </View>

        {/* ── App Info ── */}
        <View style={{ alignItems: 'center', marginVertical: 20 }}>
          <Image
            source={require('../../../assets/icon.png')}
            style={{ width: 60, height: 60, borderRadius: 16, marginBottom: 8 }}
            resizeMode="contain"
          />
          <Text style={{ color: colors.textSecondary, fontSize: 13, fontWeight: '500' }}>
            v{appConfig.expo.version}
          </Text>
        </View>

      </ScrollView>

      {/* ── Premium Detail Modal ── */}
      <ReciterModal
        visible={reciterModalOpen}
        onClose={() => setReciterModalOpen(false)}
      />
      <FavoritesModal
        visible={favModalOpen}
        onClose={() => setFavModalOpen(false)}
      />
    </>
  );
};


export default ProfileScreen;
