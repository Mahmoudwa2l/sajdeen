import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const GOLD = '#D4A017';

export const SettingRow = ({ icon, iconPack, title, subtitle, right, colors, isRTL, noBorder, onPress }) => {
  const IconPack = iconPack === 'mci' ? MaterialCommunityIcons : Ionicons;
  
  const Container = onPress ? TouchableOpacity : View;
  const containerProps = onPress ? { activeOpacity: 0.7, onPress } : {};

  return (
    <Container
      {...containerProps}
      style={[
        styles.settingRow,
        !noBorder && { borderBottomWidth: 1, borderBottomColor: colors.divider || 'rgba(120,120,120,0.1)' },
        isRTL && styles.rowRTL,
      ]}
    >
      <View style={[styles.settingLeft, isRTL && styles.rowRTL]}>
        {icon ? (
          <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight || 'rgba(27,158,142,0.12)' }]}>
            <IconPack name={icon} size={18} color={colors.primary} />
          </View>
        ) : null}
        <View style={[styles.settingTextBlock, isRTL && { alignItems: 'flex-end' }]}>
          <Text style={[styles.settingTitle, { color: colors.text }, isRTL && { textAlign: 'right' }]}>{title}</Text>
          {subtitle ? (
            <Text style={[styles.settingSubtitle, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>{subtitle}</Text>
          ) : null}
        </View>
      </View>
      {right}
    </Container>
  );
};

export const PremiumSettingRow = ({ icon, iconPack, title, subtitle, colors, isRTL, noBorder, isPremium, onLocked, t }) => {
  const IconPack = iconPack === 'mci' ? MaterialCommunityIcons : Ionicons;
  const locked = !isPremium;

  const handlePress = () => {
    if (locked && onLocked) onLocked();
  };

  return (
    <TouchableOpacity
      activeOpacity={locked ? 0.6 : 1}
      onPress={handlePress}
      disabled={!locked}
      style={[
        styles.settingRow,
        !noBorder && { borderBottomWidth: 1, borderBottomColor: colors.divider || 'rgba(120,120,120,0.1)' },
        isRTL && styles.rowRTL,
      ]}
    >
      <View style={[styles.settingLeft, isRTL && styles.rowRTL]}>
        <View style={[
          styles.iconCircle,
          { backgroundColor: locked ? 'rgba(212,160,23,0.1)' : (colors.primaryLight || 'rgba(27,158,142,0.12)') },
        ]}>
          <IconPack name={icon} size={18} color={locked ? GOLD : colors.primary} style={locked ? { opacity: 0.7 } : null} />
        </View>
        <View style={[styles.settingTextBlock, isRTL && { alignItems: 'flex-end' }]}>
          <View style={[styles.premiumTitleRow, isRTL && styles.rowRTL]}>
            <Text style={[
              styles.settingTitle,
              { color: locked ? colors.textSecondary : colors.text },
              isRTL && { textAlign: 'right' },
            ]}>{title}</Text>
            {locked ? (
              <View style={styles.premiumBadge}>
                <Ionicons name="diamond" size={8} color="#FFFFFF" />
                <Text style={[styles.premiumBadgeText, isRTL && { letterSpacing: 0 }]}>{t ? t('premiumBadge') : 'Premium'}</Text>
              </View>
            ) : null}
          </View>
          {subtitle ? (
            <Text style={[styles.settingSubtitle, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>{subtitle}</Text>
          ) : null}
        </View>
      </View>

      {/* Right side: lock or chevron */}
      {locked ? (
        <Ionicons name="lock-closed" size={16} color={GOLD} />
      ) : (
        <Ionicons
          name={isRTL ? 'chevron-back' : 'chevron-forward'}
          size={20}
          color={colors.textSecondary}
        />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingTextBlock: {
    marginLeft: 14,
    marginRight: 14,
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontFamily: 'Cairo_600SemiBold',
    marginBottom: 2,
    lineHeight: 24,
  },
  settingSubtitle: {
    fontSize: 13,
    fontFamily: 'Cairo_400Regular',
    lineHeight: 20,
  },
  premiumTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GOLD,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 4,
  },
  premiumBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontFamily: 'Cairo_700Bold',
  },
});
