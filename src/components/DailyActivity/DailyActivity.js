import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, Modal,
  TextInput, Alert, Switch, Dimensions, Animated, TouchableWithoutFeedback, AppState
} from 'react-native';
import { PanGestureHandler, State, ScrollView as GHScrollView, GestureHandlerRootView } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { styles, modalStyles } from './DailyActivity.styles';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../utils/formatUtils';

const STORAGE_KEY = '@sajdeen_daily_activities';
const LAST_RESET_KEY = '@sajdeen_activity_last_reset';

const getDateKey = (date = new Date()) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

const DEFAULT_ACTIVITIES = [
  { id: '1', labelKey: 'activity_alms',   goal: 1, done: 0, icon: 'heart-outline' },
  { id: '2', labelKey: 'activity_recite', goal: 1, done: 0, icon: 'book-outline' },
  { id: '3', labelKey: 'activity_dhikr',  goal: 1, done: 0, icon: 'sparkles-outline' },
  { id: '4', labelKey: 'activity_dua',    goal: 1, done: 0, icon: 'hand-left-outline' },
];

const ICON_OPTIONS = [
  'heart-outline', 'book-outline', 'sparkles-outline', 'hand-left-outline',
  'water-outline', 'walk-outline', 'nutrition-outline', 'moon-outline',
  'sunny-outline', 'medal-outline', 'people-outline', 'cash-outline',
  'gift-outline', 'leaf-outline', 'pulse-outline', 'megaphone-outline',
];

/* ─────────────────────────────────────
   Add / Edit Activity Modal
   ───────────────────────────────────── */
