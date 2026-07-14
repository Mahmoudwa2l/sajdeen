import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { styles } from './DuaScreen.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import DuaDetailModal from '../../components/DuaDetailModal';
import SearchBar from '../../components/SearchBar/SearchBar';
import duasData from '../../data/duasData';
import { formatNumber } from '../../utils/formatUtils';
import { getSavedDuas } from '../../services/duaStorage';

/* Map category id → duasData key */
const DATA_KEY_MAP = {
  '1': 'morning',
  '2': 'travel',
  '3': 'protection',
  '4': 'eating',
  '5': 'sleeping',
  '6': 'waking',
  '7': 'success',
  '8': 'forgiveness',
  '9': 'toilet',
  '10': 'ablution',
  '11': 'mosque',
  '12': 'prayer',
  '13': 'home',
  '14': 'garment',
  '15': 'after_prayers',
  '16': 'rizq',
  '17': 'knowledge',
  '18': 'faith',
  '19': 'day_of_judgement',
  '20': 'praising_allah',
  '21': 'family',
  '22': 'health',
  '23': 'loss',
  '24': 'sorrow',
  '25': 'patience',
  '26': 'debt',
  '27': 'menstruation',
  '28': 'deceased',
  '29': 'hajj_umrah',
  '30': 'ramadan',
  '31': 'nature',
  '32': 'etiquette',
  '33': 'guidance',
};

const DUA_CATEGORIES = [
  { id: '1', titleKey: 'duaMorningSearch', icon: 'weather-sunset-up',   pack: 'mci', color: '#F59E0B', gradient: ['#F59E0B', '#F97316'] },
  { id: '2', titleKey: 'duaTravel',        icon: 'airplane',             pack: 'mci', color: '#3B82F6', gradient: ['#3B82F6', '#6366F1'] },
  { id: '3', titleKey: 'duaProtection',    icon: 'shield-check-outline', pack: 'mci', color: '#10B981', gradient: ['#10B981', '#059669'] },
  { id: '4', titleKey: 'duaEating',        icon: 'food-apple-outline',   pack: 'mci', color: '#EF4444', gradient: ['#EF4444', '#F97316'] },
  { id: '5', titleKey: 'duaSleeping',      icon: 'moon-waning-crescent', pack: 'mci', color: '#6366F1', gradient: ['#6366F1', '#8B5CF6'] },
  { id: '6', titleKey: 'duaWakingUp',      icon: 'alarm-outline',        pack: 'ion', color: '#8B5CF6', gradient: ['#8B5CF6', '#EC4899'] },
  { id: '7', titleKey: 'duaSuccess',       icon: 'star-outline',         pack: 'ion', color: '#F59E0B', gradient: ['#F59E0B', '#EF4444'] },
  { id: '8', titleKey: 'duaForgiveness',   icon: 'hands-pray',           pack: 'mci', color: '#14B8A6', gradient: ['#14B8A6', '#3B82F6'] },
  { id: '9', titleKey: 'duaToilet',        icon: 'water-outline',        pack: 'ion', color: '#06B6D4', gradient: ['#06B6D4', '#3B82F6'] },
  { id: '10', titleKey: 'duaAblution',     icon: 'water',                pack: 'ion', color: '#3B82F6', gradient: ['#3B82F6', '#2563EB'] },
  { id: '11', titleKey: 'duaMosque',       icon: 'mosque',               pack: 'mci', color: '#10B981', gradient: ['#10B981', '#059669'] },
  { id: '12', titleKey: 'duaPrayer',       icon: 'pray',                 pack: 'mci', color: '#8B5CF6', gradient: ['#8B5CF6', '#7C3AED'] },
  { id: '13', titleKey: 'duaHome',         icon: 'home-outline',         pack: 'ion', color: '#F59E0B', gradient: ['#F59E0B', '#D97706'] },
  { id: '14', titleKey: 'duaGarment',      icon: 'hanger',               pack: 'mci', color: '#EC4899', gradient: ['#EC4899', '#DB2777'] },
  { id: '15', titleKey: 'duaAfterPrayers', icon: 'book-open-outline',    pack: 'ion', color: '#6366F1', gradient: ['#6366F1', '#4F46E5'] },
  { id: '16', titleKey: 'duaRizq',         icon: 'cash',                 pack: 'mci', color: '#10B981', gradient: ['#10B981', '#059669'] },
  { id: '17', titleKey: 'duaKnowledge',    icon: 'school-outline',       pack: 'ion', color: '#3B82F6', gradient: ['#3B82F6', '#2563EB'] },
  { id: '18', titleKey: 'duaFaith',        icon: 'heart-outline',        pack: 'ion', color: '#EF4444', gradient: ['#EF4444', '#DC2626'] },
  { id: '19', titleKey: 'duaDayOfJudgement', icon: 'scale-balance',      pack: 'mci', color: '#8B5CF6', gradient: ['#8B5CF6', '#7C3AED'] },
  { id: '20', titleKey: 'duaPraisingAllah',icon: 'star-circle-outline',  pack: 'mci', color: '#F59E0B', gradient: ['#F59E0B', '#D97706'] },
  { id: '21', titleKey: 'duaFamily',       icon: 'account-group-outline',pack: 'mci', color: '#EC4899', gradient: ['#EC4899', '#DB2777'] },
  { id: '22', titleKey: 'duaHealth',       icon: 'medical-bag',          pack: 'mci', color: '#10B981', gradient: ['#10B981', '#059669'] },
  { id: '23', titleKey: 'duaLoss',         icon: 'trending-down',        pack: 'mci', color: '#6B7280', gradient: ['#6B7280', '#4B5563'] },
  { id: '24', titleKey: 'duaSorrow',       icon: 'cloud-outline',        pack: 'ion', color: '#6366F1', gradient: ['#6366F1', '#4F46E5'] },
  { id: '25', titleKey: 'duaPatience',     icon: 'timer-sand',           pack: 'mci', color: '#F59E0B', gradient: ['#F59E0B', '#D97706'] },
  { id: '26', titleKey: 'duaDebt',         icon: 'currency-usd-off',     pack: 'mci', color: '#EF4444', gradient: ['#EF4444', '#DC2626'] },
  { id: '27', titleKey: 'duaMenstruation', icon: 'water-percent',        pack: 'mci', color: '#EC4899', gradient: ['#EC4899', '#DB2777'] },
  { id: '28', titleKey: 'duaDeceased',     icon: 'coffin',               pack: 'mci', color: '#6B7280', gradient: ['#6B7280', '#4B5563'] },
  { id: '29', titleKey: 'duaHajjUmrah',    icon: 'kaaba',                pack: 'mci', color: '#10B981', gradient: ['#10B981', '#059669'] },
  { id: '30', titleKey: 'duaRamadan',      icon: 'moon-full',            pack: 'mci', color: '#8B5CF6', gradient: ['#8B5CF6', '#7C3AED'] },
  { id: '31', titleKey: 'duaNature',       icon: 'leaf-outline',         pack: 'ion', color: '#10B981', gradient: ['#10B981', '#059669'] },
  { id: '32', titleKey: 'duaEtiquette',    icon: 'handshake-outline',    pack: 'mci', color: '#3B82F6', gradient: ['#3B82F6', '#2563EB'] },
  { id: '33', titleKey: 'duaGuidance',     icon: 'compass-outline',      pack: 'ion', color: '#F59E0B', gradient: ['#F59E0B', '#D97706'] },
];

