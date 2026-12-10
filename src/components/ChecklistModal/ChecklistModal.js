import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
  StatusBar,
} from 'react-native';
import { styles } from './ChecklistModal.styles';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';

const ChecklistModal = ({ visible, onClose, activities, onIncrement, onDecrement, onReset, onEdit, onDelete }) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  const [swipedId, setSwipedId] = useState(null); // tracks which row is showing delete

  const totalDone = activities.reduce((s, a) => s + (a.done >= a.goal ? 1 : 0), 0);
  const totalCount = activities.length;
  const percentage = totalCount > 0 ? Math.round((totalDone / totalCount) * 100) : 0;
  const allDone = totalDone === totalCount && totalCount > 0;

  const handleReset = () => {
    Alert.alert(
      t('resetToday'),
      t('resetConfirmMsg'),
      [
        { text: t('cancel'), style: 'cancel' },
        { text: t('reset'), style: 'destructive', onPress: onReset },
      ]
    );
  };

  const handleDeletePress = (id) => {
    Alert.alert(
      t('delete'),
      t('confirmDelete'),
      [
        { text: t('cancel'), style: 'cancel', onPress: () => setSwipedId(null) },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: () => { setSwipedId(null); onDelete(id); },
        },
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <StatusBar barStyle={colors.text === '#FFFFFF' ? 'light-content' : 'dark-content'} />

        {/* ── Header ── */}
        <View style={[styles.header, isRTL && styles.rowRTL]}>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.closeBtn, { backgroundColor: colors.surface }]}
            activeOpacity={0.7}
          >
            <Ionicons name="chevron-down" size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            {t('dailyChecklist')}
          </Text>
          <TouchableOpacity
            onPress={handleReset}
            style={[styles.resetBtn, { backgroundColor: colors.surface }]}
            activeOpacity={0.7}
          >
            <Ionicons name="refresh-outline" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* ── Progress summary ── */}
        <View style={[styles.summaryCard, { backgroundColor: allDone ? '#50C87820' : colors.surface }]}>
          <View style={styles.summaryLeft}>
            <Text style={[styles.summaryPercent, { color: allDone ? '#2E8B57' : colors.primary }]}>
              {percentage}%
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
              {t('complete')}
            </Text>
          </View>
          <View style={styles.summaryCenter}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${percentage}%`, backgroundColor: allDone ? '#50C878' : colors.primary },
                ]}
              />
            </View>
            <Text style={[styles.summaryCount, { color: colors.textSecondary }]}>
              {totalDone}/{totalCount} {t('activities')}
            </Text>
          </View>
          {allDone && (
            <Ionicons name="checkmark-circle" size={32} color="#50C878" />
          )}
        </View>

        {/* ── Activity list ── */}
        <ScrollView
          style={styles.list}
          contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
          showsVerticalScrollIndicator={false}
        >
          {activities.length === 0 && (
            <View style={styles.emptyState}>
              <Ionicons name="add-circle-outline" size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {t('noActivitiesYet')}
              </Text>
            </View>
          )}

          {activities.map((activity) => {
            const isDone = activity.done >= activity.goal;
            const progress = Math.min(activity.done / activity.goal, 1);
            const displayLabel = isRTL ? (activity.labelAr || activity.label) : activity.label;
            const isRevealed = swipedId === activity.id;

            return (
              <View key={activity.id} style={styles.rowWrapper}>
                {/* Main card */}
                <TouchableOpacity
                  style={[
                    styles.activityCard,
                    {
                      backgroundColor: isDone
                        ? (colors.primary + '10')
                        : colors.surface,
                      shadowColor: colors.cardShadow,
                    },
                  ]}
                  activeOpacity={0.8}
                  onPress={() => {
                    if (isDone) onDecrement(activity.id); // Toggle off
                    else onIncrement(activity.id); // Toggle on
                  }}
                  onLongPress={() => setSwipedId(isRevealed ? null : activity.id)}
                >
                  {/* Icon + name */}
                  <View style={[styles.cardTop, isRTL && styles.rowRTL]}>
                    <View style={[styles.iconCircle, { backgroundColor: isDone ? colors.primary : (colors.primaryLight || 'rgba(27,158,142,0.12)') }]}>
                      <Ionicons
                        name={activity.icon}
                        size={22}
                        color={isDone ? '#FFFFFF' : colors.primary}
                      />
                    </View>
                    <View style={[styles.cardTextBlock, isRTL && { alignItems: 'flex-end', flex: 1 }]}>
                      <Text style={[
                        styles.activityName,
                        { color: isDone ? colors.primary : colors.text },
                        isDone && { textDecorationLine: 'line-through', opacity: 0.6 }
                      ]}>
                        {displayLabel}
                      </Text>
                      <Text style={[styles.statusHint, { color: isDone ? colors.primary : colors.textSecondary }]}>
                        {isDone ? t('loggedToday') : t('tapToLog')}
                      </Text>
                    </View>
                    
                    {/* Log status checkbox */}
                    <View style={[styles.logCheckmark, { borderColor: isDone ? colors.primary : colors.textSecondary + '40', backgroundColor: isDone ? colors.primary : 'transparent' }]}>
                      <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                    </View>

                    {/* Edit & Delete (revealed on long press) */}
                    {isRevealed && (
                      <View style={[styles.actionReveal, isRTL && styles.rowRTL]}>
                        <TouchableOpacity
                          onPress={() => { setSwipedId(null); onEdit(activity); }}
                          style={[styles.revealBtn, { backgroundColor: colors.primary }]}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="pencil-outline" size={16} color="#FFFFFF" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleDeletePress(activity.id)}
                          style={[styles.revealBtn, { backgroundColor: '#FF4444' }]}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="trash-outline" size={16} color="#FFFFFF" />
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>

        {/* ── Completion banner ── */}
        {allDone && (
          <View style={styles.completeBanner}>
            <Text style={styles.completeText}>
              {t('mashaAllahAllDone')}
            </Text>
          </View>
        )}
      </View>
    </Modal>
  );
};


export default ChecklistModal;
