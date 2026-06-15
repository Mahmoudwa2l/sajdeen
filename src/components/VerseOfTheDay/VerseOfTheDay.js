import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Share, Alert } from 'react-native';
import { styles } from './VerseOfTheDay.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import VerseShareModal from '../VerseShareModal';

const VERSES = [
  {
    arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    english: 'Indeed, with hardship comes ease.',
    reference: 'Ash-Sharh 94:6',
  },
  {
    arabic: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    english: 'And whoever relies upon Allah – then He is sufficient for him.',
    reference: 'At-Talaq 65:3',
  },
  {
    arabic: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    english: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.',
    reference: 'Al-Baqarah 2:152',
  },
  {
    arabic: 'وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ',
    english: 'And your Lord is going to give you, and you will be satisfied.',
    reference: 'Ad-Duha 93:5',
  },
  {
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    english: 'Our Lord, give us in this world that which is good and in the Hereafter that which is good and protect us from the punishment of the Fire.',
    reference: 'Al-Baqarah 2:201',
  },
];

const VerseOfTheDay = () => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const [saved, setSaved] = useState(false);
  const [shareModalVisible, setShareModalVisible] = useState(false);

  // Pick verse based on day of year
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000
  );
  const verse = VERSES[dayOfYear % VERSES.length];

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
