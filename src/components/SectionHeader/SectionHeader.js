import React from 'react';
import { Text, StyleSheet } from 'react-native';

export const SectionHeader = ({ title, colors, isRTL }) => (
  <Text style={[styles.sectionHeader, { color: colors.primary }, isRTL && styles.textRTL, isRTL && { letterSpacing: 0 }]}>
    {title}
  </Text>
);

const styles = StyleSheet.create({
  sectionHeader: {
    fontSize: 14,
    lineHeight: 22,
    fontFamily: 'Cairo_700Bold',
    marginLeft: 20,
    marginRight: 20,
    marginTop: 24,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textRTL: {
    textAlign: 'right',
  },
});
