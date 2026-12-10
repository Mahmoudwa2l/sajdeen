/**
 * NotificationSettings.js
 * ──────────────────────────────────────────────────────────────
 * Notification preferences panel — styled to match ProfileScreen's
 * card / settingRow / iconCircle / SectionHeader design system.
 * ──────────────────────────────────────────────────────────────
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, Switch, TouchableOpacity,
  ActivityIndicator, Alert,
} from 'react-native';
import { styles } from './NotificationSettings.styles';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../theme/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getNotifSettings,
  saveNotifSettings,
  scheduleAllNotifications,
  requestNotificationPermission,
} from '../../services/notificationService';

const PREMIUM_KEY = '@sajdeen_premium';
const GOLD = '#D4A017';

/* ── Arabic font helpers ── */
const arBold = { fontFamily: 'Cairo_700Bold' };
const arSemi = { fontFamily: 'Cairo_600SemiBold' };
const arReg  = { fontFamily: 'Cairo_400Regular' };

/* ═══════════════════════════════════════════════════════════════
   Sub-components – mirror ProfileScreen SettingRow exactly
═══════════════════════════════════════════════════════════════ */

/** Identical to ProfileScreen SettingRow */
const SettingRow = ({ icon, iconPack, iconColor, title, subtitle, right, colors, isRTL, noBorder }) => {
  const IconPack = iconPack === 'mci' ? MaterialCommunityIcons : Ionicons;
  const iconBg   = iconColor ? iconColor + '1A' : (colors.primaryLight || 'rgba(27,158,142,0.12)');
  const iconFg   = iconColor || colors.primary;
  return (
    <View
      style={[
        styles.settingRow,
        !noBorder && { borderBottomWidth: 1, borderBottomColor: colors.divider || 'rgba(120,120,120,0.08)' },
        isRTL && styles.rowRTL,
      ]}
    >
      <View style={[styles.settingLeft, isRTL && styles.rowRTL]}>
        <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>
          <IconPack name={icon} size={18} color={iconFg} />
        </View>
        <View style={[styles.settingTextBlock, isRTL && { alignItems: 'flex-end' }]}>
          <Text style={[styles.settingTitle, { color: colors.text }, isRTL && [{ textAlign: 'right' }, arSemi]]}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.settingSubtitle, { color: colors.textSecondary }, isRTL && [{ textAlign: 'right' }, arReg]]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {right}
    </View>
  );
};

/** Premium-locked setting row for notification items */
const PremiumNotifRow = ({ icon, iconPack, title, subtitle, colors, isRTL, noBorder, isPremium, onLocked, t }) => {
  const IconPack = iconPack === 'mci' ? MaterialCommunityIcons : Ionicons;
  const locked = !isPremium;

  return (
    <TouchableOpacity
      activeOpacity={locked ? 0.6 : 1}
      onPress={locked ? onLocked : undefined}
      disabled={!locked}
      style={[
        styles.settingRow,
        !noBorder && { borderBottomWidth: 1, borderBottomColor: colors.divider || 'rgba(120,120,120,0.08)' },
        isRTL && styles.rowRTL,
      ]}
    >
      <View style={[styles.settingLeft, isRTL && styles.rowRTL]}>
        <View style={[styles.iconCircle, { backgroundColor: locked ? 'rgba(212,160,23,0.1)' : (colors.primaryLight || 'rgba(27,158,142,0.12)') }]}>
          <IconPack name={icon} size={18} color={locked ? GOLD : colors.primary} style={locked ? { opacity: 0.7 } : null} />
        </View>
        <View style={[styles.settingTextBlock, isRTL && { alignItems: 'flex-end' }]}>
          <View style={[styles.premiumTitleRow, isRTL && styles.rowRTL]}>
            <Text style={[
              styles.settingTitle,
              { color: locked ? colors.textSecondary : colors.text },
              isRTL && [{ textAlign: 'right' }, arSemi],
            ]}>{title}</Text>
            {locked ? (
              <View style={styles.premiumBadge}>
                <Ionicons name="diamond" size={8} color="#FFFFFF" />
                <Text style={styles.premiumBadgeText}>{t('premiumBadge')}</Text>
              </View>
            ) : null}
          </View>
          {subtitle ? (
            <Text style={[styles.settingSubtitle, { color: colors.textSecondary }, isRTL && [{ textAlign: 'right' }, arReg]]}>{subtitle}</Text>
          ) : null}
        </View>
      </View>
      {locked ? (
        <Ionicons name="lock-closed" size={16} color={GOLD} />
      ) : (
        <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.textSecondary} />
      )}
    </TouchableOpacity>
  );
};

