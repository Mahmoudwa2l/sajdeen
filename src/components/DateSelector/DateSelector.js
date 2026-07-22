import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const DateSelector = ({ onPrevDay, onNextDay, onToday, isToday, isRTL, t, colors, gregorianStr, hijriStr, inHeader }) => {
  const textColor = inHeader ? '#FFF' : colors.text;
  const subTextColor = inHeader ? 'rgba(255,255,255,0.85)' : colors.primary;
  const btnBg = inHeader ? 'rgba(255,255,255,0.15)' : colors.background;
  
  return (
    <View style={[styles.container, { backgroundColor: inHeader ? 'transparent' : colors.surface }]}>
      {/* Today badge */}
      <TouchableOpacity
        style={[
          styles.todayBadge, 
          { backgroundColor: inHeader ? 'rgba(255,255,255,0.2)' : colors.primary },
          isToday && { opacity: 0.6 }
        ]}
        onPress={onToday}
        activeOpacity={0.8}
        disabled={isToday}
      >
        <Ionicons name="today-outline" size={12} color={inHeader ? '#FFF' : '#FFF'} />
        <Text style={[styles.todayText, inHeader && { color: '#FFF' }, isRTL && { letterSpacing: 0 }]}>
          {t('today', { defaultValue: 'Today' })}
        </Text>
      </TouchableOpacity>

      {/* Row: arrow + dates + arrow */}
      <View style={[styles.dateRow, isRTL && styles.rowRTL]}>
        <TouchableOpacity
          onPress={onPrevDay}
          activeOpacity={0.7}
          style={[styles.arrowBtn, { backgroundColor: btnBg }]}
        >
          <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={18} color={textColor} />
        </TouchableOpacity>

        <View style={styles.dateTextContainer}>
          <Text style={[styles.gregorianText, { color: textColor }, isRTL && { letterSpacing: 0 }]}>
            {gregorianStr}
          </Text>
          <Text style={[styles.hijriText, { color: subTextColor }]}>
            {hijriStr}
          </Text>
        </View>

        <TouchableOpacity
          onPress={onNextDay}
          activeOpacity={0.7}
          style={[styles.arrowBtn, { backgroundColor: btnBg }]}
        >
          <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={18} color={textColor} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 10,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  arrowBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateTextContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 3,
  },
  gregorianText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  hijriText: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.85,
  },
  todayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
  },
  todayText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
