import React, { forwardRef } from 'react';
import { View, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { styles } from './SearchBar.styles';

const SearchBar = forwardRef(({ value, onChangeText, compact = false }, ref) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  return (
    <View
      style={[
        styles.inputWrapper,
        { backgroundColor: colors.surface, borderColor: colors.border },
        compact && styles.inputWrapperCompact,
        isRTL && { flexDirection: 'row-reverse' },
      ]}
    >
      <Ionicons name="search-outline" size={16} color={colors.textSecondary} style={styles.searchIcon} />
      <TextInput
        ref={ref}
        style={[styles.input, { color: colors.text }]}
        placeholder={t('search')}
        placeholderTextColor={colors.textSecondary}
        textAlign={isRTL ? 'right' : 'left'}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
    </View>
  );
});

export default SearchBar;