/** Inline subsection label — same as ProfileScreen SectionHeader but smaller + indented */
const SubHeader = ({ label, colors, isRTL }) => (
  <Text style={[styles.subHeader, { color: colors.primary }, isRTL && [{ textAlign: 'right' }, arBold]]}>
    {label}
  </Text>
);

/** Permission banner */
const PermBanner = ({ onPress, colors, isRTL, t }) => (
  <TouchableOpacity
    style={[styles.permBanner, { backgroundColor: '#F59E0B18', borderColor: '#F59E0B55' }]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <Ionicons name="warning-outline" size={18} color="#F59E0B" />
    <Text style={[styles.permText, { color: '#92400E' }, isRTL && [{ textAlign: 'right' }, arSemi]]}>
      {t('notifPermTap')}
    </Text>
    <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={16} color="#F59E0B" />
  </TouchableOpacity>
);

/** Prayer chip — pill shaped, primary-filled when active */
const PrayerChip = ({ prayerKey, enabled, label, onToggle, colors, isRTL }) => (
  <TouchableOpacity
    onPress={() => onToggle(prayerKey, !enabled)}
    activeOpacity={0.72}
    style={[
      styles.chip,
      {
        backgroundColor: enabled ? colors.primary : colors.background,
        borderColor:      enabled ? colors.primary : colors.border || 'rgba(120,120,120,0.2)',
      },
    ]}
  >
    <Ionicons
      name={enabled ? 'checkmark-circle' : 'ellipse-outline'}
      size={13}
      color={enabled ? '#FFF' : colors.textSecondary}
      style={{ marginRight: isRTL ? 0 : 4, marginLeft: isRTL ? 4 : 0 }}
    />
    <Text style={[styles.chipText, { color: enabled ? '#FFF' : colors.textSecondary }, isRTL && arSemi]}>
      {label}
    </Text>
  </TouchableOpacity>
);

/** Azan sound selector chip */
const SoundChip = ({ label, selected, onPress, colors, locked, isRTL }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.72}
    style={[
      styles.soundChip,
      {
        backgroundColor: selected ? colors.primary : colors.background,
        borderColor: selected ? colors.primary : colors.border || 'rgba(120,120,120,0.2)',
        opacity: locked ? 0.5 : 1,
      },
    ]}
  >
    {locked ? (
      <Ionicons name="lock-closed" size={10} color={selected ? '#FFF' : GOLD} style={{ marginRight: isRTL ? 0 : 3, marginLeft: isRTL ? 3 : 0 }} />
    ) : null}
    <Text style={[styles.soundChipText, { color: selected ? '#FFF' : colors.textSecondary }, isRTL && arSemi]}>
      {label}
    </Text>
  </TouchableOpacity>
);

