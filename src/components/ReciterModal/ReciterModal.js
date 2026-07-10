import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, Modal, TouchableOpacity, ScrollView,
  FlatList, TextInput, StatusBar, ActivityIndicator,
} from 'react-native';
import { styles } from './ReciterModal.styles';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { getSelectedReciter, saveSelectedReciter } from '../../services/quranStorage';
import { ModalHeader } from '../ModalHeader';
import { arBold, arSemi, arReg } from '../../theme/fonts';

/* ══════════════════════════════════════
   Reciters Data
   Audio: mp3quran.net / everyayah.com / quran.com CDN
   All URLs point to Surah Al-Fatiha (001)
   ══════════════════════════════════════ */
export const RECITERS = [
  { id: 'ar.alafasy',           nameEn: 'Mishary Rashid Alafasy',      nameAr: 'مشاري راشد العفاسي',       style: 'Murattal', country: '🇰🇼 Kuwait',        color: '#1B9E8E', audio: 'https://server8.mp3quran.net/afs/001.mp3' },
  { id: 'ar.abdurrahmaansudais',nameEn: 'Abdul Rahman Al-Sudais',      nameAr: 'عبدالرحمن السديس',          style: 'Murattal', country: '🇸🇦 Saudi Arabia',  color: '#6366F1', audio: 'https://server11.mp3quran.net/sds/001.mp3' },
  { id: 'ar.saoodshuraym',      nameEn: 'Saud Al-Shuraim',             nameAr: 'سعود الشريم',                style: 'Murattal', country: '🇸🇦 Saudi Arabia',  color: '#EC4899', audio: 'https://server7.mp3quran.net/shur/001.mp3' },
  { id: 'ar.minshawi',          nameEn: 'Mohamed Siddiq El-Minshawi',  nameAr: 'محمد صديق المنشاوي',        style: 'Murattal', country: '🇪🇬 Egypt',         color: '#B45309', audio: 'https://server10.mp3quran.net/minshawi/001.mp3' },
  { id: 'ar.minshawimujawwad',  nameEn: 'El-Minshawi (Mujawwad)',      nameAr: 'محمد صديق المنشاوي - مجود', style: 'Mujawwad', country: '🇪🇬 Egypt',         color: '#F59E0B', audio: 'https://server10.mp3quran.net/minsh/001.mp3' },
  { id: 'ar.husary',            nameEn: 'Mahmoud Khalil Al-Husary',    nameAr: 'محمود خليل الحصري',          style: 'Murattal', country: '🇪🇬 Egypt',         color: '#8B5CF6', audio: 'https://server13.mp3quran.net/husr/001.mp3' },
  { id: 'ar.husarymujawwad',    nameEn: 'Al-Husary (Mujawwad)',        nameAr: 'الحصري - مجود',              style: 'Mujawwad', country: '🇪🇬 Egypt',         color: '#1D4ED8', audio: 'https://server13.mp3quran.net/husr_2/001.mp3' },
  { id: 'ar.abdulbasitmurattal',nameEn: 'Abdul Basit (Murattal)',      nameAr: 'عبدالباسط - مرتل',           style: 'Murattal', country: '🇪🇬 Egypt',         color: '#047857', audio: 'https://server7.mp3quran.net/basit_2/001.mp3' },
  { id: 'ar.abdulsamad',        nameEn: 'Abdul Basit Abdul Samad',     nameAr: 'عبدالباسط عبدالصمد',         style: 'Mujawwad', country: '🇪🇬 Egypt',         color: '#10B981', audio: 'https://server7.mp3quran.net/basit/001.mp3' },
  { id: 'ar.ahmedajamy',        nameEn: 'Ahmed Al Ajmi',               nameAr: 'أحمد العجمي',                style: 'Murattal', country: '🇰🇼 Kuwait',        color: '#3B82F6', audio: 'https://server10.mp3quran.net/ajm/001.mp3' },
  { id: 'ar.mahermuaiqly',      nameEn: 'Maher Al Mueaqly',            nameAr: 'ماهر المعيقلي',              style: 'Murattal', country: '🇸🇦 Saudi Arabia',  color: '#D946EF', audio: 'https://server12.mp3quran.net/maher/001.mp3' },
  { id: 'ar.hanirifai',         nameEn: 'Hani Ar-Rifai',               nameAr: 'هاني الرفاعي',               style: 'Murattal', country: '🇸🇦 Saudi Arabia',  color: '#84CC16', audio: 'https://server8.mp3quran.net/hani/001.mp3' },
  { id: 'ar.abdullahbasfar',    nameEn: 'Abdullah Basfar',             nameAr: 'عبدالله بصفر',               style: 'Murattal', country: '🇸🇦 Saudi Arabia',  color: '#7C3AED', audio: 'https://server7.mp3quran.net/basfer/001.mp3' },
  { id: 'ar.muhammadayyoub',    nameEn: 'Muhammad Ayyub',              nameAr: 'محمد أيوب',                   style: 'Murattal', country: '🇸🇦 Saudi Arabia',  color: '#0D9488', audio: 'https://server8.mp3quran.net/ayyub/001.mp3' },
  { id: 'ar.shaatree',          nameEn: 'Abu Bakr Al-Shatri',          nameAr: 'أبوبكر الشاطري',             style: 'Murattal', country: '🇸🇦 Saudi Arabia',  color: '#E11D48', audio: 'https://server11.mp3quran.net/shatri/001.mp3' },
  { id: 'ar.hudhaify',          nameEn: 'Ali Al-Hudhaify',             nameAr: 'علي الحذيفي',                style: 'Murattal', country: '🇸🇦 Saudi Arabia',  color: '#4F46E5', audio: 'https://server6.mp3quran.net/hthfi/001.mp3' },
  { id: 'ar.aymanswoaid',       nameEn: 'Ayman Swaid',                 nameAr: 'أيمن سويد',                   style: 'Murattal', country: '🇸🇾 Syria',         color: '#C026D3', audio: 'https://server8.mp3quran.net/ayman/001.mp3' },
  { id: 'en.walk',              nameEn: 'Ibrahim Walk',                nameAr: 'إبراهيم ووك',                 style: 'Translation', country: '🇬🇧 English',      color: '#475569', audio: null },
  { id: 'fr.leclerc',           nameEn: 'Youssouf Leclerc',            nameAr: 'يوسف لوكلير',                 style: 'Translation', country: '🇫🇷 French',       color: '#475569', audio: null },
  { id: 'ur.khan',              nameEn: 'Shamshad Ali Khan',           nameAr: 'شمشاد علي خان',               style: 'Translation', country: '🇵🇰 Urdu',         color: '#475569', audio: null },
  { id: 'ru.kuliev-audio',      nameEn: 'Elmir Kuliev',                nameAr: 'المير كوليف',                 style: 'Translation', country: '🇷🇺 Russian',      color: '#475569', audio: null },
  { id: 'zh.chinese',           nameEn: 'Chinese',                     nameAr: 'صيني',                        style: 'Translation', country: '🇨🇳 Chinese',      color: '#475569', audio: null },
  { id: 'kk.khalifahaltai-audio',nameEn:'Khalifah Altai',              nameAr: 'خليفة الطائي',                style: 'Translation', country: '🇰🇿 Kazakh',       color: '#475569', audio: null },
  { id: 'tr.vakfi-audio',       nameEn: 'Diyanet Vakfı',               nameAr: 'وقف الديانة',                  style: 'Translation', country: '🇹🇷 Turkish',      color: '#475569', audio: null },
  { id: 'fa.hedayatfarfooladvand',nameEn:'Fooladvand - Hedayatfar',    nameAr: 'فولادوند - هدايتفر',          style: 'Translation', country: '🇮🇷 Persian',      color: '#475569', audio: null },
];

