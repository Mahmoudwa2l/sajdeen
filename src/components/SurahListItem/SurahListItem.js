import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styles } from './SurahListItem.styles';
import Svg, { Polygon } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../utils/formatUtils';

const HexagonBadge = ({ number, color, bgColor, isRTL }) => (
  <View style={styles.hexContainer}>
    <Svg width={36} height={40} viewBox="0 0 36 40">
      <Polygon
        points="18,0 36,10 36,30 18,40 0,30 0,10"
        fill={bgColor}
      />
    </Svg>
    <Text style={[styles.hexNumber, { color }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{formatNumber(number, isRTL)}</Text>
  </View>
);

const SurahListItem = React.memo(({ number, name, arabicName, translation, ayahs, ayahLabel, isLast, onPress }) => {
  const { colors } = useTheme();
  const { i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  return (
    <TouchableOpacity
      style={[
        styles.container,
        isRTL && styles.rowRTL,
        !isLast && { borderBottomWidth: 1, borderBottomColor: colors.divider },
      ]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <HexagonBadge
        number={number}
        color={colors.primary}
        bgColor={colors.primaryLight}
        isRTL={isRTL}
      />
      <View style={[styles.info, isRTL && { alignItems: 'flex-end' }]}>
        <View style={[styles.nameRow, isRTL && styles.rowRTL]}>
          <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
          {!isRTL && arabicName && (
            <Text style={[styles.arabicName, { color: colors.primary }]}>{arabicName}</Text>
          )}
        </View>
        <Text style={[styles.translation, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>
          {translation}   {formatNumber(ayahs, isRTL)} {ayahLabel}
        </Text>
      </View>
    </TouchableOpacity>
  );
}, (prev, next) =>
  prev.number === next.number &&
  prev.name === next.name &&
  prev.isLast === next.isLast &&
  prev.ayahs === next.ayahs
);


export default SurahListItem;