const ActivityModal = ({ visible, onClose, onSave, onDelete, editItem, colors, isRTL, t }) => {
  const [label, setLabel] = useState('');
  const [labelAr, setLabelAr] = useState('');
  const [goal, setGoal] = useState('10');
  const [icon, setIcon] = useState('heart-outline');
  const [remindEnabled, setRemindEnabled] = useState(false);
  const [remindHour, setRemindHour] = useState(9);
  const [remindMinute, setRemindMinute] = useState(0);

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
    }

    if (editItem) {
      setLabel(editItem.label);
      setLabelAr(editItem.labelAr || '');
      setGoal(String(editItem.goal));
      setIcon(editItem.icon);
      setRemindEnabled(!!editItem.remindEnabled);
      setRemindHour(editItem.remindHour ?? 9);
      setRemindMinute(editItem.remindMinute ?? 0);
    } else {
      setLabel('');
      setLabelAr('');
      setGoal('1');
      setIcon('heart-outline');
      setRemindEnabled(false);
      setRemindHour(9);
      setRemindMinute(0);
    }
  }, [editItem, visible]);

  const handleSave = () => {
    if (!label.trim()) return;
    onSave({
      id: editItem?.id || Date.now().toString(),
      label: label.trim(),
      labelAr: labelAr.trim(),
      goal: 1, // Simplified for log style
      done: editItem?.done || 0,
      icon,
      remindEnabled,
      remindHour,
      remindMinute,
    });
    dismissSheet();
  };

  const pad = (n) => String(n).padStart(2, '0');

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

  const dismissRef = useRef(dismissSheet);
  dismissRef.current = dismissSheet;
  
  // ── Gesture Handler ──
  const panOffset = useRef(0);
  const isDraggingSheet = useRef(false);

  const onGestureEvent = (e) => {
    const { translationY } = e.nativeEvent;
    if (scrollOffsetY.current <= 0) {
      if (!isDraggingSheet.current && translationY > 0) {
        isDraggingSheet.current = true;
        panOffset.current = translationY;
      }
      if (isDraggingSheet.current) {
        const actualY = translationY - panOffset.current;
        if (actualY > 0) {
          panY.setValue(actualY);
        }
      }
    } else {
      isDraggingSheet.current = false;
      panOffset.current = 0;
    }
  };

  const onHandlerStateChange = (e) => {
    if (e.nativeEvent.oldState === State.ACTIVE) {
      const { translationY, velocityY } = e.nativeEvent;
      
      if (!isDraggingSheet.current) {
        return;
      }

      const actualY = translationY - panOffset.current;
      isDraggingSheet.current = false;
      panOffset.current = 0;

      if (actualY > DISMISS_THRESHOLD || (actualY > 20 && velocityY > 500)) {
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
    outputRange: [16, 24],
    extrapolate: 'clamp',
  });
  const backdropDragOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const backdropOpacity = Animated.multiply(backdropAnim, backdropDragOpacity);
  const shadowOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT * 0.4],
    outputRange: [0.25, 0.05],
    extrapolate: 'clamp',
  });

  return (
    <Modal visible={visible} transparent={true} animationType="none" statusBarTranslucent={true} onRequestClose={dismissSheet}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Animated.View style={[modalStyles.overlay, { opacity: backdropOpacity }]}>
          <TouchableWithoutFeedback onPress={dismissSheet}>
            <View style={{ flex: 1 }} />
          </TouchableWithoutFeedback>
        </Animated.View>

        <PanGestureHandler
          ref={panRef}
          simultaneousHandlers={scrollRef}
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={onHandlerStateChange}
          activeOffsetY={[-1000, 10]}
        >
          <Animated.View
            style={[
              modalStyles.sheet,
              {
                backgroundColor: colors.surface,
                opacity: sheetOpacity,
                transform: [{ translateY: panY }, { scale: sheetScale }],
                borderTopLeftRadius: borderRadius,
                borderTopRightRadius: borderRadius,
                shadowOpacity: shadowOpacity,
                shadowRadius: 20,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -4 },
              },
            ]}
          >
            <GHScrollView
              ref={scrollRef}
              simultaneousHandlers={panRef}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
              bounces={false}
              overScrollMode="never"
              onScroll={(e) => { 
                const y = e.nativeEvent.contentOffset.y;
                scrollOffsetY.current = y; 
                if (y <= 3 && !isAtTop) setIsAtTop(true);
                else if (y > 3 && isAtTop) setIsAtTop(false);
              }}
              scrollEventThrottle={16}
            >
              <View style={modalStyles.handle} />
            <Text style={[modalStyles.title, { color: colors.text }]}>
              {editItem ? t('editActivity') : t('addActivity')}
            </Text>

            {/* Name EN */}
            <Text style={[modalStyles.fieldLabel, { color: colors.textSecondary }, isRTL && modalStyles.fieldLabelRTL]}>
              {t('nameEn')}
            </Text>
            <TextInput
              style={[modalStyles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border, textAlign: isRTL ? 'right' : 'left' }]}
              value={label}
              onChangeText={setLabel}
              placeholder="e.g. Dhikr"
              placeholderTextColor={colors.textSecondary}
            />

            {/* Name AR */}
            <Text style={[modalStyles.fieldLabel, { color: colors.textSecondary }, isRTL && modalStyles.fieldLabelRTL]}>
              {t('nameAr')}
            </Text>
            <TextInput
              style={[modalStyles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border, textAlign: isRTL ? 'right' : 'left' }]}
              value={labelAr}
              onChangeText={setLabelAr}
              placeholder="Dhikr / الذكر"
              placeholderTextColor={colors.textSecondary}
            />

            {/* Compact Notification Section */}
            <View style={[modalStyles.compactSection, { borderColor: colors.border }]}>
              <View style={[modalStyles.notifHeader, isRTL && modalStyles.rowRTL]}>
                <View style={[modalStyles.iconCircleSmall, { backgroundColor: colors.primary + '15' }]}>
                  <Ionicons name="notifications" size={16} color={colors.primary} />
                </View>
                <Text style={[modalStyles.notifTitleCompact, { color: colors.text }]}>
                  {t('activityReminder')}
                </Text>
                <Switch
                  value={remindEnabled}
                  onValueChange={setRemindEnabled}
                  trackColor={{ false: '#CBD5E1', true: colors.primary }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor="#CBD5E1"
                />
              </View>

              {remindEnabled && (
                <View style={[modalStyles.compactTimeRow, isRTL && modalStyles.rowRTL]}>
                  <Text style={[modalStyles.compactTimeLabel, { color: colors.textSecondary }]}>
                    {t('notifyAt') + ':'}
                  </Text>
                  
                  <View style={[modalStyles.miniStepper, { backgroundColor: colors.background }]}>
                    <TouchableOpacity onPress={() => setRemindHour((remindHour - 1 + 24) % 24)} style={modalStyles.miniBtn}>
                      <Ionicons name="remove" size={14} color={colors.primary} />
                    </TouchableOpacity>
                    <Text style={[modalStyles.miniValue, { color: colors.text }]}>{pad(remindHour)}</Text>
                    <TouchableOpacity onPress={() => setRemindHour((remindHour + 1) % 24)} style={modalStyles.miniBtn}>
                      <Ionicons name="add" size={14} color={colors.primary} />
                    </TouchableOpacity>
                  </View>

                  <Text style={[modalStyles.miniSep, { color: colors.textSecondary }]}>:</Text>

                  <View style={[modalStyles.miniStepper, { backgroundColor: colors.background }]}>
                    <TouchableOpacity onPress={() => setRemindMinute((remindMinute - 5 + 60) % 60)} style={modalStyles.miniBtn}>
                      <Ionicons name="remove" size={14} color={colors.primary} />
                    </TouchableOpacity>
                    <Text style={[modalStyles.miniValue, { color: colors.text }]}>{pad(remindMinute)}</Text>
                    <TouchableOpacity onPress={() => setRemindMinute((remindMinute + 5) % 60)} style={modalStyles.miniBtn}>
                      <Ionicons name="add" size={14} color={colors.primary} />
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {/* Icon picker */}
            <Text style={[modalStyles.fieldLabel, { color: colors.textSecondary }, isRTL && modalStyles.fieldLabelRTL]}>
              {t('icon')}
            </Text>
            <View style={modalStyles.iconGrid}>
              {ICON_OPTIONS.map((ic) => (
                <TouchableOpacity
                  key={ic}
                  onPress={() => setIcon(ic)}
                  style={[
                    modalStyles.iconOption,
                    { backgroundColor: icon === ic ? colors.primary + '20' : colors.background, borderColor: icon === ic ? colors.primary : 'transparent' },
                  ]}
                >
                  <Ionicons name={ic} size={22} color={icon === ic ? colors.primary : colors.textSecondary} />
                </TouchableOpacity>
              ))}
            </View>

            {/* Buttons */}
            <View style={[modalStyles.btnRow, isRTL && modalStyles.rowRTL]}>
              <TouchableOpacity style={[modalStyles.cancelBtn, { borderColor: colors.textSecondary + '40' }]} onPress={dismissSheet}>
                <Text style={[modalStyles.cancelText, { color: colors.textSecondary }]}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[modalStyles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSave}>
                <Text style={modalStyles.saveText}>{t('save')}</Text>
              </TouchableOpacity>
            </View>

            {/* Delete Option (only for existing items) */}
            {editItem && (
              <TouchableOpacity
                style={[modalStyles.deleteBtn, { borderColor: '#FF4444' }, isRTL && modalStyles.rowRTL]}
                onPress={() => {
                  dismissSheet();
                  onDelete(editItem.id);
                }}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={16} color="#FF4444" style={{ marginHorizontal: 6 }} />
                <Text style={[modalStyles.deleteBtnText, { color: '#FF4444' }]}>
                  {t('delete')}
                </Text>
              </TouchableOpacity>
            )}
            </GHScrollView>
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};


/* ─────────────────────────────────────
   Main DailyActivity Card
   ───────────────────────────────────── */
const DailyActivity = () => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const [activities, setActivities] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const loadActivities = useCallback(async () => {
    try {
      const today = getDateKey();
      const rawReset = await AsyncStorage.getItem(LAST_RESET_KEY);
      
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      let list = [];
      if (raw) {
        list = JSON.parse(raw);
      } else {
        // First time — use defaults
        list = DEFAULT_ACTIVITIES;
      }
      
      // Reset 'done' counter on a new day
      if (rawReset !== today) {
        list = list.map(a => ({ ...a, done: 0 }));
        await AsyncStorage.setItem(LAST_RESET_KEY, today);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      }
      
      setActivities(list);
    } catch (e) {}
  }, []);

  useEffect(() => {
    loadActivities();
    
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        loadActivities();
      }
    });
    
    return () => {
      subscription.remove();
    };
  }, [loadActivities]);

  const saveActivities = async (list) => {
    setActivities(list);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  const handleAddOrEdit = (item) => {
    const exists = activities.find((a) => a.id === item.id);
    let updated;
    if (exists) {
      updated = activities.map((a) => (a.id === item.id ? item : a));
    } else {
      updated = [...activities, item];
    }
    saveActivities(updated);
  };

  const handleDelete = (id) => {
    Alert.alert(
      t('delete'),
      t('confirmDelete'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: () => saveActivities(activities.filter((a) => a.id !== id)),
        },
      ]
    );
  };

  const totalDone = activities.reduce((sum, a) => sum + (a.done >= a.goal ? 1 : 0), 0);
  const totalCount = activities.length;
  const percentage = totalCount > 0 ? Math.round((totalDone / totalCount) * 100) : 0;

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}>
      {/* Header */}
      <View style={[styles.headerRow, isRTL && styles.rowRTL]}>
        <View style={isRTL ? styles.textBlockRTL : undefined}>
          <Text style={[styles.title, { color: colors.text }]}>{t('dailyActivity')}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t('completeDaily')}</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            onPress={() => { setEditItem(null); setModalVisible(true); }}
            style={[styles.addBtn, { backgroundColor: colors.primaryLight || 'rgba(27,158,142,0.1)' }]}
          >
            <Ionicons name="add" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Segmented progress (Progressive Fill) - Hide if empty */}
      {totalCount > 0 && (
        <>
          <View style={[styles.progressBarWrap, isRTL && styles.rowRTL]}>
            {activities.map((_, i) => (
              <View
                key={`seg-${i}`}
                style={[
                  styles.progSeg,
                  { backgroundColor: i < totalDone ? colors.primary : (colors.progressEmpty || '#E2E8F0') },
                ]}
              />
            ))}
          </View>
          <Text style={[styles.progressCount, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
            {formatNumber(totalDone, isRTL)}/{formatNumber(totalCount, isRTL)} {t('activities')}
          </Text>
        </>
      )}

      {/* Activity list */}
      <View style={styles.activityList}>
        {activities.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIconCircle, { backgroundColor: colors.textSecondary + '10' }]}>
              <Ionicons name="sparkles-outline" size={28} color={colors.textSecondary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>{isRTL ? 'لا توجد أنشطة' : 'No Activities'}</Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>{isRTL ? 'أضف عادات أو أهدافاً لتتبع تقدمك اليومي.' : 'Add habits or goals to track your daily progress.'}</Text>
            <TouchableOpacity
              onPress={() => { setEditItem(null); setModalVisible(true); }}
              style={[styles.emptyAddBtn, { backgroundColor: colors.primaryLight || 'rgba(27,158,142,0.1)' }]}
            >
              <Text style={[styles.emptyAddBtnText, { color: colors.primary }]}>{t('addActivity')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          activities.map((activity) => {
          const displayLabel = activity.labelKey ? t(activity.labelKey) : activity.label;
          const isDone = activity.done >= activity.goal;

          const toggleLog = () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
            const updated = activities.map((a) =>
              a.id === activity.id ? { ...a, done: isDone ? 0 : a.goal } : a
            );
            saveActivities(updated);
          };

          return (
            <TouchableOpacity
              key={activity.id}
              activeOpacity={0.7}
              onPress={toggleLog}
              style={[
                styles.activityRow,
                { backgroundColor: isDone ? colors.primary + '15' : colors.textSecondary + '08' },
                isRTL && styles.rowRTL,
                isDone && { borderColor: colors.primary + '30', borderWidth: 1 }
              ]}
            >
              <View style={[styles.activityLeft, isRTL && styles.rowRTL]}>
                <View style={[styles.logIconCircle, { backgroundColor: isDone ? colors.primary : colors.textSecondary + '15' }]}>
                  <Ionicons name={activity.icon} size={16} color={isDone ? '#FFF' : colors.textSecondary} />
                </View>
                <Text style={[styles.activityLabel, { color: isDone ? colors.primary : colors.text }, isDone && styles.activityLabelDone]}>
                  {displayLabel}
                </Text>
              </View>

              <View style={[styles.activityRight, isRTL && styles.rowRTL]}>
                {/* Status indicator */}
                <Text style={[styles.statusText, { color: isDone ? colors.primary : colors.textSecondary + '80' }]}>
                  {isDone ? t('logged') : t('tapToLog')}
                </Text>
                
                {/* Circular Checkbox */}
                <View
                  style={[
                    styles.logCheckbox,
                    {
                      backgroundColor: isDone ? colors.primary : 'transparent',
                      borderColor: isDone ? colors.primary : colors.textSecondary + '40',
                    },
                  ]}
                >
                  {isDone && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                </View>

                {/* Edit */}
                <TouchableOpacity
                  onPress={(e) => { e.stopPropagation(); setEditItem(activity); setModalVisible(true); }}
                  activeOpacity={0.6}
                  style={styles.editBtn}
                >
                  <Ionicons name="ellipsis-vertical" size={16} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        })
        )}
      </View>

      {/* Add/Edit Modal */}
      <ActivityModal
        visible={modalVisible}
        onClose={() => { setModalVisible(false); setEditItem(null); }}
        onSave={handleAddOrEdit}
        onDelete={handleDelete}
        editItem={editItem}
        colors={colors}
        isRTL={isRTL}
        t={t}
      />
    </View>
  );
};


export default DailyActivity;
