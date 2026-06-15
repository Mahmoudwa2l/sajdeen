import React from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { styles } from './TabSelector.styles';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';

const { width } = Dimensions.get('window');

const TabSelector = React.memo(({ activeTab, onTabChange }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const tabs = [
    { key: 'surah', label: t('surah') },
    { key: 'juz',   label: t('juz') },
  ];

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.container,
          { backgroundColor: isDark ? colors.surfaceElevated : colors.border },
          isRTL && styles.containerRTL,
        ]}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tab,
                isActive && {
                  backgroundColor: colors.surface,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 2,
                },
              ]}
              onPress={() => onTabChange(tab.key)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: isActive ? colors.primary : colors.textSecondary },
                  isActive && { fontWeight: '700' }
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
});


export default TabSelector;