/** Min-max time stepper — styled as a row of compact icon buttons */
const TimePicker = ({ hour, minute, onChange, colors, isRTL }) => {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    <View style={[styles.timePicker, { backgroundColor: colors.background, borderColor: colors.border || 'rgba(120,120,120,0.15)' }]}>
      {/* Hour */}
      <TouchableOpacity onPress={() => onChange((hour - 1 + 24) % 24, minute)} style={styles.timeBtn}>
        <Ionicons name="remove" size={16} color={colors.primary} />
      </TouchableOpacity>
      <Text style={[styles.timeDigit, { color: colors.text }]}>{pad(hour)}</Text>
      <TouchableOpacity onPress={() => onChange((hour + 1) % 24, minute)} style={styles.timeBtn}>
        <Ionicons name="add" size={16} color={colors.primary} />
      </TouchableOpacity>

      <Text style={[styles.timeSep, { color: colors.textSecondary }]}>:</Text>

      {/* Minute */}
      <TouchableOpacity onPress={() => onChange(hour, (minute - 5 + 60) % 60)} style={styles.timeBtn}>
        <Ionicons name="remove" size={16} color={colors.primary} />
      </TouchableOpacity>
      <Text style={[styles.timeDigit, { color: colors.text }]}>{pad(minute)}</Text>
      <TouchableOpacity onPress={() => onChange(hour, (minute + 5) % 60)} style={styles.timeBtn}>
        <Ionicons name="add" size={16} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
};