import { GenericListItem } from '../../components/GenericListItem';

/* ── Category card – matches QuickActions / LastReadCard style ── */
const DuaCategoryCard = React.memo(({ category, onPress, colors, isRTL, t }) => {
  const label = t(category.titleKey);
  const duaCount = (duasData[DATA_KEY_MAP[category.id]] || []).length;

  const iconComponent = (
    <View style={[styles.iconWrap, { backgroundColor: colors.primary + '20' }]}>
      {category.pack === 'ion' ? (
        <Ionicons name={category.icon} size={24} color={colors.primary} />
      ) : (
        <MaterialCommunityIcons name={category.icon} size={24} color={colors.primary} />
      )}
    </View>
  );

  return (
    <GenericListItem
      iconComponent={iconComponent}
      title={label}
      subtitle={formatNumber(duaCount, isRTL) + ' ' + (isRTL ? 'دعاء' : t('duas'))}
      onPress={onPress}
      isRTL={isRTL}
    />
  );
});

/* ── Individual Dua row for Search / Bookmarks ── */
const DuaRow = React.memo(({ dua, onPress, colors, isRTL, t }) => {
  const iconComponent = (
    <View style={[styles.iconWrap, { backgroundColor: colors.primary + '20', borderRadius: 12, width: 48, height: 48, justifyContent: 'center', alignItems: 'center' }]}>
      <Ionicons name="document-text-outline" size={24} color={colors.primary} />
    </View>
  );

  return (
    <GenericListItem
      iconComponent={iconComponent}
      title={t(`dua_${dua.id}_source`, { defaultValue: dua.source })}
      subtitle={t(`dua_${dua.id}_translation`, { defaultValue: dua.translation })}
      onPress={onPress}
      isRTL={isRTL}
    />
  );
});

