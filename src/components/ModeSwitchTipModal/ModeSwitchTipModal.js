import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const ModeSwitchTipModal = ({ visible, onClose, onDismissForever }) => {
  const { colors, isDark } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  // Add ad-hoc translations directly for simplicity if they aren't in i18n
  // In a real app we'd add these to en.json/ar.json
  const title = t('modeSwitchTipTitle', { defaultValue: 'Switch Modes Easily' });
  const message = t('modeSwitchTipMsg', { defaultValue: 'Pull down on the list to switch seamlessly between Reading and Memorization mode.' });
  const btnText = t('gotItDontShow', { defaultValue: "Got it, don't show again" });
  const cancelText = t('close', { defaultValue: 'Close' });

  if (!visible) return null;

  return (
    <Modal
      transparent
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, { backgroundColor: isDark ? colors.surfaceElevated : '#FFF' }]}>
          
          <LinearGradient
            colors={[colors.primary, colors.primaryDark || colors.primary]}
            style={styles.iconContainer}
          >
            <Ionicons name="swap-vertical" size={40} color="#FFF" />
          </LinearGradient>

          <Text style={[styles.title, { color: colors.text }, isRTL && { fontFamily: 'Cairo_700Bold' }]}>
            {title}
          </Text>
          <Text style={[styles.message, { color: colors.textSecondary }]}>
            {message}
          </Text>

          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: colors.primary }]}
            onPress={onDismissForever}
            activeOpacity={0.8}
          >
            <Text style={[styles.primaryButtonText, isRTL && { fontFamily: 'Cairo_600SemiBold' }]}>
              {btnText}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Text style={[styles.secondaryButtonText, { color: colors.textSecondary }, isRTL && { fontFamily: 'Cairo_600SemiBold' }]}>
              {cancelText}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContainer: {
    width: width - 48,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 28,
    paddingHorizontal: 8,
  },
  primaryButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    width: '100%',
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '500',
  },
});

export default ModeSwitchTipModal;
