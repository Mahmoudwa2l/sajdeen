import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  FlatList, TextInput, StatusBar, ActivityIndicator,
} from 'react-native';
import { styles } from './ReciterModal.styles';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

const RECITER_KEY = '@sajdeen_selected_reciter';

/* ── Arabic font helpers ── */
const arBold = { fontFamily: 'Cairo_700Bold' };
const arSemi = { fontFamily: 'Cairo_600SemiBold' };
const arReg  = { fontFamily: 'Cairo_400Regular' };

/* ══════════════════════════════════════
   Reciters Data
   Audio: mp3quran.net / everyayah.com / quran.com CDN
   All URLs point to Surah Al-Fatiha (001)
   ══════════════════════════════════════ */
const RECITERS = [
  { id: 'mishari',    nameEn: 'Mishary Rashid Alafasy',      nameAr: 'مشاري راشد العفاسي',       style: 'Murattal',  country: '🇰🇼 Kuwait',        color: '#1B9E8E', audio: 'https://server8.mp3quran.net/afs/001.mp3' },
  { id: 'sudais',     nameEn: 'Abdul Rahman Al-Sudais',      nameAr: 'عبدالرحمن السديس',          style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#6366F1', audio: 'https://server11.mp3quran.net/sds/001.mp3' },
  { id: 'shuraim',    nameEn: 'Saud Al-Shuraim',             nameAr: 'سعود الشريم',                style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#EC4899', audio: 'https://server7.mp3quran.net/shur/001.mp3' },
  { id: 'minshawi',   nameEn: 'Mohamed Siddiq El-Minshawi',  nameAr: 'محمد صديق المنشاوي',        style: 'Mujawwad',  country: '🇪🇬 Egypt',         color: '#F59E0B', audio: 'https://server10.mp3quran.net/minsh/001.mp3' },
  { id: 'husary',     nameEn: 'Mahmoud Khalil Al-Husary',    nameAr: 'محمود خليل الحصري',          style: 'Murattal',  country: '🇪🇬 Egypt',         color: '#8B5CF6', audio: 'https://server13.mp3quran.net/husr/001.mp3' },
  { id: 'abdulbaset', nameEn: 'Abdul Basit Abdul Samad',     nameAr: 'عبدالباسط عبدالصمد',         style: 'Mujawwad',  country: '🇪🇬 Egypt',         color: '#10B981', audio: 'https://server7.mp3quran.net/basit/001.mp3' },
  { id: 'ajamy',      nameEn: 'Ahmed Al Ajmi',               nameAr: 'أحمد العجمي',                style: 'Murattal',  country: '🇰🇼 Kuwait',        color: '#3B82F6', audio: 'https://server10.mp3quran.net/ajm/001.mp3' },
  { id: 'maher',      nameEn: 'Maher Al Mueaqly',            nameAr: 'ماهر المعيقلي',              style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#D946EF', audio: 'https://server12.mp3quran.net/maher/001.mp3' },
  { id: 'ghamdi',     nameEn: 'Saad Al-Ghamdi',              nameAr: 'سعد الغامدي',                style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#F97316', audio: 'https://server7.mp3quran.net/s_gmd/001.mp3' },
  { id: 'budair',     nameEn: 'Abdullah Al-Budair',          nameAr: 'عبدالله البعيجان',           style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#14B8A6', audio: 'https://server6.mp3quran.net/bdr/001.mp3' },
  { id: 'tablawi',    nameEn: 'Mohamed Al-Tablawi',          nameAr: 'محمد الطبلاوي',              style: 'Mujawwad',  country: '🇪🇬 Egypt',         color: '#A855F7', audio: 'https://server12.mp3quran.net/tblawi/001.mp3' },
  { id: 'dosari',     nameEn: 'Yasser Al-Dosari',            nameAr: 'ياسر الدوسري',               style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#EF4444', audio: 'https://server11.mp3quran.net/yasser/001.mp3' },
  { id: 'fares',      nameEn: 'Fares Abbad',                 nameAr: 'فارس عباد',                  style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#0EA5E9', audio: 'https://server8.mp3quran.net/frs_a/001.mp3' },
  { id: 'hani',       nameEn: 'Hani Ar-Rifai',               nameAr: 'هاني الرفاعي',               style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#84CC16', audio: 'https://server8.mp3quran.net/hani/001.mp3' },
  { id: 'juhany',     nameEn: 'Abdullah Al-Juhany',          nameAr: 'عبدالله الجهني',             style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#F43F5E', audio: 'https://server11.mp3quran.net/a_jhn/001.mp3' },
  { id: 'banna',      nameEn: 'Mahmoud Ali Al-Banna',        nameAr: 'محمود علي البنا',            style: 'Murattal',  country: '🇪🇬 Egypt',         color: '#6D28D9', audio: 'https://server8.mp3quran.net/bna/001.mp3' },
  { id: 'qatami',     nameEn: 'Nasser Al-Qatami',            nameAr: 'ناصر القطامي',               style: 'Murattal',  country: '🇰🇼 Kuwait',        color: '#059669', audio: 'https://server6.mp3quran.net/qtm/001.mp3' },
  { id: 'idrees',     nameEn: 'Idrees Abkar',                nameAr: 'إدريس أبكر',                 style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#DC2626', audio: 'https://server8.mp3quran.net/idrees/001.mp3' },
  { id: 'basfar',     nameEn: 'Abdullah Basfar',             nameAr: 'عبدالله بصفر',               style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#7C3AED', audio: 'https://server7.mp3quran.net/basfer/001.mp3' },
  { id: 'khaled',     nameEn: 'Khaled Al-Qahtani',           nameAr: 'خالد القحطاني',              style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#2563EB', audio: 'https://server6.mp3quran.net/khaled/001.mp3' },
  { id: 'ayyoub',     nameEn: 'Muhammad Ayyub',              nameAr: 'محمد أيوب',                   style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#0D9488', audio: 'https://server8.mp3quran.net/ayyub/001.mp3' },
  { id: 'luhaidan',   nameEn: 'Muhammad Al-Luhaidan',        nameAr: 'محمد اللحيدان',              style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#7E22CE', audio: 'https://server6.mp3quran.net/lhdan/001.mp3' },
  { id: 'shhatri',    nameEn: 'Abu Bakr Al-Shatri',          nameAr: 'أبوبكر الشاطري',             style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#E11D48', audio: 'https://server11.mp3quran.net/shatri/001.mp3' },
  { id: 'kanaker',    nameEn: 'Tawfeeq As-Sayegh',          nameAr: 'توفيق الصايغ',               style: 'Murattal',  country: '🇸🇾 Syria',         color: '#CA8A04', audio: 'https://server12.mp3quran.net/tawfeeq/001.mp3' },
  { id: 'hudhaify',   nameEn: 'Ali Al-Hudhaify',             nameAr: 'علي الحذيفي',                style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#4F46E5', audio: 'https://server6.mp3quran.net/hthfi/001.mp3' },
  { id: 'minshawimu', nameEn: 'El-Minshawi (Murattal)',      nameAr: 'المنشاوي - مرتل',           style: 'Murattal',  country: '🇪🇬 Egypt',         color: '#B45309', audio: 'https://server10.mp3quran.net/minshawi/001.mp3' },
  { id: 'jaber',      nameEn: 'Abdullah Awad Al-Juhani',     nameAr: 'عبدالله عواد الجهني',        style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#0284C7', audio: 'https://server9.mp3quran.net/juhani/001.mp3' },
  { id: 'ahmad_nfea', nameEn: 'Ahmad Al-Nafees',             nameAr: 'أحمد النفيس',                style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#16A34A', audio: 'https://server8.mp3quran.net/ahmad_nfea/001.mp3' },
  { id: 'salem',      nameEn: 'Salah Bukhatir',              nameAr: 'صلاح بوخاطر',                style: 'Murattal',  country: '🇦🇪 UAE',           color: '#9333EA', audio: 'https://server6.mp3quran.net/bukhatir/001.mp3' },
  { id: 'mshary2',    nameEn: 'Mishary (Recitation 2)',      nameAr: 'مشاري العفاسي - رواية ٢',   style: 'Murattal',  country: '🇰🇼 Kuwait',        color: '#0891B2', audio: 'https://server8.mp3quran.net/afs_2/001.mp3' },
  { id: 'sudais2',    nameEn: 'Al-Sudais (Taraweeh)',        nameAr: 'السديس - تراويح',            style: 'Taraweeh',  country: '🇸🇦 Saudi Arabia',  color: '#6D28D9', audio: 'https://server11.mp3quran.net/sds_2/001.mp3' },
  { id: 'muaiqly_t',  nameEn: 'Al-Mueaqly (Taraweeh)',      nameAr: 'المعيقلي - تراويح',          style: 'Taraweeh',  country: '🇸🇦 Saudi Arabia',  color: '#BE185D', audio: 'https://server12.mp3quran.net/maher_2/001.mp3' },
  { id: 'abdmohsen',  nameEn: 'Abdul Mohsin Al-Qasim',      nameAr: 'عبدالمحسن القاسم',           style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#15803D', audio: 'https://server6.mp3quran.net/qasm/001.mp3' },
  { id: 'zam',        nameEn: 'Saad Al-Zamil',               nameAr: 'سعد الزامل',                 style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#DB2777', audio: 'https://server7.mp3quran.net/s_zmil/001.mp3' },
  { id: 'tunaiji',    nameEn: 'Nabil Ar-Rifai',              nameAr: 'نبيل الرفاعي',               style: 'Murattal',  country: '🇸🇾 Syria',         color: '#EA580C', audio: 'https://server8.mp3quran.net/nabil/001.mp3' },
  { id: 'husary_mj',  nameEn: 'Al-Husary (Mujawwad)',        nameAr: 'الحصري - مجود',              style: 'Mujawwad',  country: '🇪🇬 Egypt',         color: '#1D4ED8', audio: 'https://server13.mp3quran.net/husr_2/001.mp3' },
  { id: 'basit_mrt',  nameEn: 'Abdul Basit (Murattal)',      nameAr: 'عبدالباسط - مرتل',           style: 'Murattal',  country: '🇪🇬 Egypt',         color: '#047857', audio: 'https://server7.mp3quran.net/basit_2/001.mp3' },
  { id: 'swaid',      nameEn: 'Ayman Swaid',                 nameAr: 'أيمن سويد',                   style: 'Murattal',  country: '🇸🇾 Syria',         color: '#C026D3', audio: 'https://server8.mp3quran.net/ayman/001.mp3' },
  { id: 'omar',       nameEn: 'Omar Al-Kazabri',             nameAr: 'عمر القزابري',               style: 'Warsh',     country: '🇲🇦 Morocco',       color: '#D97706', audio: 'https://server8.mp3quran.net/omar_k/001.mp3' },
  { id: 'mansour',    nameEn: 'Mansour Al-Salimi',           nameAr: 'منصور السالمي',              style: 'Murattal',  country: '🇸🇦 Saudi Arabia',  color: '#4338CA', audio: 'https://server12.mp3quran.net/mansour_salmi/001.mp3' },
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
  const [selectedId, setSelectedId] = useState('mishari');
  const [playingId, setPlayingId] = useState(null);
  const [loadingId, setLoadingId] = useState(null);
  const [brokenIds, setBrokenIds] = useState(new Set());
  const [validating, setValidating] = useState(false);
  const soundRef = useRef(null);
  const validatedRef = useRef(false);

  /* Load saved reciter */
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(RECITER_KEY);
      if (saved) setSelectedId(saved);
    })();
  }, []);

  /* Validate audio URLs when modal opens (once) */
  useEffect(() => {
    if (!visible || validatedRef.current) return;
    validatedRef.current = true;
    setValidating(true);

    const checkAll = async () => {
      const broken = new Set();
      const checks = RECITERS.map(async (r) => {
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
    await AsyncStorage.setItem(RECITER_KEY, reciter.id);
  }, []);

  /* Filter reciters — exclude broken + apply search */
  const filtered = RECITERS.filter((r) => {
    if (brokenIds.has(r.id)) return false;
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

        {/* Play/Stop button */}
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
      </TouchableOpacity>
    );
  }, [selectedId, playingId, loadingId, isRTL, isDark, colors, bgSubtle, t, selectReciter, playPreview]);

  const playingReciter = RECITERS.find(r => r.id === playingId);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 10 }]}>

        {/* ── Header ── */}
        <View style={[styles.header, isRTL && styles.rowRTL]}>
          <Text style={[styles.headerTitle, { color: colors.text }, isRTL && [styles.textRTL, arBold]]}>
            {t('reciterTitle')}
          </Text>
          <TouchableOpacity
            style={[styles.closeBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' }]}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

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
