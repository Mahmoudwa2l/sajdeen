import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager
} from 'react-native';
import { styles } from './DuaScreen.styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import DuaDetailModal from '../../components/DuaDetailModal';
import DuaStoryModal from '../../components/DuaStoryModal';
import SearchBar from '../../components/SearchBar/SearchBar';
import duasData from '../../data/duasData';
import { formatNumber, translateSource } from '../../utils/formatUtils';
import { getSavedDuas } from '../../services/duaStorage';
import { GenericListItem } from '../../components/GenericListItem';
import FanosRamadanIcon from '../../components/FanosRamadanIcon';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const DATA_KEY_MAP = {
  '1': 'morning', '2': 'travel', '3': 'protection', '4': 'eating',
  '5': 'sleeping', '6': 'waking', '7': 'success', '8': 'forgiveness',
  '9': 'toilet', '10': 'ablution', '11': 'mosque', '12': 'prayer',
  '13': 'home', '14': 'garment', '15': 'after_prayers', '16': 'rizq',
  '17': 'knowledge', '18': 'faith', '19': 'day_of_judgement', '20': 'praising_allah',
  '21': 'family', '22': 'health', '23': 'loss', '24': 'sorrow',
  '25': 'patience', '26': 'debt', '27': 'menstruation', '28': 'deceased',
  '29': 'hajj_umrah', '30': 'ramadan', '31': 'nature', '32': 'etiquette', '33': 'guidance',
};

const DUA_CATEGORIES = [
  { id: '1', titleKey: 'duaMorningSearch', icon: 'weather-sunset-up',   pack: 'mci', color: '#F59E0B' },
  { id: '2', titleKey: 'duaTravel',        icon: 'airplane',             pack: 'mci', color: '#3B82F6' },
  { id: '3', titleKey: 'duaProtection',    icon: 'shield-check-outline', pack: 'mci', color: '#10B981' },
  { id: '4', titleKey: 'duaEating',        icon: 'food-apple-outline',   pack: 'mci', color: '#EF4444' },
  { id: '5', titleKey: 'duaSleeping',      icon: 'moon-waning-crescent', pack: 'mci', color: '#6366F1' },
  { id: '6', titleKey: 'duaWakingUp',      icon: 'alarm-outline',        pack: 'ion', color: '#8B5CF6' },
  { id: '7', titleKey: 'duaSuccess',       icon: 'star-outline',         pack: 'ion', color: '#F59E0B' },
  { id: '8', titleKey: 'duaForgiveness',   icon: 'hands-pray',           pack: 'mci', color: '#14B8A6' },
  { id: '9', titleKey: 'duaToilet',        icon: 'water-outline',        pack: 'ion', color: '#06B6D4' },
  { id: '10', titleKey: 'duaAblution',     icon: 'water',                pack: 'ion', color: '#3B82F6' },
  { id: '11', titleKey: 'duaMosque',       icon: 'mosque',               pack: 'mci', color: '#10B981' },
  { id: '12', titleKey: 'duaPrayer',       icon: 'hands-pray',           pack: 'mci', color: '#8B5CF6' },
  { id: '13', titleKey: 'duaHome',         icon: 'home-outline',         pack: 'ion', color: '#F59E0B' },
  { id: '14', titleKey: 'duaGarment',      icon: 'hanger',               pack: 'mci', color: '#EC4899' },
  { id: '15', titleKey: 'duaAfterPrayers', icon: 'book-open-outline',    pack: 'mci', color: '#6366F1' },
  { id: '16', titleKey: 'duaRizq',         icon: 'cash',                 pack: 'mci', color: '#10B981' },
  { id: '17', titleKey: 'duaKnowledge',    icon: 'school-outline',       pack: 'ion', color: '#3B82F6' },
  { id: '18', titleKey: 'duaFaith',        icon: 'heart-outline',        pack: 'ion', color: '#EF4444' },
  { id: '19', titleKey: 'duaDayOfJudgement', icon: 'scale-balance',      pack: 'mci', color: '#8B5CF6' },
  { id: '20', titleKey: 'duaPraisingAllah',icon: 'star-circle-outline',  pack: 'mci', color: '#F59E0B' },
  { id: '21', titleKey: 'duaFamily',       icon: 'account-group-outline',pack: 'mci', color: '#EC4899' },
  { id: '22', titleKey: 'duaHealth',       icon: 'medical-bag',          pack: 'mci', color: '#10B981' },
  { id: '23', titleKey: 'duaLoss',         icon: 'trending-down',        pack: 'mci', color: '#6B7280' },
  { id: '24', titleKey: 'duaSorrow',       icon: 'cloud-outline',        pack: 'ion', color: '#6366F1' },
  { id: '25', titleKey: 'duaPatience',     icon: 'timer-sand',           pack: 'mci', color: '#F59E0B' },
  { id: '26', titleKey: 'duaDebt',         icon: 'currency-usd-off',     pack: 'mci', color: '#EF4444' },
  { id: '27', titleKey: 'duaMenstruation', icon: 'water-percent',        pack: 'mci', color: '#EC4899' },
  { id: '28', titleKey: 'duaDeceased',     icon: 'grave-stone',          pack: 'mci', color: '#6B7280' },
  { id: '29', titleKey: 'duaHajjUmrah',    icon: 'kaaba',                pack: 'fa5', color: '#10B981' },
  { id: '30', titleKey: 'duaRamadan',      icon: 'fanos-ramadan',        pack: 'custom', color: '#8B5CF6' },
  { id: '31', titleKey: 'duaNature',       icon: 'leaf-outline',         pack: 'ion', color: '#10B981' },
  { id: '32', titleKey: 'duaEtiquette',    icon: 'handshake-outline',    pack: 'mci', color: '#3B82F6' },
  { id: '33', titleKey: 'duaGuidance',     icon: 'compass-outline',      pack: 'ion', color: '#F59E0B' },
];

