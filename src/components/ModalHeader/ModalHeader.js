import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';

export const ModalHeader = ({ title, onClose, isRTL }) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.header, isRTL && styles.rowRTL]}>
      <Text style={[styles.headerTitle, { color: colors.text }, isRTL && styles.textRTL]}>
        {title}
      </Text>
      <TouchableOpacity
        style={[styles.closeBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)' }]}
        onPress={onClose}
        activeOpacity={0.7}
      >
        <Ionicons name="close" size={20} color={colors.text} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: 'Cairo_700Bold',
  },
  textRTL: {
    textAlign: 'right',
    fontFamily: 'Cairo_700Bold',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
