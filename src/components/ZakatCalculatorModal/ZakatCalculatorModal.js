import React, { useState } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  StatusBar, ScrollView, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { styles } from './ZakatCalculatorModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../utils/formatUtils';

/* Nisab thresholds (approximate — user should verify with current prices) */
const GOLD_NISAB_GRAMS = 87.48;   // grams of pure gold
const SILVER_NISAB_GRAMS = 612.36; // grams of pure silver
// Approximate USD prices — user adjusts currency
const GOLD_PRICE_PER_GRAM = 95;   // $/g approximate
const SILVER_PRICE_PER_GRAM = 1.1; // $/g approximate

const GOLD_NISAB_VALUE = GOLD_NISAB_GRAMS * GOLD_PRICE_PER_GRAM;
const SILVER_NISAB_VALUE = SILVER_NISAB_GRAMS * SILVER_PRICE_PER_GRAM;
const NISAB = Math.min(GOLD_NISAB_VALUE, SILVER_NISAB_VALUE); // use lower (silver) for nisab

const ZAKAT_RATE = 0.025; // 2.5%

const ASSET_TYPES = [
  { key: 'cash',      icon: 'cash-outline',      en: 'Cash & Bank Savings',    ar: 'النقود والمدخرات',    color: '#10B981' },
  { key: 'gold',      icon: 'sparkles-outline',   en: 'Gold & Silver (value)',  ar: 'قيمة الذهب والفضة',  color: '#F59E0B' },
  { key: 'stocks',    icon: 'trending-up',        en: 'Stocks & Investments',   ar: 'الأسهم والاستثمارات', color: '#6366F1' },
  { key: 'business',  icon: 'storefront-outline', en: 'Business Assets',        ar: 'أصول الأعمال',        color: '#3B82F6' },
  { key: 'receivable',icon: 'return-down-back',   en: 'Money Owed to You',      ar: 'الديون التي لك',      color: '#EF4444' },
];

