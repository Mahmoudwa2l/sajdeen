import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

const TARGET_PRESETS = [33, 99, 100, 500, 1000];

const TasbeehEditModal = ({
  visible,
  onClose,
  currentTarget,
  onSelectTarget,
  onResetCount,
  onResetAll,
  dhikrList,
  selectedDhikrIndex,
  onSelectDhikr,
  onAddCustomDhikr,
  colors,
  isDark,
  isRTL,
}) => {
  const insets = useSafeAreaInsets();
  const [customTargetText, setCustomTargetText] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);

  // Custom dhikr fields
  const [showAddDhikr, setShowAddDhikr] = useState(false);
  const [customArabic, setCustomArabic] = useState('');
  const [customTranslation, setCustomTranslation] = useState('');
  const [customTransliteration, setCustomTransliteration] = useState('');

  const textCol = colors.text;
  const subCol = colors.textSecondary;
  const cardBg = isDark ? '#162320' : '#FFFFFF';
  const borderCol = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';

  const handleApplyCustomTarget = () => {
    const num = parseInt(customTargetText, 10);
    if (!isNaN(num) && num > 0) {
      Haptics.selectionAsync().catch(() => {});
      onSelectTarget(num);
      setCustomTargetText('');
      setIsCustomMode(false);
      onClose();
    }
  };

  const handleSaveCustomDhikr = () => {
    if (!customArabic.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onAddCustomDhikr({
      id: `custom_${Date.now()}`,
      arabic: customArabic.trim(),
      translation: customTranslation.trim() || customArabic.trim(),
      transliteration: customTransliteration.trim() || '',
      target: currentTarget || 33,
    });
    setCustomArabic('');
    setCustomTranslation('');
    setCustomTransliteration('');
    setShowAddDhikr(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={onClose}
          style={styles.backdropTouch}
        />

        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.background,
              paddingBottom: Math.max(insets.bottom + 16, 28),
            },
          ]}
        >
          {/* Header */}
          <View style={[styles.header, isRTL && styles.rowRTL]}>
            <Text style={[styles.headerTitle, { color: textCol }]}>
              {isRTL ? 'إعدادات التسبيح' : 'Tasbeeh Settings'}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' }]}
            >
              <Ionicons name="close" size={20} color={textCol} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Section: Target Selection */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: subCol }]}>
                {isRTL ? 'الهدف المستهدف' : 'Target Count'}
              </Text>
              <View style={styles.presetRow}>
                {TARGET_PRESETS.map((tgt) => {
                  const isSelected = currentTarget === tgt && !isCustomMode;
                  return (
                    <TouchableOpacity
                      key={tgt}
                      activeOpacity={0.8}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        setIsCustomMode(false);
                        onSelectTarget(tgt);
                      }}
                      style={[
                        styles.targetPill,
                        {
                          backgroundColor: isSelected ? colors.primary : cardBg,
                          borderColor: isSelected ? colors.primary : borderCol,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.targetPillText,
                          { color: isSelected ? '#FFFFFF' : textCol },
                        ]}
                      >
                        {tgt}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Custom Target Input */}
              <View style={styles.customTargetRow}>
                <TextInput
                  style={[
                    styles.customInput,
                    {
                      backgroundColor: cardBg,
                      color: textCol,
                      borderColor: borderCol,
                    },
                  ]}
                  placeholder={isRTL ? 'هدف مخصص...' : 'Custom target...'}
                  placeholderTextColor={subCol}
                  keyboardType="numeric"
                  value={customTargetText}
                  onChangeText={setCustomTargetText}
                />
                <TouchableOpacity
                  onPress={handleApplyCustomTarget}
                  activeOpacity={0.8}
                  style={[styles.applyBtn, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.applyBtnText}>{isRTL ? 'تطبيق' : 'Apply'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Section: Reset Controls */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: subCol }]}>
                {isRTL ? 'إعادة الضبط' : 'Reset Counter'}
              </Text>
              <View style={styles.resetRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
                    onResetCount();
                    onClose();
                  }}
                  style={[styles.actionCard, { backgroundColor: cardBg, borderColor: borderCol }]}
                >
                  <Ionicons name="refresh-outline" size={20} color={colors.primary} />
                  <Text style={[styles.actionCardText, { color: textCol }]}>
                    {isRTL ? 'تصفير العد الحالي' : 'Reset Current'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
                    onResetAll();
                    onClose();
                  }}
                  style={[styles.actionCard, { backgroundColor: cardBg, borderColor: borderCol }]}
                >
                  <Ionicons name="reload" size={20} color="#EF4444" />
                  <Text style={[styles.actionCardText, { color: '#EF4444' }]}>
                    {isRTL ? 'تصفير كل الجولات' : 'Reset Rounds'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Section: Select Dhikr */}
            <View style={styles.section}>
              <View style={[styles.sectionHeaderRow, isRTL && styles.rowRTL]}>
                <Text style={[styles.sectionTitle, { color: subCol }]}>
                  {isRTL ? 'اختيار الذكر' : 'Select Dhikr'}
                </Text>
                <TouchableOpacity
                  onPress={() => setShowAddDhikr(!showAddDhikr)}
                  style={styles.addDhikrToggle}
                >
                  <Ionicons
                    name={showAddDhikr ? 'chevron-up' : 'add-circle-outline'}
                    size={18}
                    color={colors.primary}
                  />
                  <Text style={[styles.addDhikrToggleText, { color: colors.primary }]}>
                    {showAddDhikr ? (isRTL ? 'إلغاء' : 'Cancel') : (isRTL ? 'إضافة ذكر' : 'Add Custom')}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Add Custom Dhikr Form */}
              {showAddDhikr && (
                <View style={[styles.addDhikrForm, { backgroundColor: cardBg, borderColor: borderCol }]}>
                  <TextInput
                    style={[styles.inputField, { color: textCol, borderColor: borderCol }]}
                    placeholder={isRTL ? 'النص العربي (مطلوب)...' : 'Arabic text (required)...'}
                    placeholderTextColor={subCol}
                    value={customArabic}
                    onChangeText={setCustomArabic}
                  />
                  <TextInput
                    style={[styles.inputField, { color: textCol, borderColor: borderCol }]}
                    placeholder={isRTL ? 'الترجمة الإنجليزية...' : 'English translation...'}
                    placeholderTextColor={subCol}
                    value={customTranslation}
                    onChangeText={setCustomTranslation}
                  />
                  <TextInput
                    style={[styles.inputField, { color: textCol, borderColor: borderCol }]}
                    placeholder={isRTL ? 'النطق بالحروف اللاتينية...' : 'Transliteration...'}
                    placeholderTextColor={subCol}
                    value={customTransliteration}
                    onChangeText={setCustomTransliteration}
                  />
                  <TouchableOpacity
                    onPress={handleSaveCustomDhikr}
                    activeOpacity={0.8}
                    style={[styles.saveDhikrBtn, { backgroundColor: colors.primary }]}
                  >
                    <Text style={styles.saveDhikrBtnText}>
                      {isRTL ? 'حفظ الذكر' : 'Save Dhikr'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* List of Dhikrs */}
              {dhikrList.map((d, idx) => {
                const isSelected = selectedDhikrIndex === idx;
                return (
                  <TouchableOpacity
                    key={d.id || idx}
                    activeOpacity={0.85}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      onSelectDhikr(idx);
                      onClose();
                    }}
                    style={[
                      styles.dhikrListItem,
                      {
                        backgroundColor: isSelected
                          ? (isDark ? 'rgba(27, 158, 142, 0.15)' : 'rgba(27, 158, 142, 0.08)')
                          : cardBg,
                        borderColor: isSelected ? colors.primary : borderCol,
                      },
                    ]}
                  >
                    <View style={styles.dhikrListLeft}>
                      <Text
                        style={[
                          styles.dhikrArabicTitle,
                          { color: isSelected ? colors.primary : textCol },
                        ]}
                        numberOfLines={1}
                      >
                        {d.arabic}
                      </Text>
                      <Text style={[styles.dhikrTransSub, { color: subCol }]} numberOfLines={1}>
                        {d.transliteration || d.translation}
                      </Text>
                    </View>
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  backdropTouch: {
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '85%',
    paddingTop: 16,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  targetPill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 16,
    borderWidth: 1,
    minWidth: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetPillText: {
    fontSize: 14,
    fontWeight: '700',
  },
  customTargetRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  customInput: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  applyBtn: {
    paddingHorizontal: 20,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  resetRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  actionCardText: {
    fontSize: 13,
    fontWeight: '600',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  addDhikrToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addDhikrToggleText: {
    fontSize: 13,
    fontWeight: '600',
  },
  addDhikrForm: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
    marginBottom: 14,
  },
  inputField: {
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  saveDhikrBtn: {
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  saveDhikrBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  dhikrListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 8,
  },
  dhikrListLeft: {
    flex: 1,
    marginRight: 10,
  },
  dhikrArabicTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  dhikrTransSub: {
    fontSize: 12,
    fontWeight: '500',
  },
});

export default TasbeehEditModal;
