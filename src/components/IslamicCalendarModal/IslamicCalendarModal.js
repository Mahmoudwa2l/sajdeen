import React, { useState } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  StatusBar, ScrollView,
} from 'react-native';
import { styles } from './IslamicCalendarModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../utils/formatUtils';
import { ISLAMIC_STORIES } from '../../data/islamicEventsStories';

/* ── Gregorian → Hijri conversion ── */
const toHijri = (date) => {
  const gY = date.getFullYear();
  const gM = date.getMonth() + 1;
  const gD = date.getDate();

  const jd =
    Math.floor((1461 * (gY + 4800 + Math.floor((gM - 14) / 12))) / 4) +
    Math.floor((367 * (gM - 2 - 12 * Math.floor((gM - 14) / 12))) / 12) -
    Math.floor((3 * Math.floor((gY + 4900 + Math.floor((gM - 14) / 12)) / 100)) / 4) +
    gD - 32075;

  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;

  const hMonth = Math.floor((24 * l3) / 709);
  const hDay = l3 - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;

  return { year: hYear, month: hMonth, day: hDay };
};

const HIJRI_MONTHS = [
  { en: 'Muharram',    ar: 'مُحَرَّم',    id: 'muharram' },
  { en: "Safar",       ar: 'صَفَر',        id: 'safar' },
  { en: 'Rabi al-Awwal', ar: 'رَبِيعُ الأَوَّل', id: 'rabi1' },
  { en: 'Rabi al-Thani', ar: 'رَبِيعُ الثَّانِي', id: 'rabi2' },
  { en: 'Jumada al-Awwal', ar: 'جُمَادَى الأُولَى', id: 'jumada1' },
  { en: 'Jumada al-Thani', ar: 'جُمَادَى الآخِرَة', id: 'jumada2' },
  { en: 'Rajab',       ar: 'رَجَب',        id: 'rajab' },
  { en: "Sha'ban",     ar: 'شَعْبَان',     id: 'shaban' },
  { en: 'Ramadan',     ar: 'رَمَضَان',     id: 'ramadan' },
  { en: 'Shawwal',     ar: 'شَوَّال',      id: 'shawwal' },
  { en: "Dhu al-Qa'dah", ar: 'ذُو الْقَعْدَة', id: 'dhulqada' },
  { en: 'Dhu al-Hijjah', ar: 'ذُو الْحِجَّة', id: 'dhulhijjah' },
];

const MONTH_EVENTS = {
  1:  [{ day: 1,  en: 'Islamic New Year', ar: 'رأس السنة الهجرية' }, { day: 10, en: 'Day of Ashura', ar: 'يوم عاشوراء' }],
  3:  [{ day: 12, en: 'Mawlid an-Nabawi', ar: 'المولد النبوي الشريف' }],
  7:  [{ day: 27, en: 'Laylat al-Mi\'raj', ar: 'ليلة المعراج' }],
  8:  [{ day: 15, en: 'Laylat al-Bara\'ah', ar: 'ليلة البراءة' }],
  9:  [{ day: 1,  en: 'Ramadan Begins', ar: 'بداية رمضان' }, { day: 27, en: 'Laylat al-Qadr (likely)', ar: 'ليلة القدر (المرجّحة)' }],
  10: [{ day: 1,  en: 'Eid al-Fitr', ar: 'عيد الفطر' }],
  12: [{ day: 9,  en: 'Day of Arafah', ar: 'يوم عرفة' }, { day: 10, en: 'Eid al-Adha', ar: 'عيد الأضحى' }],
};

