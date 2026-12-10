import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  StatusBar, Animated, Dimensions, TouchableWithoutFeedback, TextInput, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { PanGestureHandler, State, GestureHandlerRootView } from 'react-native-gesture-handler';
import { styles } from './ZakatCalculatorModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../utils/formatUtils';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;

/* Nisab thresholds (approximate) */
const GOLD_NISAB_GRAMS = 87.48;   // grams of pure gold
const SILVER_NISAB_GRAMS = 612.36; // grams of pure silver
const GOLD_PRICE_PER_GRAM_USD = 75;   // $/g approximate
const SILVER_PRICE_PER_GRAM_USD = 0.95; // $/g approximate

const GOLD_NISAB_USD = GOLD_NISAB_GRAMS * GOLD_PRICE_PER_GRAM_USD;
const SILVER_NISAB_USD = SILVER_NISAB_GRAMS * SILVER_PRICE_PER_GRAM_USD;
const NISAB_BASE_USD = Math.min(GOLD_NISAB_USD, SILVER_NISAB_USD); // Silver nisab (~$580 USD)

const ZAKAT_RATE = 0.025; // 2.5%

const CURRENCIES = [
  { code: 'EGP', symbol: 'E£',  labelEn: 'EGP (E£)',   labelAr: 'EGP (ج.م)',     rate: 48.5 },
  { code: 'USD', symbol: '$',   labelEn: 'USD ($)',    labelAr: 'USD (دولار)',    rate: 1.0 },
  { code: 'EUR', symbol: '€',   labelEn: 'EUR (€)',    labelAr: 'EUR (يورو)',     rate: 0.92 },
  { code: 'GBP', symbol: '£',   labelEn: 'GBP (£)',    labelAr: 'GBP (إسترليني)', rate: 0.78 },
  { code: 'SAR', symbol: 'SAR', labelEn: 'SAR (SAR)',  labelAr: 'SAR (ر.س)',     rate: 3.75 },
  { code: 'AED', symbol: 'AED', labelEn: 'AED (AED)',  labelAr: 'AED (د.إ)',     rate: 3.67 },
  { code: 'KWD', symbol: 'KWD', labelEn: 'KWD (KD)',   labelAr: 'KWD (د.ك)',     rate: 0.31 },
  { code: 'QAR', symbol: 'QAR', labelEn: 'QAR (QAR)',  labelAr: 'QAR (ر.ق)',     rate: 3.64 },
  { code: 'JOD', symbol: 'JOD', labelEn: 'JOD (JD)',   labelAr: 'JOD (د.أ)',     rate: 0.71 },
  { code: 'TRY', symbol: '₺',   labelEn: 'TRY (₺)',    labelAr: 'TRY (₺)',        rate: 32.5 },
  { code: 'PKR', symbol: 'Rs',  labelEn: 'PKR (Rs)',   labelAr: 'PKR (Rs)',       rate: 278.0 },
  { code: 'INR', symbol: '₹',   labelEn: 'INR (₹)',    labelAr: 'INR (₹)',        rate: 83.5 },
];

const ASSET_TYPES = [
  { key: 'cash',      icon: 'cash-outline',      en: 'Cash & Bank Savings',    ar: 'النقود والمدخرات',    color: '#10B981' },
  { key: 'gold',      icon: 'sparkles-outline',   en: 'Gold & Silver (value)',  ar: 'قيمة الذهب والفضة',  color: '#F59E0B' },
  { key: 'stocks',    icon: 'trending-up',        en: 'Stocks & Investments',   ar: 'الأسهم والاستثمارات', color: '#6366F1' },
  { key: 'business',  icon: 'storefront-outline', en: 'Business Assets',        ar: 'أصول الأعمال',        color: '#3B82F6' },
  { key: 'receivable',icon: 'return-down-back',   en: 'Money Owed to You',      ar: 'الديون التي لك',      color: '#EF4444' },
];

