/**
 * MemorizationAyah — Renders a single Ayah card in Memorization Mode.
 *
 * The Arabic text is hidden behind a masked overlay. The user taps
 * the card to reveal the full text with a smooth fade animation.
 * Audio controls, bookmarks, and share actions remain functional.
 *
 * Props:
 *   ayah             {object}     — verse data { number, arabic, transliteration, translation, audioUrl }
 *   index            {number}     — position in list
 *   isActive         {boolean}    — whether this ayah is currently playing
 *   isPlaying        {boolean}    — player play state
 *   isRevealed       {boolean}    — whether the ayah text is revealed
 *   isBookmarked     {boolean}    — bookmark state
 *   onReveal         {function}   — callback to reveal this ayah
 *   onAyahPress      {function}   — play ayah audio
 *   onBookmarkAyah   {function}   — toggle bookmark
 *   onShareAyah      {function}   — share ayah
 *   onLayout         {function}   — for layout tracking
 *   colors           {object}     — theme colors
 *   isDark           {boolean}
 *   isRTL            {boolean}
 *   arabicFontSize   {number}
 */
import React, { useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { styles as surahStyles } from '../../screens/SurahScreen/SurahScreen.styles';
import { memStyles } from './MemorizationAyah.styles';

const MemorizationAyah = React.memo(({
  ayah,
  index,
  isActive,
  isPlaying,
  isRevealed,
  isBookmarked: bookmarked,
  onReveal,
  onAyahPress,
  onBookmarkAyah,
  onShareAyah,
  onLayout,
  colors,
  isDark,
  isRTL,
  arabicFontSize,
}) => {
  const { t } = useTranslation();
  const revealAnim = useRef(new Animated.Value(isRevealed ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(revealAnim, {
      toValue: isRevealed ? 1 : 0,
      duration: 350,
      useNativeDriver: true,
    }).start();
  }, [isRevealed]);

  // Interpolations for the reveal animation
  const hiddenOpacity = revealAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });
  const revealedOpacity = revealAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });
  const hiddenScale = revealAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.95],
  });
  const revealedScale = revealAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1.05, 1],
  });

  // Generate dot placeholder proportional to text length
  const dotCount = Math.min(Math.max(Math.ceil(ayah.arabic.length / 15), 3), 12);
  const dots = '● '.repeat(dotCount).trim();

  return (
    <View
      onLayout={onLayout}
      style={[
        surahStyles.ayahCard,
        { borderBottomColor: colors.border + '50' },
        isActive && { backgroundColor: colors.primary + '12' },
      ]}
    >
      {/* Badge row — same as reading mode */}
      <View style={surahStyles.ayahTopRow}>
        <View style={[surahStyles.badge, {
          borderColor: colors.primary + '55',
          backgroundColor: isActive ? colors.primary : colors.primary + '0D',
        }]}>
          <Text style={[surahStyles.badgeNum, { color: isActive ? '#FFF' : colors.primary }]}>
            {String(ayah.number)}
          </Text>
        </View>

        <View style={surahStyles.ayahActions}>
          <TouchableOpacity onPress={() => onShareAyah(ayah)} activeOpacity={0.7} style={surahStyles.ayahActionBtn}>
            <Ionicons name="share-social-outline" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onBookmarkAyah(ayah)} activeOpacity={0.7} style={surahStyles.ayahActionBtn}>
            <Ionicons
              name={bookmarked ? 'bookmark' : 'bookmark-outline'}
              size={18}
              color={bookmarked ? colors.primary : colors.textSecondary}
            />
          </TouchableOpacity>
          {!!ayah.audioUrl && (
            <TouchableOpacity onPress={() => onAyahPress(ayah, index)} activeOpacity={0.7} style={surahStyles.ayahActionBtn}>
              <Ionicons
                name={isActive && isPlaying ? 'pause-circle' : 'play-circle'}
                size={22}
                color={isActive ? colors.primary : colors.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Arabic text area — tappable to reveal */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => !isRevealed && onReveal(ayah.number)}
        disabled={isRevealed}
      >
        <View style={memStyles.textArea}>
          {/* Hidden state — dots */}
          <Animated.View
            style={[
              { ...StyleSheet.absoluteFillObject, justifyContent: 'center' },
              { opacity: hiddenOpacity, transform: [{ scale: hiddenScale }], zIndex: 2 },
            ]}
            pointerEvents={isRevealed ? 'none' : 'auto'}
          >
            <View style={[memStyles.maskedContainer, {
              backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
              borderColor: colors.primary + '25',
              flex: 1, // stretch to fill the absolute container
            }]}>
              <Text style={[memStyles.dotsText, { color: colors.primary + '60' }]}>
                {dots}
              </Text>
              <View style={[memStyles.tapHintRow, isRTL && { flexDirection: 'row-reverse' }]}>
                <Ionicons name="eye-outline" size={14} color={colors.primary + '80'} />
                <Text style={[memStyles.tapHint, { color: colors.primary + '80' }]}>
                  {t('tapToReveal')}
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* Revealed state — actual Arabic text */}
          <Animated.View
            style={[
              { opacity: revealedOpacity, transform: [{ scale: revealedScale }] },
            ]}
            pointerEvents={isRevealed ? 'auto' : 'none'}
          >
            <Text style={[
              surahStyles.arabic,
              { color: colors.text, fontSize: arabicFontSize, lineHeight: arabicFontSize * 2.1 },
            ]}>
              {ayah.arabic}
            </Text>
          </Animated.View>
        </View>
      </TouchableOpacity>
    </View>
  );
});

MemorizationAyah.displayName = 'MemorizationAyah';

export default MemorizationAyah;
