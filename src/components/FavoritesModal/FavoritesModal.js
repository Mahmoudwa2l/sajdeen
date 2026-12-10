import React, { useState, useEffect } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  FlatList, StatusBar, ActivityIndicator
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { styles } from './FavoritesModal.styles';
import { getBookmarks, toggleBookmark } from '../../services/quranStorage';
import { getSavedDuas, toggleSavedDua } from '../../services/duaStorage';
import duasData from '../../data/duasData';
import SurahScreen from '../../screens/SurahScreen';
import DuaDetailModal from '../DuaDetailModal';
import useChapters from '../../hooks/useChapters';

const FavoritesModal = ({ visible, onClose }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const { allChapters } = useChapters();

  const [activeTab, setActiveTab] = useState('quran'); // 'quran' or 'duas'
  const [quranFavs, setQuranFavs] = useState([]);
  const [duaFavs, setDuaFavs] = useState([]);
  const [loading, setLoading] = useState(false);

  const [selectedSurahId, setSelectedSurahId] = useState(null);
  const [selectedAyahNumber, setSelectedAyahNumber] = useState(null);
  const [selectedDua, setSelectedDua] = useState(null);
  const [selectedDuaIndex, setSelectedDuaIndex] = useState(0);

  // Flatten duas to find by id
  const allDuas = React.useMemo(() => Object.values(duasData).flat(), []);

  useEffect(() => {
    if (visible) {
      loadData();
    }
  }, [visible, activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'quran') {
        const b = await getBookmarks();
        setQuranFavs(b);
      } else {
        const saved = await getSavedDuas();
        // Map saved ids to actual dua objects
        const fullDuas = saved.map(s => {
          const found = allDuas.find(d => d.id === s.id);
          return found ? { ...found, savedAt: s.savedAt } : null;
        }).filter(Boolean);
        setDuaFavs(fullDuas);
      }
    } catch (e) {
      console.warn('Error loading favorites', e);
    } finally {
      setLoading(false);
    }
  };

  const removeQuranBookmark = async (item) => {
    const updated = await toggleBookmark(item);
    setQuranFavs(updated);
  };

  const removeDuaBookmark = async (item) => {
    const updated = await toggleSavedDua(item.id);
    const fullDuas = updated.map(s => {
      const found = allDuas.find(d => d.id === s.id);
      return found ? { ...found, savedAt: s.savedAt } : null;
    }).filter(Boolean);
    setDuaFavs(fullDuas);
  };

  const renderQuranItem = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => {
        setSelectedSurahId(item.surahId);
        setSelectedAyahNumber(item.ayahNumber);
      }}
      style={[styles.itemCard, { backgroundColor: colors.surface }, isRTL && styles.rowRTL]}
    >
      <View style={styles.itemTextContainer}>
        <Text style={[styles.itemTitle, { color: colors.text }, isRTL && styles.textRTL]}>
          {item.surahName} • Ayah {item.ayahNumber}
        </Text>
        <Text style={[styles.itemSubtitle, { color: colors.textSecondary }, isRTL && styles.textRTL]} numberOfLines={2}>
          {item.arabic}
        </Text>
      </View>
      <TouchableOpacity style={styles.iconBtn} onPress={() => removeQuranBookmark(item)}>
        <Ionicons name="trash-outline" size={20} color="#FF3B30" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderDuaItem = ({ item, index }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => {
        setSelectedDua(item);
        setSelectedDuaIndex(index);
      }}
      style={[styles.itemCard, { backgroundColor: colors.surface }, isRTL && styles.rowRTL]}
    >
      <View style={styles.itemTextContainer}>
        <Text style={[styles.itemTitle, { color: colors.text }, isRTL && styles.textRTL]} numberOfLines={1}>
          {item.source}
        </Text>
        <Text style={[styles.itemSubtitle, { color: colors.textSecondary }, isRTL && styles.textRTL]} numberOfLines={2}>
          {item.arabic || item.translation}
        </Text>
      </View>
      <TouchableOpacity style={styles.iconBtn} onPress={() => removeDuaBookmark(item)}>
        <Ionicons name="trash-outline" size={20} color="#FF3B30" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={[styles.modalContainer, { backgroundColor: colors.background, paddingTop: Math.max(insets.top, 44) }]}>
          <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

          {/* Top Bar */}
          <View style={[styles.topBar, { borderBottomColor: colors.border }, isRTL && styles.rowRTL]}>
            <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
              <Ionicons name={isRTL ? "chevron-forward" : "chevron-back"} size={26} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.topBarTitle, { color: colors.text }, isRTL && styles.textRTL]}>
              {t('favourites', { defaultValue: 'Favorites' })}
            </Text>
          </View>

          {/* Tabs */}
          <View style={[styles.tabsContainer, { borderBottomColor: colors.border }, isRTL && styles.rowRTL]}>
            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'quran' && { borderBottomWidth: 2, borderBottomColor: colors.primary }]}
              onPress={() => setActiveTab('quran')}
            >
              <Text style={[styles.tabText, { color: activeTab === 'quran' ? colors.primary : colors.textSecondary }]}>
                {t('quran')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, activeTab === 'duas' && { borderBottomWidth: 2, borderBottomColor: colors.primary }]}
              onPress={() => setActiveTab('duas')}
            >
              <Text style={[styles.tabText, { color: activeTab === 'duas' ? colors.primary : colors.textSecondary }]}>
                {t('duas')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* List */}
          {loading ? (
            <View style={styles.emptyContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <FlatList
              data={activeTab === 'quran' ? quranFavs : duaFavs}
              keyExtractor={(item, idx) => item.id ? item.id.toString() : `${item.surahId}-${item.ayahNumber}-${idx}`}
              renderItem={activeTab === 'quran' ? renderQuranItem : renderDuaItem}
              contentContainerStyle={styles.listContent}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Ionicons name="bookmark-outline" size={48} color={colors.border} />
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    {t('noResults', { defaultValue: 'No favorites yet' })}
                  </Text>
                </View>
              }
            />
          )}

          {/* Quran reader modal when opening a bookmark */}
          {selectedSurahId !== null && (
            <SurahScreen
              visible={true}
              surahNumber={selectedSurahId}
              initialAyahNumber={selectedAyahNumber}
              onClose={() => {
                setSelectedSurahId(null);
                setSelectedAyahNumber(null);
                loadData();
              }}
              onNavigate={(num) => {
                setSelectedAyahNumber(null);
                setSelectedSurahId(num);
              }}
              allChapters={allChapters}
            />
          )}

          {/* Dua detail modal when opening a dua favorite */}
          {selectedDua !== null && (
            <DuaDetailModal
              visible={true}
              customDuas={duaFavs}
              initialIndex={selectedDuaIndex}
              customTitle={t('favourites', { defaultValue: 'Favorites' })}
              customColor="#EF4444"
              customIcon="heart"
              customPack="ion"
              onClose={() => {
                setSelectedDua(null);
                setSelectedDuaIndex(0);
                loadData();
              }}
              onBookmarksChanged={loadData}
            />
          )}

        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default FavoritesModal;
