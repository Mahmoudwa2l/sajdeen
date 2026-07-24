import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Share, Alert } from 'react-native';
import { styles } from './VerseOfTheDay.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import VerseShareModal from '../VerseShareModal';
import { fetchVerseOfTheDay } from '../../services/ummahApi';

const DEFAULT_FALLBACK_VERSE = {
  arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
  english: 'Indeed, with hardship comes ease.',
  reference: 'Ash-Sharh 94:6',
};

const VerseOfTheDay = () => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const [saved, setSaved] = useState(false);
  const [shareModalVisible, setShareModalVisible] = useState(false);
  const [verse, setVerse] = useState(DEFAULT_FALLBACK_VERSE);

  useEffect(() => {
    let active = true;
    (async () => {
      const dailyVerse = await fetchVerseOfTheDay();
      if (active && dailyVerse) {
        setVerse(dailyVerse);
      }
    })();
    return () => { active = false; };
  }, []);

  const handleShare = () => {
    setShareModalVisible(true);
  };

  const handleSave = () => {
    setSaved(!saved);
    if (!saved) {
      Alert.alert(
        t('saved'),
        t('verseSaved'),
        [{ text: t('ok') }]
      );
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
