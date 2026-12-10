import React, { useState } from 'react';
import {
  View, Text, Modal, TouchableOpacity, StyleSheet,
  ScrollView, Dimensions
} from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BEAD_THEMES } from './PhysicalSubha';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const MISBAHA_CATALOG = [
  { id: 'emerald',   name: 'Emerald Misbaha',   tag: 'Free',    themeIdx: 0, icon: '🟢', color: '#10B981', primary: '#1B9E8E', dark: '#054D43' },
  { id: 'gold',      name: 'Golden Misbaha',    tag: 'Premium', themeIdx: 1, icon: '🟡', color: '#F59E0B', primary: '#D4AF37', dark: '#695106' },
  { id: 'crystal',   name: 'Crystal Misbaha',   tag: 'Silver',  themeIdx: 2, icon: '🔮', color: '#38BDF8', primary: '#94A3B8', dark: '#1E293B' },
  { id: 'pearl',     name: 'Pearl Misbaha',     tag: 'Bronze',  themeIdx: 3, icon: '⚪', color: '#FFFFFF', primary: '#D1C7BD', dark: '#524B43' },
  { id: 'wood',      name: 'Wood Misbaha',      tag: 'Silver',  themeIdx: 4, icon: '🟤', color: '#D97706', primary: '#8B5A2B', dark: '#3E230C' },
  { id: 'turquoise', name: 'Turquoise Misbaha', tag: 'Silver',  themeIdx: 5, icon: '🔵', color: '#06B6D4', primary: '#0D9488', dark: '#134E4A' },
];

const MisbahaThemeModal = ({ visible, onClose, selectedIndex, onSelectTheme, colors, isDark, isRTL }) => {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('misbaha');

  const textCol = colors.text;
  const subCol = colors.textSecondary;
  const cardBg = isDark ? '#142521' : '#FFFFFF';
  const borderCol = colors.border;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={onClose}
        style={styles.overlay}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={[
            styles.sheet,
            {
              backgroundColor: colors.background,
              paddingBottom: Math.max(insets.bottom + 16, 24),
            },
          ]}
        >
          {/* Header */}
          <View style={[styles.header, isRTL && styles.rowRTL]}>
            {/* Tabs */}
            <View style={styles.tabContainer}>
              <TouchableOpacity
                onPress={() => setActiveTab('misbaha')}
                style={[styles.tabBtn, activeTab === 'misbaha' && styles.tabBtnActive]}
              >
                <Text style={[styles.tabTxt, activeTab === 'misbaha' && styles.tabTxtActive]}>
                  {isRTL ? 'المسبحة' : 'Misbaha'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setActiveTab('button')}
                style={[styles.tabBtn, activeTab === 'button' && styles.tabBtnActive]}
              >
                <Text style={[styles.tabTxt, activeTab === 'button' && styles.tabTxtActive]}>
                  {isRTL ? 'الزر' : 'Button'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Close Button */}
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={textCol} />
            </TouchableOpacity>
          </View>

          {/* Theme Grid Catalog */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.gridContainer}
          >
            {MISBAHA_CATALOG.map((item) => {
              const isSelected = selectedIndex === item.themeIdx;

              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.85}
                  onPress={() => {
                    onSelectTheme(item.themeIdx);
                    onClose();
                  }}
                  style={[
                    styles.card,
                    {
                      backgroundColor: cardBg,
                      borderColor: isSelected ? colors.primary : borderCol,
                      borderWidth: isSelected ? 2 : 1,
                    },
                  ]}
                >
                  {/* Badge */}
                  <View style={[
                    styles.badge,
                    {
                      backgroundColor: item.tag === 'Free'
                        ? '#1B9E8E'
                        : item.tag === 'Premium'
                          ? '#D4AF37'
                          : '#8A9A86',
                    },
                  ]}>
                    <Text style={styles.badgeTxt}>{item.tag}</Text>
                  </View>

                  {/* High-Contrast SVG 3D Bead Preview (Zero Clipping) */}
                  <View style={styles.beadPreviewBox}>
                    <Svg width={64} height={64}>
                      <Defs>
                        <RadialGradient id={`previewGloss_${item.id}`} cx="30%" cy="25%" r="70%">
                          <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                          <Stop offset="40%" stopColor={item.color} stopOpacity="1" />
                          <Stop offset="100%" stopColor={item.dark} stopOpacity="1" />
                        </RadialGradient>
                      </Defs>
                      <Circle cx={32} cy={35} r={24} fill="rgba(0,0,0,0.18)" />
                      <Circle
                        cx={32}
                        cy={32}
                        r={24}
                        fill={`url(#previewGloss_${item.id})`}
                        stroke="#FFFFFF"
                        strokeWidth={1.5}
                      />
                    </Svg>
                  </View>

                  {/* Item Name */}
                  <Text style={[styles.itemName, { color: textCol }]} numberOfLines={1}>
                    {item.name}
                  </Text>

                  {/* Button Action */}
                  <View style={[
                    styles.actionBtn,
                    {
                      backgroundColor: isSelected
                        ? 'rgba(27, 158, 142, 0.15)'
                        : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'),
                    },
                  ]}>
                    <Text style={[
                      styles.actionTxt,
                      { color: isSelected ? colors.primary : subCol },
                    ]}>
                      {isSelected ? (isRTL ? 'قيد الاستخدام' : 'In Use') : (isRTL ? 'اختيار' : 'Select')}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: SCREEN_HEIGHT * 0.75,
    paddingTop: 16,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 20,
    padding: 3,
  },
  tabBtn: {
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 17,
  },
  tabBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabTxt: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E8E93',
  },
  tabTxtActive: {
    color: '#000000',
    fontWeight: '700',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
    paddingBottom: 20,
  },
  card: {
    width: '48%',
    borderRadius: 18,
    padding: 12,
    alignItems: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeTxt: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  beadPreviewBox: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  actionBtn: {
    width: '100%',
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
  },
  actionTxt: {
    fontSize: 12,
    fontWeight: '700',
  },
});

export default MisbahaThemeModal;
