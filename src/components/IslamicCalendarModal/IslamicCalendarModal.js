import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  StatusBar, Animated, Dimensions, TouchableWithoutFeedback
} from 'react-native';
import { PanGestureHandler, State, ScrollView as GHScrollView, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles } from './IslamicCalendarModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../utils/formatUtils';
import { ISLAMIC_STORIES } from '../../data/islamicEventsStories';
import { toHijri, HIJRI_MONTHS } from '../../utils/hijriUtils';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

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
  const { colors, isDark } = useTheme();
  const { i18n, t } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  const today = new Date();
  const hijri = toHijri(today);
  const currentMonth = HIJRI_MONTHS[hijri.month - 1] || HIJRI_MONTHS[0];
  const events = MONTH_EVENTS[hijri.month] || [];
  const todayStory = ISLAMIC_STORIES[hijri.month]?.[hijri.day];

  const [activeTab, setActiveTab] = useState('today');

  const gregorianStr = today.toLocaleDateString(
    ['ar', 'ur'].includes(i18n.language) ? 'ar-EG' : 'en-GB',
    { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
  );

  /* ── Sheet animation state ── */
  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const isDismissing = useRef(false);
  const scrollOffsetY = useRef(0);
  const [isAtTop, setIsAtTop] = useState(true);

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
  }, [visible]);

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
    ]).start(() => onClose());
  }, [onClose]);

  const onGestureEvent = (e) => {
    const { translationY } = e.nativeEvent;
    if (translationY > 0) {
      panY.setValue(translationY);
    }
  };

  const onHandlerStateChange = (e) => {
    if (e.nativeEvent.oldState === State.ACTIVE) {
      const { translationY, velocityY } = e.nativeEvent;
      if (translationY > DISMISS_THRESHOLD || velocityY > 800) {
        dismissSheet();
      } else {
        Animated.spring(panY, {
          toValue: 0,
          damping: 28,
          stiffness: 300,
          mass: 1,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  const onScroll = (e) => {
    scrollOffsetY.current = e.nativeEvent.contentOffset.y;
    if (scrollOffsetY.current <= 0 && !isAtTop) setIsAtTop(true);
    else if (scrollOffsetY.current > 0 && isAtTop) setIsAtTop(false);
  };

  return (
    <Modal visible={visible} transparent={true} animationType="none" onRequestClose={dismissSheet}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <TouchableWithoutFeedback onPress={dismissSheet}>
          <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]} />
        </TouchableWithoutFeedback>

        <PanGestureHandler
          onGestureEvent={isAtTop ? onGestureEvent : undefined}
          onHandlerStateChange={isAtTop ? onHandlerStateChange : undefined}
          activeOffsetY={[-10, 10]}
          failOffsetY={[-1000, 1000]}
        >
          <Animated.View style={[styles.sheetContainer, { top: Math.max(insets.top + 10, 48), backgroundColor: colors.background, transform: [{ translateY: panY }] }]}>
            
            <LinearGradient
              colors={['#6366F1', '#8B5CF6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.hero}
            >
              <View style={styles.decCircle1} />
              <View style={styles.decCircle2} />

              {/* Handle */}
              <View style={styles.dragHandleContainer}>
                <View style={styles.dragHandle} />
              </View>

              <View style={styles.heroCenter}>
                <View style={[styles.heroRow, isRTL && { flexDirection: 'row-reverse' }]}>
                  <View style={styles.heroDateBox}>
                    <Text style={styles.hijriDay}>{formatNumber(hijri.day, isRTL)}</Text>
                  </View>
                  <View style={[styles.heroDateInfo, isRTL && { alignItems: 'flex-end' }]}>
                    <Text style={styles.hijriMonth}>
                      {isRTL ? currentMonth.ar : currentMonth.en}
                    </Text>
                    <Text style={styles.hijriYear}>{formatNumber(hijri.year, isRTL) + (isRTL ? ' هـ' : ' AH')}</Text>
                  </View>
                </View>
                <Text style={styles.gregorianStr} numberOfLines={1}>{gregorianStr}</Text>
              </View>

              {/* Tabs */}
              <View style={[styles.tabs, { backgroundColor: 'rgba(0,0,0,0.2)' }, isRTL && { flexDirection: 'row-reverse' }]}>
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

            <GHScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
              onScroll={onScroll}
              scrollEventThrottle={16}
              bounces={false}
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
                      {isRTL ? currentMonth.ar : (currentMonth.ar + '  •  ' + currentMonth.en)}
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
                        isRTL && styles.rowRTL,
                        { backgroundColor: isCurrent ? '#6366F1' : colors.surface },
                      ]}>
                        <View style={[styles.monthNum, {
                          backgroundColor: isCurrent ? 'rgba(255,255,255,0.2)' : colors.primaryLight,
                        }]}>
                          <Text style={[styles.monthNumText, { color: isCurrent ? '#FFF' : '#6366F1' }]}>
                            {formatNumber(i + 1, isRTL)}
                          </Text>
                        </View>
                        <View style={[styles.monthInfo, isRTL && { alignItems: 'flex-end' }]}>
                          <Text style={[styles.monthNameEn, { color: isCurrent ? '#FFF' : colors.text }]}>
                            {isRTL ? m.ar : m.en}
                          </Text>
                          {!isRTL && (
                            <Text style={[styles.monthNameAr, { color: isCurrent ? 'rgba(255,255,255,0.75)' : colors.textSecondary }]}>
                              {m.ar}
                            </Text>
                          )}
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
            </GHScrollView>
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default IslamicCalendarModal;