const FEELINGS_DATA = [
  { id: 'angry', emoji: '😠', titleKey: 'feelingAngry', defaultTitle: 'Angry', categories: ['25', '3'] },
  { id: 'anxious', emoji: '😰', titleKey: 'feelingAnxious', defaultTitle: 'Anxious', categories: ['24', '3'] },
  { id: 'bored', emoji: '😑', titleKey: 'feelingBored', defaultTitle: 'Bored', categories: ['17', '18'] },
  { id: 'confident', emoji: '😎', titleKey: 'feelingConfident', defaultTitle: 'Confident', categories: ['7', '20'] },
  { id: 'confused', emoji: '😕', titleKey: 'feelingConfused', defaultTitle: 'Confused', categories: ['33'] },
  { id: 'content', emoji: '😌', titleKey: 'feelingContent', defaultTitle: 'Content', categories: ['20'] },
  { id: 'depressed', emoji: '😔', titleKey: 'feelingDepressed', defaultTitle: 'Depressed', categories: ['24', '23'] },
  { id: 'doubtful', emoji: '🤨', titleKey: 'feelingDoubtful', defaultTitle: 'Doubtful', categories: ['18', '33'] },
  { id: 'grateful', emoji: '🤲', titleKey: 'feelingGrateful', defaultTitle: 'Grateful', categories: ['20', '7'] },
  { id: 'greedy', emoji: '🤑', titleKey: 'feelingGreedy', defaultTitle: 'Greedy', categories: ['16', '8'] },
  { id: 'guilty', emoji: '😞', titleKey: 'feelingGuilty', defaultTitle: 'Guilty', categories: ['8'] },
  { id: 'happy', emoji: '😁', titleKey: 'feelingHappy', defaultTitle: 'Happy', categories: ['20', '7'] },
];

/* ── Individual Dua row inside Accordion ── */
const AccordionDuaRow = ({ dua, isLast, colors, isRTL, t, onPress }) => (
  <TouchableOpacity
    activeOpacity={0.7}
    style={[
      styles.duaRowItem,
      isRTL && styles.duaRowItemRTL,
      { borderBottomColor: isLast ? 'transparent' : colors.divider || 'rgba(120,120,120,0.1)' }
    ]}
    onPress={onPress}
  >
    <View style={[styles.duaRowItemLeft, isRTL && styles.duaRowItemLeftRTL]}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary }} />
      <Text style={[styles.duaRowTitle, { color: colors.textSecondary }, isRTL && styles.duaRowTitleRTL]} numberOfLines={2}>
        {t(`dua_${dua.id}_source`, { defaultValue: translateSource(dua.source, isRTL) })}
      </Text>
    </View>
    <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={16} color={colors.textSecondary} />
  </TouchableOpacity>
);