const ZakatCalculatorModal = ({ visible, onClose }) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState('calc');
  const [values, setValues] = useState({
    cash: '',
    gold: '',
    stocks: '',
    business: '',
    receivable: '',
  });
  const [selectedCurrency, setSelectedCurrency] = useState(CURRENCIES[0]); // Default EGP
  const [liabilities, setLiabilities] = useState('');

  /* Dynamic Nisab for selected currency */
  const currentNisab = NISAB_BASE_USD * selectedCurrency.rate;

  /* ── Sheet animation state ── */
  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const isDismissing = useRef(false);
  const scrollOffsetY = useRef(0);
  const [isAtTop, setIsAtTop] = useState(true);

  useEffect(() => {
    if (!visible) return;
    isDismissing.current = false;
    panY.setValue(SCREEN_HEIGHT);
    Animated.parallel([
      Animated.spring(panY, {
        toValue: 0,
        damping: 28,
        stiffness: 300,
        mass: 1,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible]);

  const dismissSheet = useCallback(() => {
    if (isDismissing.current) return;
    isDismissing.current = true;
    Animated.parallel([
      Animated.spring(panY, {
        toValue: SCREEN_HEIGHT,
        damping: 30,
        stiffness: 250,
        mass: 1,
        overshootClamping: true,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  }, [onClose]);

  const onGestureEvent = (e) => {
    const { translationY } = e.nativeEvent;
    if (translationY > 0) {
      panY.setValue(translationY);
    }
  };

  const onHandlerStateChange = (e) => {
    if (e.nativeEvent.oldState === State.ACTIVE) {
      const { translationY, velocityY } = e.nativeEvent;
      if (translationY > DISMISS_THRESHOLD || velocityY > 800) {
        dismissSheet();
      } else {
        Animated.spring(panY, {
          toValue: 0,
          damping: 28,
          stiffness: 300,
          mass: 1,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  const onScroll = (e) => {
    scrollOffsetY.current = e.nativeEvent.contentOffset.y;
    if (scrollOffsetY.current <= 0 && !isAtTop) setIsAtTop(true);
    else if (scrollOffsetY.current > 0 && isAtTop) setIsAtTop(false);
  };

  const totalAssets = Object.values(values).reduce((sum, v) => {
    const n = parseFloat(v) || 0;
    return sum + n;
  }, 0);
  const totalLiabilities = parseFloat(liabilities) || 0;
  const zakatable = Math.max(0, totalAssets - totalLiabilities);
  const zakatDue = zakatable >= currentNisab ? zakatable * ZAKAT_RATE : 0;
  const aboveNisab = zakatable >= currentNisab;

  const updateValue = (key, val) => {
    const clean = val.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
    setValues((prev) => ({ ...prev, [key]: clean }));
  };

  const reset = () => {
    setValues({ cash: '', gold: '', stocks: '', business: '', receivable: '' });
    setLiabilities('');
  };

  return (
    <Modal visible={visible} transparent={true} animationType="none" onRequestClose={dismissSheet}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar barStyle="light-content" />

        {/* Backdrop */}
        <TouchableWithoutFeedback onPress={dismissSheet}>
          <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]} />
        </TouchableWithoutFeedback>

        {/* Sheet */}
        <PanGestureHandler
          onGestureEvent={isAtTop ? onGestureEvent : undefined}
          onHandlerStateChange={isAtTop ? onHandlerStateChange : undefined}
          activeOffsetY={[-10, 10]}
          failOffsetY={[-1000, 1000]}
        >
          <Animated.View style={[styles.sheetContainer, { top: Math.max(insets.top + 10, 48), backgroundColor: colors.background, transform: [{ translateY: panY }] }]}>
            
            {/* Header Hero */}
            <LinearGradient
              colors={['#F59E0B', '#F97316', '#EF4444']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.hero}
            >
              <View style={styles.decCircle1} />
              <View style={styles.decCircle2} />

              {/* Drag Handle Bar */}
              <View style={styles.dragHandleContainer}>
                <View style={styles.dragHandle} />
              </View>

              <View style={[styles.heroTop, isRTL && styles.rowRTL]}>
                <TouchableOpacity onPress={dismissSheet} style={styles.closeBtn} activeOpacity={0.7}>
                  <Ionicons name="chevron-down" size={22} color="#FFF" />
                </TouchableOpacity>
                <Text style={styles.heroTitle}>
                  {t('zakatLabel') || t('zakatCalculator') || 'Zakat Calculator'}
                </Text>
                <TouchableOpacity onPress={reset} style={styles.resetBtn} activeOpacity={0.7}>
                  <Ionicons name="refresh" size={18} color="#FFF" />
                </TouchableOpacity>
              </View>

              {/* Nisab info */}
              <View style={[styles.nisabRow, { backgroundColor: 'rgba(0,0,0,0.18)' }, isRTL && styles.rowRTL]}>
                <MaterialCommunityIcons name="information-outline" size={14} color="rgba(255,255,255,0.85)" />
                <Text style={[styles.nisabText, isRTL && styles.textRTL]}>
                  {isRTL
                    ? 'النصاب ≈ ' + selectedCurrency.symbol + ' ' + formatNumber(currentNisab.toFixed(0), true) + ' (قيمة ٦١٢ غ فضة)'
                    : 'Nisab ≈ ' + selectedCurrency.symbol + ' ' + formatNumber(currentNisab.toFixed(0), false) + ' (value of 612g silver)'}
                </Text>
              </View>

              {/* Slide Tabs */}
              <View style={[styles.tabs, { backgroundColor: 'rgba(0,0,0,0.2)' }, isRTL && { flexDirection: 'row-reverse' }]}>
                {[
                  { key: 'calc', label: isRTL ? 'حساب الزكاة' : (t('calculate') || 'Calculate') },
                  { key: 'info', label: isRTL ? 'عن الزكاة والنصاب' : (t('nisabAndInfo') || 'Nisab & Info') },
                ].map((tab) => (
                  <TouchableOpacity
                    key={tab.key}
                    style={[styles.tab, activeTab === tab.key && styles.tabActive]}
                    onPress={() => setActiveTab(tab.key)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                      {tab.label}
                    </Text>
                  </TouchableOpacity>
                ))}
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
                onScroll={onScroll}
                scrollEventThrottle={16}
                bounces={false}
              >
                {activeTab === 'calc' ? (
                  <>
                    {/* Currency selector */}
                    <View style={[styles.card, { backgroundColor: colors.surface }]}>
                      <Text style={[styles.cardLabel, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
                        {t('currency') || 'Select Currency'}
                      </Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.currencyRow}>
                        {CURRENCIES.map((c) => {
                          const label = isRTL ? c.labelAr : c.labelEn;
                          return (
                            <TouchableOpacity
                              key={c.code}
                              style={[
                                styles.currencyPill,
                                {
                                  backgroundColor: selectedCurrency.code === c.code ? '#F59E0B' : colors.background,
                                  borderColor: selectedCurrency.code === c.code ? '#F59E0B' : colors.border,
                                },
                              ]}
                              onPress={() => setSelectedCurrency(c)}
                              activeOpacity={0.8}
                            >
                              <Text style={[styles.currencyText, { color: selectedCurrency.code === c.code ? '#FFF' : colors.textSecondary }]}>
                                {label}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    </View>

                    {/* Asset inputs */}
                    <View style={[styles.card, { backgroundColor: colors.surface }]}>
                      <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
                        {'+ ' + (t('zakatableAssets') || 'Zakatable Assets')}
                      </Text>
                      {ASSET_TYPES.map((asset) => (
                        <View key={asset.key} style={[styles.inputRow, isRTL && styles.rowRTL, { borderTopColor: colors.border }]}>
                          <View style={[styles.assetIcon, { backgroundColor: asset.color + '20' }]}>
                            <Ionicons name={asset.icon} size={18} color={asset.color} />
                          </View>
                          <Text style={[styles.assetLabel, { color: colors.text, flex: 1 }, isRTL && styles.textRTL]}>
                            {t(`asset_${asset.key}`) || (isRTL ? asset.ar : asset.en)}
                          </Text>
                          <View style={[styles.inputWrap, { backgroundColor: colors.background, borderColor: colors.border }]}>
                            <Text style={[styles.currencySymbol, { color: colors.textSecondary }]}>{selectedCurrency.symbol}</Text>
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
                      <Text style={[styles.sectionTitle, { color: colors.text }, isRTL && styles.textRTL]}>
                        {'− ' + (t('liabilitiesAndDebts') || 'Liabilities & Debts')}
                      </Text>
                      <View style={[styles.inputRow, isRTL && styles.rowRTL, { borderTopColor: colors.border }]}>
                        <View style={[styles.assetIcon, { backgroundColor: 'rgba(239,68,68,0.15)' }]}>
                          <Ionicons name="arrow-down" size={18} color="#EF4444" />
                        </View>
                        <Text style={[styles.assetLabel, { color: colors.text, flex: 1 }, isRTL && styles.textRTL]}>
                          {t('totalDebts') || (isRTL ? 'إجمالي الديون المستحقة' : 'Total Debts Owed')}
                        </Text>
                        <View style={[styles.inputWrap, { backgroundColor: colors.background, borderColor: colors.border }]}>
                          <Text style={[styles.currencySymbol, { color: colors.textSecondary }]}>{selectedCurrency.symbol}</Text>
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
                            ? (t('zakatIsDue') || 'Zakat is due')
                            : (t('belowNisab') || 'Below nisab — no zakat due')}
                        </Text>
                      </View>

                      <View style={styles.resultRows}>
                        <View style={[styles.resultLine, isRTL && styles.rowRTL]}>
                          <Text style={styles.resultLineLabel}>{t('totalAssets') || 'Total Assets'}</Text>
                          <Text style={styles.resultLineVal}>{selectedCurrency.symbol + ' ' + formatNumber(totalAssets.toFixed(2), isRTL)}</Text>
                        </View>
                        <View style={[styles.resultLine, isRTL && styles.rowRTL]}>
                          <Text style={styles.resultLineLabel}>{t('liabilities') || 'Liabilities'}</Text>
                          <Text style={styles.resultLineVal}>{'− ' + selectedCurrency.symbol + ' ' + formatNumber(totalLiabilities.toFixed(2), isRTL)}</Text>
                        </View>
                        <View style={[styles.resultDivider, { backgroundColor: 'rgba(255,255,255,0.25)' }]} />
                        <View style={[styles.resultLine, isRTL && styles.rowRTL]}>
                          <Text style={styles.resultLineLabel}>{t('zakatableWealth') || 'Zakatable Wealth'}</Text>
                          <Text style={styles.resultLineVal}>{selectedCurrency.symbol + ' ' + formatNumber(zakatable.toFixed(2), isRTL)}</Text>
                        </View>
                      </View>

                      {/* Big zakat amount */}
                      <View style={[styles.zakatBox, { backgroundColor: 'rgba(0,0,0,0.18)' }]}>
                        <Text style={styles.zakatLabel}>{t('zakatRateLabel') || 'Zakat Due (2.5%)'}</Text>
                        <Text style={styles.zakatAmount}>
                          {selectedCurrency.symbol + ' ' + formatNumber(zakatDue.toFixed(2), isRTL)}
                        </Text>
                      </View>

                      <Text style={styles.disclaimer}>
                        {t('zakatDisclaimer') || '* This is an estimate. Consult a scholar for confirmation.'}
                      </Text>
                    </LinearGradient>
                  </>
                ) : (
                  /* Info & Nisab rules tab */
                  <>
                    <View style={[styles.card, { backgroundColor: colors.surface }]}>
                      <View style={[styles.cardHeader, isRTL && styles.rowRTL]}>
                        <MaterialCommunityIcons name="information-outline" size={20} color="#F59E0B" />
                        <Text style={[styles.cardTitle, { color: colors.text }]}>
                          {t('whatIsZakat') || 'About Zakat'}
                        </Text>
                      </View>
                      <Text style={[styles.infoText, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
                        {t('zakatDefinition') || 'Zakat is one of the Five Pillars of Islam. It is obligatory on every Muslim who possesses wealth above the nisab for one full lunar year. The rate is 2.5% of total zakatable wealth.'}
                      </Text>
                    </View>

                    <View style={[styles.card, { backgroundColor: colors.surface }]}>
                      <View style={[styles.cardHeader, isRTL && styles.rowRTL]}>
                        <MaterialCommunityIcons name="scale-balance" size={20} color="#10B981" />
                        <Text style={[styles.cardTitle, { color: colors.text }]}>
                          {isRTL ? 'قواعد النصاب (الحد الأدنى)' : 'Nisab Rules & Minimum Thresholds'}
                        </Text>
                      </View>
                      <Text style={[styles.infoText, { color: colors.textSecondary }, isRTL && styles.textRTL]}>
                        {isRTL
                          ? 'النصاب هو الحد الأدنى من الثروة التي يجب أن يمتلكها المسلم لمدة عام هجري كامل (الحول) حتى تجب عليه الزكاة بنسبة 2.5%.'
                          : 'Nisab is the minimum amount of wealth a Muslim must possess for one full lunar year (Hawl) before Zakat becomes obligatory at a rate of 2.5%.'}
                      </Text>
                      <View style={{ gap: 8, marginTop: 4 }}>
                        <View style={[styles.inputRow, isRTL && styles.rowRTL, { borderTopColor: colors.border }]}>
                          <MaterialCommunityIcons name="ring" size={18} color="#F59E0B" />
                          <Text style={[styles.assetLabel, { color: colors.text, flex: 1 }, isRTL && styles.textRTL]}>
                            {isRTL ? 'نصاب الذهب: 87.48 جرام من الذهب الصافي' : 'Gold Nisab: 87.48g of pure gold'}
                          </Text>
                        </View>
                        <View style={[styles.inputRow, isRTL && styles.rowRTL, { borderTopColor: colors.border }]}>
                          <MaterialCommunityIcons name="rhombus-outline" size={18} color="#9CA3AF" />
                          <Text style={[styles.assetLabel, { color: colors.text, flex: 1 }, isRTL && styles.textRTL]}>
                            {isRTL ? 'نصاب الفضة: 612.36 جرام من الفضة الصافية' : 'Silver Nisab: 612.36g of pure silver'}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </>
                )}
              </ScrollView>
            </KeyboardAvoidingView>
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default ZakatCalculatorModal;