/* ══════════════ Main Screen ══════════════ */
const DuaScreen = () => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedCustomDuas, setSelectedCustomDuas] = useState(null);
  const [activeTab, setActiveTab] = useState('surah');
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [savedDuas, setSavedDuas] = useState([]);

  const allDuas = React.useMemo(() => Object.values(duasData).flat(), []);

  const loadSavedDuas = async () => {
    try {
      const saved = await getSavedDuas();
      setSavedDuas(saved);
    } catch (e) {}
  };

  React.useEffect(() => {
    if (activeTab === 'bookmarks') {
      loadSavedDuas();
    }
  }, [activeTab]);

  const filteredDuas = React.useMemo(() => {
    if (isSearchVisible && searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return allDuas.filter(dua => 
        (dua.arabic && dua.arabic.toLowerCase().includes(q)) ||
        (dua.translation && dua.translation.toLowerCase().includes(q)) ||
        (dua.transliteration && dua.transliteration.toLowerCase().includes(q))
      );
    }
    if (activeTab === 'bookmarks') {
      const savedIds = savedDuas.map(s => s.id);
      return allDuas.filter(dua => savedIds.includes(dua.id));
    }
    return [];
  }, [isSearchVisible, searchQuery, activeTab, savedDuas, allDuas]);

  const openCategory = (cat) => {
    setSelectedCategory({
      ...cat,
      dataKey: DATA_KEY_MAP[cat.id],
      label: t(cat.titleKey),
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* ── Title row ──────────────── */}
      <View style={[styles.headerRow, isRTL && styles.headerRowRTL]}>
        <Text style={[styles.title, { color: colors.text }, isRTL && { textAlign: 'right', fontFamily: 'Cairo_700Bold' }]}>
          {t('duasTitle')}
        </Text>
        <View style={[styles.headerIcons, isRTL && styles.headerIconsRTL]}>
          <TouchableOpacity 
            style={[styles.iconButton, { backgroundColor: isDark ? colors.surfaceElevated : '#FFFFFF' }, activeTab === 'bookmarks' && { shadowColor: colors.primary, elevation: 4 }]} 
            onPress={() => setActiveTab(activeTab === 'bookmarks' ? 'surah' : 'bookmarks')}
          >
            <Ionicons name={activeTab === 'bookmarks' ? "bookmark" : "bookmark-outline"} size={20} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.iconButton, { backgroundColor: isDark ? colors.surfaceElevated : '#FFFFFF' }, isSearchVisible && { shadowColor: colors.primary, elevation: 4 }]} 
            onPress={() => setIsSearchVisible(!isSearchVisible)}
          >
            <Ionicons name={isSearchVisible ? "close" : "search"} size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={[styles.content, { paddingTop: 8 }]}>
          {isSearchVisible && (
            <View style={{ marginBottom: 16 }}>
              <SearchBar 
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          )}

          {/* Render List */}
          <View style={styles.cardsList}>
            {((isSearchVisible && searchQuery.trim() !== '') || activeTab === 'bookmarks') ? (
              filteredDuas.length > 0 ? (
                filteredDuas.map((dua) => (
                  <DuaRow
                    key={dua.id}
                    dua={dua}
                    colors={colors}
                    isRTL={isRTL}
                    t={t}
                    onPress={() => setSelectedCustomDuas([dua])}
                  />
                ))
              ) : (
                <View style={{ padding: 40, alignItems: 'center' }}>
                  <Ionicons name="search-outline" size={48} color={colors.textSecondary} />
                  <Text style={{ color: colors.textSecondary, marginTop: 16, fontFamily: 'Cairo_600SemiBold', textAlign: 'center' }}>
                    {t('noResults', { defaultValue: 'No results found' })}
                  </Text>
                </View>
              )
            ) : (
              DUA_CATEGORIES.map((cat) => (
                <DuaCategoryCard
                  key={cat.id}
                  category={cat}
                  colors={colors}
                  isRTL={isRTL}
                  t={t}
                  onPress={() => openCategory(cat)}
                />
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {/* Dua detail modal */}
      <DuaDetailModal
        visible={selectedCategory !== null || selectedCustomDuas !== null}
        category={selectedCategory}
        customDuas={selectedCustomDuas}
        customTitle={selectedCustomDuas ? t('duasTitle') : null}
        onClose={() => {
          setSelectedCategory(null);
          setSelectedCustomDuas(null);
        }}
        onBookmarksChanged={() => {
          if (activeTab === 'bookmarks') {
            loadSavedDuas();
          }
        }}
      />
    </View>
  );
};

export default DuaScreen;