/* ── Accordion Category Card ── */
const AccordionCategoryCard = ({ category, isExpanded, onToggle, onDuaPress, onPlayAll, colors, isRTL, t }) => {
  const label = t(category.titleKey);
  const dataKey = DATA_KEY_MAP[category.id];
  const duas = duasData[dataKey] || [];

  return (
    <View style={[styles.accordionContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.accordionHeader, isRTL && styles.accordionHeaderRTL]}
        onPress={onToggle}
      >
        <View style={[styles.accordionHeaderLeft, isRTL && styles.accordionHeaderLeftRTL]}>
          <View style={[styles.accordionIconWrap, { backgroundColor: colors.primary + '15' }]}>
            {category.pack === 'custom' && category.icon === 'fanos-ramadan' ? (
              <FanosRamadanIcon size={21} color={colors.primary} />
            ) : category.pack === 'ion' ? (
              <Ionicons name={category.icon} size={20} color={colors.primary} />
            ) : category.pack === 'fa5' ? (
              <FontAwesome5 name={category.icon} size={18} color={colors.primary} />
            ) : (
              <MaterialCommunityIcons name={category.icon} size={20} color={colors.primary} />
            )}
          </View>
          <Text style={[styles.accordionTitle, { color: colors.text }, isRTL && styles.accordionTitleRTL]}>
            {label}
          </Text>
        </View>
        <View style={styles.accordionHeaderRight}>
          <TouchableOpacity 
            style={styles.playAllIconBtn} 
            onPress={(e) => {
              e.stopPropagation();
              onPlayAll(category);
            }}
          >
            <Ionicons name="play" size={16} color={colors.primary} style={{ marginLeft: isRTL ? 0 : 2, marginRight: isRTL ? 2 : 0 }} />
          </TouchableOpacity>
          <Ionicons name={isExpanded ? "chevron-up" : "chevron-down"} size={20} color={colors.textSecondary} />
        </View>
      </TouchableOpacity>
      
      {isExpanded && (
        <View style={styles.accordionContent}>
          <TouchableOpacity
            style={[styles.playAllExpandedBtn, { backgroundColor: colors.primary }]}
            onPress={() => onPlayAll(category)}
            activeOpacity={0.8}
          >
            <Ionicons name="play-circle" size={20} color="#FFF" />
            <Text style={styles.playAllExpandedText}>{t('playAll', { defaultValue: 'Play All' })}</Text>
          </TouchableOpacity>
          {duas.map((dua, index) => (
            <AccordionDuaRow
              key={dua.id}
              dua={dua}
              isLast={index === duas.length - 1}
              colors={colors}
              isRTL={isRTL}
              t={t}
              onPress={() => onDuaPress(dua, index, duas, category)}
            />
          ))}
        </View>
      )}
    </View>
  );
};

