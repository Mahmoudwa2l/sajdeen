import React, { useEffect, useRef } from 'react';
import {
  View, Text, Modal, TouchableOpacity,
  TouchableWithoutFeedback, Animated, Dimensions,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { formatNumber } from '../../utils/formatUtils';

const { height: SCREEN_H } = Dimensions.get('window');

const StreakLostModal = ({ visible, lostCount, onDismiss }) => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const insets = useSafeAreaInsets();

  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const iconPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      scaleAnim.setValue(0.8);
      opacityAnim.setValue(0);

      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          damping: 18,
          stiffness: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // Pulse the icon
      Animated.loop(
        Animated.sequence([
          Animated.timing(iconPulse, {
            toValue: 1.15,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(iconPulse, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [visible]);

  const handleDismiss = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.8,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onDismiss());
  };

  if (!visible) return null;

  return (
    <Modal
      visible={true}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleDismiss}
    >
      <Animated.View style={[s.backdrop, { opacity: opacityAnim }]}>
        <TouchableWithoutFeedback onPress={handleDismiss}>
          <View style={s.backdropTouch} />
        </TouchableWithoutFeedback>

        <Animated.View
          style={[
            s.card,
            {
              backgroundColor: colors.surface,
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          {/* Gradient header */}
          <LinearGradient
            colors={['#3D1700', '#8B3A00', '#C05A00']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={s.header}
          >
            {/* Background icon */}
            <MaterialCommunityIcons
              name="fire"
              size={120}
              color="rgba(255,255,255,0.06)"
              style={s.bgIcon}
            />

            {/* Pulsing broken fire icon */}
            <Animated.View style={{ transform: [{ scale: iconPulse }] }}>
              <View style={s.iconCircle}>
                <MaterialCommunityIcons name="fire-alert" size={44} color="#FF6B35" />
              </View>
            </Animated.View>

            <Text style={s.title}>{t('streakLostTitle')}</Text>
            <Text style={s.lostCount}>
              {t('streakLostMessage', { count: formatNumber(lostCount, isRTL) })}
            </Text>
          </LinearGradient>

          {/* Body */}
          <View style={s.body}>
            {/* Encouraging message */}
            <View style={[s.encourageCard, { backgroundColor: colors.primary + '10', borderColor: colors.primary + '25' }]}>
              <MaterialCommunityIcons
                name="heart-outline"
                size={20}
                color={colors.primary}
                style={{ marginBottom: 6 }}
              />
              <Text style={[s.encourageText, { color: colors.text }, isRTL && { textAlign: 'right' }]}>
                {t('streakLostEncourage')}
              </Text>
            </View>

            {/* Quranic quote */}
            <View style={[s.quoteCard, { borderLeftColor: colors.primary, borderRightColor: colors.primary, borderLeftWidth: isRTL ? 0 : 3, borderRightWidth: isRTL ? 3 : 0 }]}>
              <MaterialCommunityIcons name="format-quote-open" size={18} color={colors.primary} style={{ opacity: 0.6, marginBottom: 4 }} />
              <Text style={[s.quoteText, { color: colors.textSecondary }, isRTL && { textAlign: 'right' }]}>
                {t('streakLostQuote')}
              </Text>
            </View>

            {/* Start Fresh button */}
            <TouchableOpacity
              onPress={handleDismiss}
              activeOpacity={0.85}
              style={[s.btn, { backgroundColor: colors.primary }]}
            >
              <Text style={s.btnText}>{t('streakLostBtn')}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  backdropTouch: {
    ...StyleSheet.absoluteFillObject,
  },
  card: {
    borderRadius: 24,
    overflow: 'hidden',
    width: '100%',
    maxWidth: 360,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    paddingTop: 32,
    paddingBottom: 24,
    paddingHorizontal: 24,
    alignItems: 'center',
    overflow: 'hidden',
  },
  bgIcon: {
    position: 'absolute',
    top: -10,
    right: -20,
    opacity: 0.06,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,107,53,0.15)',
    borderWidth: 2,
    borderColor: 'rgba(255,107,53,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontFamily: 'Cairo_700Bold',
    fontSize: 22,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  lostCount: {
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
  },
  body: {
    padding: 20,
    gap: 14,
  },
  encourageCard: {
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  encourageText: {
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 13,
    lineHeight: 22,
    textAlign: 'center',
  },
  quoteCard: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  quoteText: {
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 12,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  btn: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  btnText: {
    fontFamily: 'Cairo_700Bold',
    fontSize: 16,
    color: '#FFFFFF',
  },
});

export default StreakLostModal;
