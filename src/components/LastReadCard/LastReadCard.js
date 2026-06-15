import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styles } from './LastReadCard.styles';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { getLastRead, getCachedChapters } from '../../services/quranStorage';
import { formatNumber } from '../../utils/formatUtils';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

const LastReadCard = ({ onContinue }) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const [surahName, setSurahName] = useState('');
  const [juzNum, setJuzNum] = useState(1);
  const [ayahNum, setAyahNum] = useState(1);
  const [hasRead, setHasRead] = useState(null); // null = loading, true/false

  const loadLastRead = useCallback(async () => {
    const read = await getLastRead();
    if (read) {
      setHasRead(true);
      setAyahNum(read.ayahNumber);
      setJuzNum(read.juz || 1);
      
      const chapters = await getCachedChapters();
      if (chapters && read.surahId) {
        const list = Array.isArray(chapters) ? chapters : (chapters.data || []);
        const ch = list.find(c => c.number === read.surahId);
        if (ch) {
          setSurahName(isRTL ? ch.arabicName : ch.name);
        } else {
          setSurahName(read.surahName || '');
        }
      } else {
        setSurahName(read.surahName || '');
      }
    } else {
      setHasRead(false);
    }
  }, [isRTL]);

  useFocusEffect(
    useCallback(() => {
      loadLastRead();
    }, [loadLastRead])
  );

  // Still loading
  if (hasRead === null) return null;

  // No last read — show "Start Reciting" card
  if (!hasRead) {
    return (
      <TouchableOpacity activeOpacity={0.85} onPress={onContinue}>
        <View style={[
          styles.startCard, 
          { backgroundColor: colors.surface, shadowColor: colors.cardShadow },
          isRTL && styles.rowRTL
        ]}>
          <View style={[styles.startIconWrap, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="book-outline" size={26} color={colors.primary} />
          </View>
          <View style={[styles.startTextBlock, isRTL && { alignItems: 'flex-end', marginRight: 14, marginLeft: 0 }]}>
            <Text style={[styles.startTitle, { color: colors.text }, isRTL && { textAlign: 'right' }]}>
              {t('startRecitingTitle')}
            </Text>
            <Text style={[styles.startSub, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>
              {t('startRecitingSub')}
            </Text>
          </View>
          <Ionicons
            name={isRTL ? 'chevron-back' : 'chevron-forward'}
            size={22}
            color={colors.textSecondary}
          />
        </View>
      </TouchableOpacity>
    );
  }

  // Has last read — show normal card
  const label = `${surahName} : ${formatNumber(ayahNum, isRTL)}`;
  const juzLabel = `${t('juz')} ${formatNumber(juzNum, isRTL)}`;

  return (
    <View style={[
      styles.card, 
      { backgroundColor: colors.surface, shadowColor: colors.cardShadow },
      isRTL && styles.rowRTL
    ]}>
      <View style={[styles.leftContent, isRTL && { alignItems: 'flex-end' }]}>
        <Text style={[styles.label, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>{t('lastRead')}</Text>
        <View style={[styles.infoRow, isRTL && styles.rowRTL]}>
          <View style={[styles.bookIcon, { backgroundColor: colors.primaryLight }]}>
            <Text style={styles.iconText}>📖</Text>
          </View>
          <View style={[styles.textGroup, isRTL && styles.textGroupRTL]}>
            <Text style={[styles.surahName, { color: colors.text }]}>{label}</Text>
            <Text style={[styles.juzTag, { color: colors.textSecondary }]}>{juzLabel}</Text>
          </View>
        </View>
      </View>
      <TouchableOpacity
        style={[styles.continueBtn, { backgroundColor: colors.primary }]}
        activeOpacity={0.8}
        onPress={onContinue}
      >
        <Text style={styles.continueText}>{t('continue')}</Text>
      </TouchableOpacity>
    </View>
  );
};


export default LastReadCard;