const ZakatCalculatorModal = ({ visible, onClose }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  const [values, setValues] = useState({
    cash: '',
    gold: '',
    stocks: '',
    business: '',
    receivable: '',
  });
  const [currency, setCurrency] = useState('USD');
  const [liabilities, setLiabilities] = useState('');

  const totalAssets = Object.values(values).reduce((sum, v) => {
    const n = parseFloat(v) || 0;
    return sum + n;
  }, 0);
  const totalLiabilities = parseFloat(liabilities) || 0;
  const zakatable = Math.max(0, totalAssets - totalLiabilities);
  const zakatDue = zakatable >= NISAB ? zakatable * ZAKAT_RATE : 0;
  const aboveNisab = zakatable >= NISAB;

  const updateValue = (key, val) => {
    // Only allow digits and single decimal point
    const clean = val.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
    setValues((prev) => ({ ...prev, [key]: clean }));
  };

  const reset = () => {
    setValues({ cash: '', gold: '', stocks: '', business: '', receivable: '' });
    setLiabilities('');
  };

  const currencies = ['USD', 'EUR', 'GBP', 'SAR', 'AED'];

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />

        {/* Header */}
        <LinearGradient
          colors={['#F59E0B', '#F97316', '#EF4444']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.hero, { paddingTop: Math.max(insets.top + 16, 44) }]}
        >
          <View style={styles.decCircle1} />
          <View style={styles.decCircle2} />

          <View style={[styles.heroTop, isRTL && styles.rowRTL]}>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <Ionicons name="chevron-down" size={22} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.heroTitle}>
              {t('zakatCalculator')}
            </Text>
            <TouchableOpacity onPress={reset} style={styles.resetBtn} activeOpacity={0.7}>
              <Ionicons name="refresh" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>

          {/* Nisab info */}
          <View style={[styles.nisabRow, { backgroundColor: 'rgba(0,0,0,0.18)' }]}>
            <MaterialCommunityIcons name="information-outline" size={14} color="rgba(255,255,255,0.8)" />
            <Text style={styles.nisabText}>
              {isRTL
                ? 'النصاب ≈ ' + formatNumber(NISAB.toFixed(0), true) + ' ' + currency + ' (قيمة ٦١٢ غ فضة)'
                : 'Nisab ≈ ' + currency + ' ' + formatNumber(NISAB.toFixed(0), false) + ' (value of 612g silver)'}
            </Text>
          </View>
        </LinearGradient>

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
            keyboardShouldPersistTaps="handled"
          >
            {/* Currency selector */}
            <View style={[styles.card, { backgroundColor: colors.surface }]}>
              <Text style={[styles.cardLabel, { color: colors.textSecondary }]}>
                {t('currency')}
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.currencyRow}>
                {currencies.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[
                      styles.currencyPill,
                      {
                        backgroundColor: currency === c ? '#F59E0B' : colors.background,
                        borderColor: currency === c ? '#F59E0B' : colors.border,
                      },
                    ]}
                    onPress={() => setCurrency(c)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.currencyText, { color: currency === c ? '#FFF' : colors.textSecondary }]}>
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Asset inputs */}
            <View style={[styles.card, { backgroundColor: colors.surface }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {'+ ' + t('zakatableAssets')}
              </Text>
              {ASSET_TYPES.map((asset) => (
                <View key={asset.key} style={[styles.inputRow, isRTL && styles.rowRTL, { borderTopColor: colors.border }]}>
                  <View style={[styles.assetIcon, { backgroundColor: asset.color + '20' }]}>
                    <Ionicons name={asset.icon} size={18} color={asset.color} />
                  </View>
                  <Text style={[styles.assetLabel, { color: colors.text, flex: 1 }]}>
                    {t(`asset_${asset.key}`)}
                  </Text>
                  <View style={[styles.inputWrap, { backgroundColor: colors.background, borderColor: colors.border }]}>
                    <Text style={[styles.currencySymbol, { color: colors.textSecondary }]}>{currency}</Text>
                    <TextInput
                      testID="zakat-asset-input"
                      style={[styles.input, { color: colors.text }]}
                      placeholder="0.00"
                      placeholderTextColor={colors.textSecondary}
                      keyboardType="decimal-pad"
                      value={values[asset.key]}
                      onChangeText={(v) => updateValue(asset.key, v)}
                      textAlign={isRTL ? 'right' : 'left'}
                    />
                  </View>
                </View>
              ))}
            </View>

            {/* Liabilities */}
            <View style={[styles.card, { backgroundColor: colors.surface }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {'− ' + t('liabilitiesAndDebts')}
              </Text>
              <View style={[styles.inputRow, isRTL && styles.rowRTL, { borderTopColor: colors.border }]}>
                <View style={[styles.assetIcon, { backgroundColor: 'rgba(239,68,68,0.15)' }]}>
                  <Ionicons name="arrow-down" size={18} color="#EF4444" />
                </View>
                <Text style={[styles.assetLabel, { color: colors.text, flex: 1 }]}>
                  {t('totalDebts')}
                </Text>
                <View style={[styles.inputWrap, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <Text style={[styles.currencySymbol, { color: colors.textSecondary }]}>{currency}</Text>
                  <TextInput
                    testID="zakat-liability-input"
                    style={[styles.input, { color: colors.text }]}
                    placeholder="0.00"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="decimal-pad"
                    value={liabilities}
                    onChangeText={(v) => setLiabilities(v.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1'))}
                    textAlign={isRTL ? 'right' : 'left'}
                  />
                </View>
              </View>
            </View>

            {/* Result */}
            <LinearGradient
              colors={aboveNisab ? ['#10B981', '#059669'] : ['#6366F1', '#8B5CF6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.resultCard}
            >
              <View style={[styles.resultStatus, isRTL && styles.rowRTL]}>
                <Ionicons
                  name={aboveNisab ? 'checkmark-circle' : 'information-circle'}
                  size={20}
                  color="#FFF"
                />
                <Text style={styles.resultStatusText}>
                  {aboveNisab
                    ? t('zakatIsDue')
                    : t('belowNisab')}
                </Text>
              </View>

              <View style={styles.resultRows}>
                <View style={[styles.resultLine, isRTL && styles.rowRTL]}>
                  <Text style={styles.resultLineLabel}>{t('totalAssets')}</Text>
                  <Text style={styles.resultLineVal}>{currency + ' ' + formatNumber(totalAssets.toFixed(2), isRTL)}</Text>
                </View>
                <View style={[styles.resultLine, isRTL && styles.rowRTL]}>
                  <Text style={styles.resultLineLabel}>{t('liabilities')}</Text>
                  <Text style={styles.resultLineVal}>{'− ' + currency + ' ' + formatNumber(totalLiabilities.toFixed(2), isRTL)}</Text>
                </View>
                <View style={[styles.resultDivider, { backgroundColor: 'rgba(255,255,255,0.25)' }]} />
                <View style={[styles.resultLine, isRTL && styles.rowRTL]}>
                  <Text style={styles.resultLineLabel}>{t('zakatableWealth')}</Text>
                  <Text style={styles.resultLineVal}>{currency + ' ' + formatNumber(zakatable.toFixed(2), isRTL)}</Text>
                </View>
              </View>

              {/* Big zakat amount */}
              <View style={[styles.zakatBox, { backgroundColor: 'rgba(0,0,0,0.18)' }]}>
                <Text style={styles.zakatLabel}>{t('zakatRateLabel')}</Text>
                <Text style={styles.zakatAmount}>
                  {currency + ' ' + formatNumber(zakatDue.toFixed(2), isRTL)}
                </Text>
              </View>

              <Text style={styles.disclaimer}>
                {t('zakatDisclaimer')}
              </Text>
            </LinearGradient>

            {/* Info note */}
            <View style={[styles.card, { backgroundColor: colors.surface }]}>
              <View style={[styles.cardHeader, isRTL && styles.rowRTL]}>
                <MaterialCommunityIcons name="information-outline" size={18} color={colors.primary} />
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {t('whatIsZakat')}
                </Text>
              </View>
              <Text style={[styles.infoText, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
                {t('zakatDefinition')}
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};


export default ZakatCalculatorModal;