/* ── Feeling Emoji Card ── */
const FeelingCard = ({ feeling, onPress, colors, isRTL, t }) => (
  <TouchableOpacity
    activeOpacity={0.8}
    style={[styles.feelingCard, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}
    onPress={onPress}
  >
    <Text style={styles.feelingEmoji}>{feeling.emoji}</Text>
    <Text style={[styles.feelingText, { color: colors.text }]} numberOfLines={2}>
      {t(feeling.titleKey, { defaultValue: feeling.defaultTitle })}
    </Text>
  </TouchableOpacity>
);

/* ── Flat Dua Row for Bookmarks/Search ── */
const FlatDuaRow = React.memo(({ dua, onPress, colors, isRTL, t }) => {
  const iconComponent = (
    <View style={[styles.iconWrap, { backgroundColor: colors.primary + '20', borderRadius: 12, width: 48, height: 48, justifyContent: 'center', alignItems: 'center' }]}>
      <Ionicons name="document-text-outline" size={24} color={colors.primary} />
    </View>
  );

  return (
    <GenericListItem
      iconComponent={iconComponent}
      title={t(`dua_${dua.id}_source`, { defaultValue: translateSource(dua.source, isRTL) })}
      subtitle={isRTL ? dua.arabic : t(`dua_${dua.id}_translation`, { defaultValue: dua.translation })}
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

  const [activeTab, setActiveTab] = useState('general'); // 'general' | 'feelings' | 'favourites'
  const [expandedCategoryId, setExpandedCategoryId] = useState(null);
  
  const [selectedCustomDuas, setSelectedCustomDuas] = useState(null);
  const [selectedDuaIndex, setSelectedDuaIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [storyCategory, setStoryCategory] = useState(null);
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
    if (activeTab === 'favourites') {
      loadSavedDuas();
    }
  }, [activeTab]);

  const toggleCategory = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedCategoryId(prev => prev === id ? null : id);
  };

  const handleDuaPress = (dua, index = 0, fullList = null, category = null) => {
    setSelectedCustomDuas(fullList || [dua]);
    setSelectedDuaIndex(index >= 0 ? index : 0);
    setSelectedCategory(category || null);
  };

  const handleFeelingPress = (feeling) => {
    const customDuas = feeling.categories.flatMap(catId => {
      const dataKey = DATA_KEY_MAP[catId];
      return duasData[dataKey] || [];
    });
    const uniqueDuas = Array.from(new Map(customDuas.map(item => [item.id, item])).values());
    setSelectedCustomDuas(uniqueDuas);
    setSelectedDuaIndex(0);
    setSelectedCategory({
      titleKey: feeling.titleKey,
      label: t(feeling.titleKey, { defaultValue: feeling.defaultTitle }),
      icon: 'heart-outline',
      pack: 'ion',
      color: colors.primary,
    });
  };

  const filteredDuasSearch = React.useMemo(() => {
    if (isSearchVisible && searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return allDuas.filter(dua => 
        (dua.arabic && dua.arabic.toLowerCase().includes(q)) ||
        (dua.translation && dua.translation.toLowerCase().includes(q)) ||
        (dua.transliteration && dua.transliteration.toLowerCase().includes(q))
      );
    }
    return [];
  }, [isSearchVisible, searchQuery, allDuas]);

  const tabs = [
    { key: 'general', label: t('general', { defaultValue: 'General' }), icon: 'apps-outline' },
    { key: 'feelings', label: t('feelings', { defaultValue: 'By Feelings' }), icon: 'happy-outline' },
    { key: 'favourites', label: t('favourites', { defaultValue: 'Favourites' }), icon: 'heart-outline' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* ── Title row ──────────────── */}
      <View style={[styles.headerRow, isRTL && styles.headerRowRTL]}>
        <Text style={[styles.title, { color: colors.text }, isRTL && { textAlign: 'right', fontFamily: 'Cairo_700Bold' }]}>
          {t('duasTitle')}
        </Text>
        <View style={[styles.headerIcons, isRTL && styles.headerIconsRTL]}>
          <TouchableOpacity 
            style={[styles.iconButton, { backgroundColor: isDark ? colors.surfaceElevated : '#FFFFFF' }, isSearchVisible && { shadowColor: colors.primary, elevation: 4 }]} 
            onPress={() => setIsSearchVisible(!isSearchVisible)}
          >
            <Ionicons name={isSearchVisible ? "close" : "search"} size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Pill Tabs */}
      {!isSearchVisible && (
        <View>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsScroll}
            style={isRTL ? { transform: [{ scaleX: -1 }] } : {}}
          >
            {tabs.map(tab => {
              const isActive = activeTab === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    styles.pillTab,
                    isRTL && styles.pillTabRTL,
                    { 
                      backgroundColor: isActive ? colors.primary : colors.surface,
                      borderColor: isActive ? colors.primary : colors.border
                    },
                    isRTL && { transform: [{ scaleX: -1 }] }
                  ]}
                  onPress={() => {
                    setActiveTab(tab.key);
                    setExpandedCategoryId(null);
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name={tab.icon} size={16} color={isActive ? '#FFFFFF' : colors.textSecondary} />
                  <Text style={[styles.pillTabText, { color: isActive ? '#FFFFFF' : colors.text }]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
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
            {(isSearchVisible && searchQuery.trim() !== '') ? (
              filteredDuasSearch.length > 0 ? (
                filteredDuasSearch.map((dua, index) => (
                  <FlatDuaRow
                    key={dua.id}
                    dua={dua}
                    colors={colors}
                    isRTL={isRTL}
                    t={t}
                    onPress={() => handleDuaPress(dua, index, filteredDuasSearch, null)}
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
            ) : activeTab === 'favourites' ? (
              savedDuas.length > 0 ? (
                savedDuas.map((saved, index) => {
                  const dua = allDuas.find(d => d.id === saved.id) || saved;
                  const fullSavedDuas = savedDuas.map(s => allDuas.find(d => d.id === s.id) || s);
                  return (
                    <FlatDuaRow
                      key={dua.id}
                      dua={dua}
                      colors={colors}
                      isRTL={isRTL}
                      t={t}
                      onPress={() => handleDuaPress(dua, index, fullSavedDuas, {
                        titleKey: 'favourites',
                        label: t('favourites', { defaultValue: 'Favourites' }),
                        icon: 'heart',
                        pack: 'ion',
                        color: '#EF4444',
                      })}
                    />
                  );
                })
              ) : (
                <View style={{ padding: 40, alignItems: 'center' }}>
                  <Ionicons name="heart-outline" size={48} color={colors.textSecondary} />
                  <Text style={{ color: colors.textSecondary, marginTop: 16, fontFamily: 'Cairo_600SemiBold', textAlign: 'center' }}>
                    {t('noSavedDuas', { defaultValue: 'No saved duas yet' })}
                  </Text>
                </View>
              )
            ) : activeTab === 'feelings' ? (
              <View style={[styles.feelingsGrid, isRTL && { flexDirection: 'row-reverse' }]}>
                {FEELINGS_DATA.map((feeling) => (
                  <FeelingCard
                    key={feeling.id}
                    feeling={feeling}
                    colors={colors}
                    isRTL={isRTL}
                    t={t}
                    onPress={() => handleFeelingPress(feeling)}
                  />
                ))}
              </View>
            ) : (
              DUA_CATEGORIES.filter(cat => activeTab === 'general').map((cat) => (
                <AccordionCategoryCard
                  key={cat.id}
                  category={cat}
                  isExpanded={expandedCategoryId === cat.id}
                  onToggle={() => toggleCategory(cat.id)}
                  onDuaPress={handleDuaPress}
                  onPlayAll={() => setStoryCategory(cat)}
                  colors={colors}
                  isRTL={isRTL}
                  t={t}
                />
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {/* Dua detail modal */}
      <DuaDetailModal
        visible={selectedCustomDuas !== null}
        category={selectedCategory}
        customDuas={selectedCustomDuas}
        initialIndex={selectedDuaIndex}
        customTitle={
          selectedCategory
            ? (selectedCategory.titleKey ? t(selectedCategory.titleKey, { defaultValue: selectedCategory.label }) : selectedCategory.label)
            : (activeTab === 'favourites' ? t('favourites') : t('duasTitle'))
        }
        customColor={selectedCategory?.color}
        customIcon={selectedCategory?.icon}
        customPack={selectedCategory?.pack}
        onClose={() => {
          setSelectedCustomDuas(null);
          setSelectedCategory(null);
          setSelectedDuaIndex(0);
        }}
        onBookmarksChanged={() => {
          if (activeTab === 'favourites') {
            loadSavedDuas();
          }
        }}
      />

      {/* Story Mode modal */}
      <DuaStoryModal
        visible={storyCategory !== null}
        duas={storyCategory ? (duasData[DATA_KEY_MAP[storyCategory.id]] || []) : []}
        categoryTitle={storyCategory ? t(storyCategory.titleKey) : ''}
        categoryColor={storyCategory?.color}
        onClose={() => setStoryCategory(null)}
      />
    </View>
  );
};

export default DuaScreen;

