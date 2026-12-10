import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { styles } from './VerseOfTheDay.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import VerseShareModal from '../VerseShareModal';
import { fetchVerseOfTheDay } from '../../services/ummahApi';
import { getBookmarks, toggleBookmark, isBookmarked, subscribeToBookmarks } from '../../services/quranStorage';
import { surahs } from '../../data/surahs';
import { useFocusEffect } from 'expo-router';

const DEFAULT_FALLBACK_VERSE = {
  arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
  english: 'Indeed, with hardship comes ease.',
  reference: 'Ash-Sharh 94:6',
  surahNumber: 94,
  ayahNumber: 6,
  surahName: 'Ash-Sharh',
};

const getVerseMeta = (v) => {
  let surahId = v?.surahNumber ? Number(v.surahNumber) : null;
  let ayahNumber = v?.ayahNumber ? Number(v.ayahNumber) : null;
  let surahName = v?.surahName || '';

  if ((!surahId || !ayahNumber) && v?.reference) {
    const match = v.reference.match(/(\d+):(\d+)/);
    if (match) {
      surahId = Number(match[1]);
      ayahNumber = Number(match[2]);
    }
  }

  if (!surahId) surahId = 94;
  if (!ayahNumber) ayahNumber = 6;

  const foundSurah = (surahs || []).find((s) => s.number === surahId);
  if (foundSurah) {
    surahName = foundSurah.name;
  } else if (!surahName && v?.reference) {
    surahName = v.reference.replace(/\s*\d+:\d+.*$/, '').trim() || `Surah ${surahId}`;
  }

  return { surahId, ayahNumber, surahName };
};

const VerseOfTheDay = () => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const [saved, setSaved] = useState(false);
  const [shareModalVisible, setShareModalVisible] = useState(false);
  const [verse, setVerse] = useState(DEFAULT_FALLBACK_VERSE);

  const checkBookmarkStatus = useCallback(async (v) => {
    try {
      const { surahId, ayahNumber } = getVerseMeta(v);
      const bookmarks = await getBookmarks();
      setSaved(isBookmarked(bookmarks, surahId, ayahNumber));
    } catch (_) {}
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const dailyVerse = await fetchVerseOfTheDay();
      const currentVerse = dailyVerse || DEFAULT_FALLBACK_VERSE;
      if (active) {
        setVerse(currentVerse);
        await checkBookmarkStatus(currentVerse);
      }
    })();

    const unsubscribe = subscribeToBookmarks((updatedBookmarks) => {
      if (active) {
        setVerse((curr) => {
          const { surahId, ayahNumber } = getVerseMeta(curr);
          setSaved(isBookmarked(updatedBookmarks, surahId, ayahNumber));
          return curr;
        });
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [checkBookmarkStatus]);

  useFocusEffect(
    useCallback(() => {
      checkBookmarkStatus(verse);
    }, [verse, checkBookmarkStatus])
  );

  const handleShare = () => {
    setShareModalVisible(true);
  };

  const handleSave = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    const { surahId, ayahNumber, surahName } = getVerseMeta(verse);
    if (!surahId || !ayahNumber) return;

    try {
      const updatedBookmarks = await toggleBookmark({
        surahId,
        ayahNumber,
        surahName,
        arabic: verse.arabic,
      });

      const isNowSaved = isBookmarked(updatedBookmarks, surahId, ayahNumber);
      setSaved(isNowSaved);

      if (isNowSaved) {
        Alert.alert(
          t('saved', { defaultValue: 'Saved' }),
          t('verseSaved', { defaultValue: 'Verse saved to favorites' }),
          [{ text: t('ok', { defaultValue: 'OK' }) }]
        );
      }
    } catch (e) {
      console.warn('[VerseOfTheDay] handleSave error:', e);
    }
  };

  return (
    <LinearGradient
      colors={['#0F5046', '#1B9E8E']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      {/* Decorative corner ornaments */}
      <View style={styles.ornamentTopLeft}>
        <MaterialCommunityIcons name="star-four-points" size={16} color="rgba(255,255,255,0.12)" />
      </View>
      <View style={styles.ornamentBottomRight}>
        <MaterialCommunityIcons name="star-four-points" size={20} color="rgba(255,255,255,0.1)" />
      </View>

      {/* Header row */}
      <View style={[styles.headerRow, isRTL && styles.rowRTL]}>
        <View style={[styles.badge]}>
          <MaterialCommunityIcons name="book-open-variant" size={14} color="#FFFFFF" />
          <Text style={styles.badgeText}>{t('verseOfTheDay')}</Text>
        </View>
      </View>

      {/* Arabic text */}
      <Text style={styles.arabicText}>{verse.arabic}</Text>

      {/* Divider */}
      <View style={styles.divider} />

      {/* English translation */}
      <Text style={styles.englishText}>
        {"“"}{verse.english}{"”"}
      </Text>

      {/* Reference */}
      <Text style={styles.reference}>
        {"— "}{verse.reference}
      </Text>

      {/* Action buttons */}
      <View style={[styles.actions, isRTL && styles.rowRTL]}>
        <TouchableOpacity style={styles.actionBtn} onPress={handleShare} activeOpacity={0.7}>
          <Ionicons name="share-social-outline" size={18} color="#FFFFFF" />
          <Text style={styles.actionText}>{t('share')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn} onPress={handleSave} activeOpacity={0.7}>
          <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={18} color="#FFFFFF" />
          <Text style={styles.actionText}>{t('save')}</Text>
        </TouchableOpacity>
      </View>

      {/* Share Story Modal */}
      <VerseShareModal
        visible={shareModalVisible}
        onClose={() => setShareModalVisible(false)}
        verse={verse}
      />
    </LinearGradient>
  );
};


export default VerseOfTheDay;