/* ═══════════════════════════════════════════════════════════════
   Main component
═══════════════════════════════════════════════════════════════ */
const NotificationSettings = ({ prayerTimes }) => {
  const { colors } = useTheme();
  const { t, i18n }   = useTranslation();
  const isRTL      = ['ar', 'ur'].includes(i18n.language);
  const lang       = i18n.language;

  const [settings,      setSettings]      = useState(null);
  const [loading,       setLoading]       = useState(true);
  const [hasPermission, setHasPermission] = useState(false);
  const [isPremium,     setIsPremium]     = useState(false);
  const [quranReminder, setQuranReminder] = useState(true);
  const [azkarReminder, setAzkarReminder] = useState(true);

  useEffect(() => {
    (async () => {
      const saved   = await getNotifSettings();
      const granted = await requestNotificationPermission();
      setSettings(saved);
      setHasPermission(granted);
      /* Check premium status */
      try {
        const raw = await AsyncStorage.getItem(PREMIUM_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          setIsPremium(!!data.active);
        }
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const apply = useCallback(async (patch) => {
    const updated = await saveNotifSettings(patch);
    setSettings(updated);
    if (hasPermission && prayerTimes) {
      await scheduleAllNotifications(prayerTimes, updated, lang);
    }
  }, [hasPermission, prayerTimes, lang]);

  const togglePrayer = useCallback(async (key, value) => {
    await apply({ prayers: { [key]: value } });
  }, [apply]);

  const handlePermissionRequest = async () => {
    const granted = await requestNotificationPermission();
    setHasPermission(granted);
    if (!granted) {
      Alert.alert(
        t('notifPermTitle'),
        t('notifPermMsg'),
      );
    }
  };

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

  const handleAzanSelect = async (key, locked) => {
    if (locked && !isPremium) {
      showUpgradePrompt();
      return;
    }
    // Persist the selection and reschedule notifications with new sound
    await apply({ azanSound: key });
  };

  if (loading) {
    return <View style={styles.loader}><ActivityIndicator color={colors.primary} /></View>;
  }

  const PRAYERS = [
    { key: 'fajr',    label: t('fajr') },
    { key: 'dhuhr',   label: t('dhuhr') },
    { key: 'asr',     label: t('asr') },
    { key: 'maghrib', label: t('maghrib') },
    { key: 'isha',    label: t('isha') },
  ];

  const AZAN_SOUNDS = [
    { key: 'default',   label: t('notifAzanDefault'),   locked: false },
    { key: 'makkah',    label: t('notifAzanMakkah'),    locked: false },
    { key: 'madinah',   label: t('notifAzanMadinah'),   locked: false },
    { key: 'alaqsa',    label: t('notifAzanAlAqsa'),    locked: true },
    { key: 'mishary',   label: t('notifAzanMishary'),   locked: true },
    { key: 'nasser',    label: t('notifAzanNasser'),    locked: true },
  ];

  return (
    <View>

      {/* ── Permission warning ── */}
      {!hasPermission && (
        <PermBanner onPress={handlePermissionRequest} colors={colors} isRTL={isRTL} t={t} />
      )}

      {/* ══════════ AZAN ══════════ */}
      <SubHeader label={t('notifAzanSection')} colors={colors} isRTL={isRTL} />

      <SettingRow
        icon="notifications-outline"
        iconColor={colors.primary}
        title={t('notifPrayerAlerts')}
        subtitle={t('notifPrayerAlertsSub')}
        colors={colors}
        isRTL={isRTL}
        right={
          <Switch
            value={settings.prayerEnabled}
            onValueChange={(v) => apply({ prayerEnabled: v })}
            trackColor={{ false: '#CBD5E1', true: colors.primary }}
            thumbColor="#FFF"
            ios_backgroundColor="#CBD5E1"
          />
        }
      />

      {settings.prayerEnabled && (
        <View style={[styles.chipSection, isRTL && { alignItems: 'flex-end' }]}>
          <Text style={[styles.chipHint, { color: colors.textSecondary }, isRTL && [{ textAlign: 'right' }, arReg]]}>
            {t('notifChoosePrayers')}
          </Text>
          <View style={[styles.chipRow, isRTL && { flexDirection: 'row-reverse' }]}>
            {PRAYERS.map((p) => (
              <PrayerChip
                key={p.key}
                prayerKey={p.key}
                enabled={settings.prayers[p.key]}
                label={p.label}
                onToggle={togglePrayer}
                colors={colors}
                isRTL={isRTL}
              />
            ))}
          </View>
        </View>
      )}

      {/* ── Azan Sound Selection ── */}
      <SettingRow
        icon="volume-high-outline"
        iconColor="#8B5CF6"
        title={t('notifAzanSound')}
        subtitle={t('notifAzanSoundSub')}
        colors={colors}
        isRTL={isRTL}
        noBorder
        right={null}
      />

      <View style={[styles.chipSection, { paddingTop: 0 }, isRTL && { alignItems: 'flex-end' }]}>
        <View style={[styles.chipRow, isRTL && { flexDirection: 'row-reverse' }]}>
          {AZAN_SOUNDS.map((s) => (
            <SoundChip
              key={s.key}
              label={s.label}
              selected={(settings.azanSound || 'default') === s.key}
              locked={s.locked && !isPremium}
              onPress={() => handleAzanSelect(s.key, s.locked)}
              colors={colors}
              isRTL={isRTL}
            />
          ))}
        </View>
      </View>

      {/* ── Prayer Reminder Customization ── */}
      <SettingRow
        icon="alarm-outline"
        iconColor="#EC4899"
        title={t('notifPrayerReminder')}
        subtitle={t('notifPrayerReminderSub')}
        colors={colors}
        isRTL={isRTL}
        noBorder
        right={
          <Switch
            value={settings.prayerEnabled}
            onValueChange={(v) => apply({ prayerEnabled: v })}
            trackColor={{ false: '#CBD5E1', true: colors.primary }}
            thumbColor="#FFF"
            ios_backgroundColor="#CBD5E1"
          />
        }
      />

      {/* ══════════ DAILY REMINDERS ══════════ */}
      <SubHeader label={t('notifDailySection')} colors={colors} isRTL={isRTL} />

      {/* Daily Quran Reading Reminder */}
      <SettingRow
        icon="book-outline"
        iconColor="#6366F1"
        title={t('notifQuranReminder')}
        subtitle={t('notifQuranReminderSub')}
        colors={colors}
        isRTL={isRTL}
        right={
          <Switch
            value={quranReminder}
            onValueChange={setQuranReminder}
            trackColor={{ false: '#CBD5E1', true: colors.primary }}
            thumbColor="#FFF"
            ios_backgroundColor="#CBD5E1"
          />
        }
      />

      {/* Morning & Evening Azkar */}
      <SettingRow
        icon="sunny-outline"
        iconColor="#F59E0B"
        title={t('notifAzkarReminder')}
        subtitle={t('notifAzkarReminderSub')}
        colors={colors}
        isRTL={isRTL}
        right={
          <Switch
            value={azkarReminder}
            onValueChange={setAzkarReminder}
            trackColor={{ false: '#CBD5E1', true: colors.primary }}
            thumbColor="#FFF"
            ios_backgroundColor="#CBD5E1"
          />
        }
      />

      {/* ══════════ KHATMA ══════════ */}
      <SubHeader label={t('notifKhatmaSection')} colors={colors} isRTL={isRTL} />

      <SettingRow
        icon="book-outline"
        iconPack="ion"
        iconColor="#6366F1"
        title={t('notifKhatmaReminder')}
        subtitle={t('notifKhatmaReminderSub')}
        colors={colors}
        isRTL={isRTL}
        noBorder={settings.khatmaEnabled}
        right={
          <Switch
            value={settings.khatmaEnabled}
            onValueChange={(v) => apply({ khatmaEnabled: v })}
            trackColor={{ false: '#CBD5E1', true: colors.primary }}
            thumbColor="#FFF"
            ios_backgroundColor="#CBD5E1"
          />
        }
      />

      {settings.khatmaEnabled && (
        <View style={[styles.timeSection, isRTL && { flexDirection: 'row-reverse' }]}>
          <Ionicons name="alarm-outline" size={16} color={colors.textSecondary} />
          <Text style={[styles.timeLabel, { color: colors.textSecondary }, isRTL && arReg]}>
            {t('notifReminderTime')}
          </Text>
          <TimePicker
            hour={settings.khatmaHour}
            minute={settings.khatmaMinute}
            onChange={(h, m) => apply({ khatmaHour: h, khatmaMinute: m })}
            colors={colors}
            isRTL={isRTL}
          />
        </View>
      )}

      {/* ══════════ AL-KAHF ══════════ */}
      <SubHeader label={t('notifKahfSection')} colors={colors} isRTL={isRTL} />

      <SettingRow
        icon="star-outline"
        iconPack="ion"
        iconColor="#F59E0B"
        title={t('notifKahfReminder')}
        subtitle={t('notifKahfReminderSub')}
        colors={colors}
        isRTL={isRTL}
        noBorder={settings.kahfEnabled}
        right={
          <Switch
            value={settings.kahfEnabled}
            onValueChange={(v) => apply({ kahfEnabled: v })}
            trackColor={{ false: '#CBD5E1', true: colors.primary }}
            thumbColor="#FFF"
            ios_backgroundColor="#CBD5E1"
          />
        }
      />

      {settings.kahfEnabled && (
        <View style={[styles.timeSection, isRTL && { flexDirection: 'row-reverse' }]}>
          <Ionicons name="alarm-outline" size={16} color={colors.textSecondary} />
          <Text style={[styles.timeLabel, { color: colors.textSecondary }, isRTL && arReg]}>
            {t('notifReminderTime')}
          </Text>
          <TimePicker
            hour={settings.kahfHour}
            minute={settings.kahfMinute}
            onChange={(h, m) => apply({ kahfHour: h, kahfMinute: m })}
            colors={colors}
            isRTL={isRTL}
          />
        </View>
      )}

      {/* ══════════ PREMIUM SOUND & NOTIFICATION ══════════ */}
      <SubHeader label={t('notifPremiumSection')} colors={colors} isRTL={isRTL} />

      <PremiumNotifRow
        icon="musical-notes-outline"
        title={t('notifPremiumSoundPack')}
        subtitle={t('notifPremiumSoundPackSub')}
        colors={colors}
        isRTL={isRTL}
        isPremium={isPremium}
        onLocked={showUpgradePrompt}
        t={t}
      />

      <PremiumNotifRow
        icon="mic-outline"
        title={t('notifPremiumReciter')}
        subtitle={t('notifPremiumReciterSub')}
        colors={colors}
        isRTL={isRTL}
        isPremium={isPremium}
        onLocked={showUpgradePrompt}
        t={t}
      />

      <PremiumNotifRow
        icon="options-outline"
        title={t('notifPremiumAdvanced')}
        subtitle={t('notifPremiumAdvancedSub')}
        colors={colors}
        isRTL={isRTL}
        noBorder
        isPremium={isPremium}
        onLocked={showUpgradePrompt}
        t={t}
      />

    </View>
  );
};

export default NotificationSettings;