/* ══════════════════════════════════════
   ReciterModal
   ══════════════════════════════════════ */
const ReciterModal = ({ visible, onClose }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('ar.alafasy');
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [playingId, setPlayingId] = useState(null);
  const [loadingId, setLoadingId] = useState(null);
  const [brokenIds, setBrokenIds] = useState(new Set());
  const [validating, setValidating] = useState(false);
  const soundRef = useRef(null);
  const validatedRef = useRef(false);

  /* Extract unique countries for filter */
  const countries = useMemo(() => {
    const set = new Set(RECITERS.map(r => r.country));
    return Array.from(set);
  }, []);

  /* Load saved reciter */
  useEffect(() => {
    (async () => {
      const saved = await getSelectedReciter();
      if (saved && saved.id) setSelectedId(saved.id);
    })();
  }, [visible]);

  /* Validate audio URLs when modal opens (once) */
  useEffect(() => {
    if (!visible || validatedRef.current) return;
    validatedRef.current = true;
    setValidating(true);

    const checkAll = async () => {
      const broken = new Set();
      const checks = RECITERS.filter(r => r.audio).map(async (r) => {
        try {
          const res = await fetch(r.audio, { method: 'HEAD' });
          if (!res.ok) broken.add(r.id);
        } catch {
          broken.add(r.id);
        }
      });
      await Promise.allSettled(checks);
      setBrokenIds(broken);
      setValidating(false);
    };
    checkAll();
  }, [visible]);

  /* Cleanup audio on close */
  useEffect(() => {
    if (!visible) stopAudio();
  }, [visible]);

  const stopAudio = useCallback(async () => {
    if (soundRef.current) {
      try {
        soundRef.current.pause();
        soundRef.current.remove();
      } catch (e) {}
      soundRef.current = null;
    }
    setPlayingId(null);
    setLoadingId(null);
  }, []);

  const playPreview = useCallback(async (reciter) => {
    /* If already playing this reciter, stop */
    if (playingId === reciter.id) {
      await stopAudio();
      return;
    }

    /* Stop any current playback */
    await stopAudio();
    setLoadingId(reciter.id);

    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: false,
      });

      const player = createAudioPlayer(reciter.audio);
      player.addListener('playbackStatusUpdate', (status) => {
        if (status.didJustFinish) {
          setPlayingId(null);
          setLoadingId(null);
        }
      });
      
      soundRef.current = player;
      player.play();
      
      setPlayingId(reciter.id);
      setLoadingId(null);
    } catch (e) {
      /* Mark as broken on playback failure too */
      setBrokenIds(prev => new Set([...prev, reciter.id]));
      setLoadingId(null);
      setPlayingId(null);
    }
  }, [playingId, stopAudio]);

  const selectReciter = useCallback(async (reciter) => {
    setSelectedId(reciter.id);
    await saveSelectedReciter({
      id: reciter.id,
      name: reciter.nameEn
    });
  }, []);

  /* Filter reciters — exclude broken + apply search + country */
  const filtered = RECITERS.filter((r) => {
    if (brokenIds.has(r.id)) return false;
    if (selectedCountry && r.country !== selectedCountry) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return r.nameEn.toLowerCase().includes(q) || r.nameAr.includes(q);
  });

  const bgSubtle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';

  const renderReciter = useCallback(({ item: r, index }) => {
    const isSelected = selectedId === r.id;
    const isPlaying = playingId === r.id;
    const isLoading = loadingId === r.id;
    const rank = index + 1;

    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => selectReciter(r)}
        style={[
          styles.reciterCard,
          {
            backgroundColor: isSelected
              ? (isDark ? r.color + '15' : r.color + '08')
              : bgSubtle,
            borderWidth: isSelected ? 1.5 : 0,
            borderColor: isSelected ? r.color + '40' : 'transparent',
          },
          isRTL && styles.rowRTL,
        ]}
      >
        {/* Rank number */}
        <View style={[styles.reciterAvatar, { backgroundColor: isSelected ? r.color : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)') }]}>
          <Text style={[styles.rankNumber, { color: isSelected ? '#FFFFFF' : colors.textSecondary }]}>
            {rank}
          </Text>
        </View>

        {/* Info */}
        <View style={[styles.reciterInfo, isRTL && { alignItems: 'flex-end' }]}>
          <Text style={[
            styles.reciterName,
            { color: isSelected ? r.color : colors.text },
            isRTL && [styles.textRTL, arSemi],
          ]}>
            {isRTL ? r.nameAr : r.nameEn}
          </Text>
          <Text style={[styles.reciterStyle, { color: colors.textSecondary }, isRTL && [styles.textRTL, arReg]]}>
            {r.style} • {r.country}
          </Text>
        </View>

        {/* Selected badge */}
        {isSelected ? (
          <View style={[styles.selectedBadge, { backgroundColor: r.color }]}>
            <Text style={[styles.selectedText, isRTL && arBold]}>{t('reciterSelected')}</Text>
          </View>
        ) : null}

        {/* Play/Stop button — only show for reciters with audio */}
        {r.audio ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => playPreview(r)}
            style={[styles.playBtn, { backgroundColor: isPlaying ? r.color + '20' : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)') }]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={r.color} />
            ) : (
              <Ionicons
                name={isPlaying ? 'stop' : 'play'}
                size={16}
                color={isPlaying ? r.color : colors.textSecondary}
              />
            )}
          </TouchableOpacity>
        ) : null}
      </TouchableOpacity>
    );
  }, [selectedId, playingId, loadingId, isRTL, isDark, colors, bgSubtle, t, selectReciter, playPreview]);

  const playingReciter = RECITERS.find(r => r.id === playingId);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 10 }]}>

        {/* ── Header ── */}
        <ModalHeader title={t('reciterTitle')} onClose={onClose} isRTL={isRTL} />

        {/* ── Search ── */}
        <View style={[styles.searchWrap, { backgroundColor: bgSubtle }, isRTL && styles.rowRTL]}>
          <Ionicons name="search" size={18} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }, isRTL && [styles.textRTL, arReg]]}
            placeholder={t('reciterSearch')}
            placeholderTextColor={colors.textSecondary}
            value={search}
            onChangeText={setSearch}
            textAlign={isRTL ? 'right' : 'left'}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* ── Nationality Filter ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.filterRow, isRTL && { flexDirection: 'row-reverse' }]}
          style={{ flexGrow: 0, marginBottom: 10 }}
        >
          <TouchableOpacity
            onPress={() => setSelectedCountry(null)}
            activeOpacity={0.7}
            style={[
              styles.filterChip,
              {
                backgroundColor: !selectedCountry
                  ? colors.primary
                  : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)'),
              },
            ]}
          >
            <Text style={[
              styles.filterChipText,
              { color: !selectedCountry ? '#FFF' : colors.textSecondary },
              isRTL && arSemi,
            ]}>
              {t('reciterAll')}
            </Text>
          </TouchableOpacity>
          {countries.map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => setSelectedCountry(selectedCountry === c ? null : c)}
              activeOpacity={0.7}
              style={[
                styles.filterChip,
                {
                  backgroundColor: selectedCountry === c
                    ? colors.primary
                    : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)'),
                },
              ]}
            >
              <Text style={[
                styles.filterChipText,
                { color: selectedCountry === c ? '#FFF' : colors.textSecondary },
              ]}>
                {c}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Now Playing bar ── */}
        {playingReciter ? (
          <View style={[styles.nowPlayingBar, { backgroundColor: playingReciter.color + '12' }, isRTL && styles.rowRTL]}>
            <View style={[styles.nowPlayingDot, { backgroundColor: playingReciter.color }]} />
            <Text style={[styles.nowPlayingText, { color: playingReciter.color }, isRTL && [styles.textRTL, arSemi]]}>
              {t('reciterNowPlaying', { name: isRTL ? playingReciter.nameAr : playingReciter.nameEn })}
            </Text>
            <TouchableOpacity
              style={[styles.stopBtn, { backgroundColor: playingReciter.color + '20' }]}
              onPress={stopAudio}
              activeOpacity={0.7}
            >
              <Ionicons name="stop" size={14} color={playingReciter.color} />
            </TouchableOpacity>
          </View>
        ) : null}

        {/* ── Reciter list ── */}
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderReciter}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View>
              <Text style={[styles.sectionLabel, { color: colors.textSecondary }, isRTL && [styles.textRTL, arSemi]]}>
                {validating ? t('reciterValidating') : t('reciterCount', { count: filtered.length })}
              </Text>
              {validating ? (
                <ActivityIndicator size="small" color={colors.primary} style={{ marginBottom: 12 }} />
              ) : null}
            </View>
          }
          ListEmptyComponent={
            <Text style={[{ textAlign: 'center', color: colors.textSecondary, marginTop: 40, fontSize: 14 }, isRTL && arReg]}>
              {t('reciterNoResults')}
            </Text>
          }
        />
      </View>
    </Modal>
  );
};

export default ReciterModal;
