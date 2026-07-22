import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';

export const GenericListItem = React.memo(({ 
  iconComponent, 
  title, 
  subtitle, 
  onPress, 
  isRTL, 
  hideChevron = false,
  containerStyle,
  titleNumberOfLines = 0,
  subtitleNumberOfLines = 0,
}) => {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.card, 
        { backgroundColor: colors.surface, shadowColor: colors.cardShadow },
        containerStyle
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.cardInner, isRTL && styles.rowRTL]}>
        {iconComponent && (
          <View style={styles.iconContainer}>
            {iconComponent}
          </View>
        )}
        <View style={[styles.cardText, isRTL && styles.cardTextRTL]}>
          <Text 
            style={[styles.cardTitle, { color: colors.text }]} 
            numberOfLines={titleNumberOfLines > 0 ? titleNumberOfLines : undefined}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text 
              style={[styles.cardSubtitle, { color: colors.textSecondary }]} 
              numberOfLines={subtitleNumberOfLines > 0 ? subtitleNumberOfLines : undefined}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
        {!hideChevron && (
          <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={18} color={colors.textSecondary} />
        )}
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  iconContainer: {
    marginRight: 16,
  },
  cardText: {
    flex: 1,
    justifyContent: 'center',
    flexShrink: 1,
  },
  cardTextRTL: {
    alignItems: 'flex-end',
    marginLeft: 16,
    marginRight: 0,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_600SemiBold',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    fontFamily: 'Cairo_400Regular',
  },
});
