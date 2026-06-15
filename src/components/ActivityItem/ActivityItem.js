import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../utils/formatUtils';
import { styles } from './ActivityItem.styles';

const ActivityItem = ({ label, current, total }) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  return (
    <View style={[styles.container, { backgroundColor: colors.primaryLight }, isRTL && styles.rowRTL]}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View style={[styles.rightSide, isRTL && styles.rowRTL]}>
        <Text style={[styles.count, { color: colors.primary, fontWeight: '700' }]}>
          {`${formatNumber(current, isRTL)}/${formatNumber(total, isRTL)}`}
        </Text>
        <TouchableOpacity style={styles.circleBtn} activeOpacity={0.6} />
      </View>
    </View>
  );
};

export default ActivityItem;