const IslamicCalendarModal = ({ visible, onClose }) => {
  const { colors } = useTheme();
  const { i18n, t } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  const today = new Date();
  const hijri = toHijri(today);
  const currentMonth = HIJRI_MONTHS[hijri.month - 1] || HIJRI_MONTHS[0];
  const events = MONTH_EVENTS[hijri.month] || [];
  const todayStory = ISLAMIC_STORIES[hijri.month]?.[hijri.day];

  const [activeTab, setActiveTab] = useState('today'); // 'today' | 'months'

  const gregorianStr = today.toLocaleDateString(
    ['ar', 'ur'].includes(i18n.language) ? 'ar-EG' : 'en-GB',
    { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
  );

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />

        {/* Header */}
        <LinearGradient
          colors={['#6366F1', '#8B5CF6', '#A855F7']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: insets.top + 16 }]}
        >
          <View style={styles.decCircle1} />
          <View style={styles.decCircle2} />

          <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
            <Ionicons name="chevron-down" size={22} color="#FFF" />
          </TouchableOpacity>

          <View style={styles.heroCenter}>
            <Text style={styles.hijriDay}>{formatNumber(hijri.day, isRTL)}</Text>
            <Text style={styles.hijriMonth}>
              {isRTL ? currentMonth.ar : currentMonth.en}
            </Text>
            <Text style={styles.hijriYear}>{formatNumber(hijri.year, isRTL) + ' AH'}</Text>
            <View style={[styles.divider, { backgroundColor: 'rgba(255,255,255,0.25)' }]} />
            <Text style={styles.gregorianStr} numberOfLines={2}>{gregorianStr}</Text>
          </View>

          {/* Tabs */}
          <View style={[styles.tabs, { backgroundColor: 'rgba(0,0,0,0.2)' }]}>
            {[
              { key: 'today', label: t('thisMonth') },
              { key: 'months', label: t('allMonths') },
            ].map((tab) => (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, activeTab === tab.key && styles.tabActive]}
                onPress={() => setActiveTab(tab.key)}
                activeOpacity={0.8}
              >
                <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </LinearGradient>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        >
          {activeTab === 'today' ? (
            <>
              {/* Current month info */}
              <View style={[styles.card, { backgroundColor: colors.surface }]}>
                <View style={[styles.cardHeader, isRTL && styles.rowRTL]}>
                  <MaterialCommunityIcons name="calendar-month" size={20} color="#6366F1" />
                  <Text style={[styles.cardTitle, { color: colors.text }]}>
                    {t('aboutThisMonth')}
                  </Text>
                </View>
                <Text style={[styles.cardMonthName, { color: '#6366F1' }]}>
                  {currentMonth.ar + '  •  ' + currentMonth.en}
                </Text>
                <Text style={[styles.cardBody, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
                  {t(`month_info_${currentMonth.id}`)}
                </Text>
              </View>

              {/* Today in History */}
              {todayStory && (
                <View style={[styles.card, { backgroundColor: colors.surface }]}>
                  <View style={[styles.cardHeader, isRTL && styles.rowRTL]}>
                    <MaterialCommunityIcons name="history" size={20} color="#10B981" />
                    <Text style={[styles.cardTitle, { color: colors.text }]}>
                      {t('todayInHistory')}
                    </Text>
                  </View>
                  <Text style={[styles.cardMonthName, { color: '#10B981', textAlign: isRTL ? 'right' : 'left' }]}>
                    {isRTL ? todayStory.title.ar : todayStory.title.en}
                  </Text>
                  <Text style={[styles.cardBody, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
                    {isRTL ? todayStory.story.ar : todayStory.story.en}
                  </Text>
                </View>
              )}

              {/* Events this month */}
              {events.length > 0 ? (
                <View style={[styles.card, { backgroundColor: colors.surface }]}>
                  <View style={[styles.cardHeader, isRTL && styles.rowRTL]}>
                    <Ionicons name="star-outline" size={20} color="#F59E0B" />
                    <Text style={[styles.cardTitle, { color: colors.text }]}>
                      {t('keyDates')}
                    </Text>
                  </View>
                  {events.map((ev, i) => (
                    <View key={i} style={[styles.eventRow, isRTL && styles.rowRTL, { borderTopColor: colors.border }]}>
                      <View style={[styles.eventDay, { backgroundColor: '#6366F1' }]}>
                        <Text style={styles.eventDayText}>{String(ev.day)}</Text>
                      </View>
                      <Text style={[styles.eventName, { color: colors.text }]}>
                        {isRTL ? ev.ar : ev.en}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}

              {events.length === 0 ? (
                <View style={[styles.card, { backgroundColor: colors.surface }]}>
                  <MaterialCommunityIcons name="calendar-check" size={32} color={colors.textSecondary} style={{ alignSelf: 'center', marginBottom: 8 }} />
                  <Text style={[styles.cardBody, { color: colors.textSecondary, textAlign: 'center' }]}>
                    {t('noMajorEvents')}
                  </Text>
                </View>
              ) : null}
            </>
          ) : (
            /* All months list */
            <View style={styles.monthsList}>
              {HIJRI_MONTHS.map((m, i) => {
                const isCurrent = i + 1 === hijri.month;
                return (
                  <View key={i} style={[
                    styles.monthRow,
                    { backgroundColor: isCurrent ? '#6366F1' : colors.surface },
                  ]}>
                    <View style={[styles.monthNum, {
                      backgroundColor: isCurrent ? 'rgba(255,255,255,0.2)' : colors.primaryLight,
                    }]}>
                      <Text style={[styles.monthNumText, { color: isCurrent ? '#FFF' : '#6366F1' }]}>
                        {String(i + 1)}
                      </Text>
                    </View>
                    <View style={styles.monthInfo}>
                      <Text style={[styles.monthNameEn, { color: isCurrent ? '#FFF' : colors.text }]}>
                        {m.en}
                      </Text>
                      <Text style={[styles.monthNameAr, { color: isCurrent ? 'rgba(255,255,255,0.75)' : colors.textSecondary }]}>
                        {m.ar}
                      </Text>
                    </View>
                    {isCurrent && (
                      <View style={styles.currentBadge}>
                        <Text style={styles.currentBadgeText}>
                          {t('now')}
                        </Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
};


export default IslamicCalendarModal;
