import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { PRIVACY_POLICY_HTML } from '../../constants/privacyPolicyHtml';

/**
 * In-app Privacy Policy (replaces external Google Docs link).
 */
const PrivacyPolicyModal = ({ visible, onClose, colors, isRTL }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.root, { backgroundColor: colors?.background || '#F7FAF9', paddingTop: insets.top }]}>
        <View style={[styles.header, { borderBottomColor: colors?.border || '#D7E3E0' }]}>
          <Text
            style={[
              styles.title,
              {
                color: colors?.text || '#14201E',
                textAlign: isRTL ? 'right' : 'left',
              },
            ]}
          >
            {t('privacyPolicy', { defaultValue: 'Privacy Policy' })}
          </Text>
          <TouchableOpacity
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={t('close', { defaultValue: 'Close' })}
            hitSlop={12}
            style={styles.closeBtn}
          >
            <Ionicons name="close" size={24} color={colors?.text || '#14201E'} />
          </TouchableOpacity>
        </View>
        <WebView
          originWhitelist={['*']}
          source={{ html: PRIVACY_POLICY_HTML, baseUrl: Platform.OS === 'android' ? '' : undefined }}
          style={styles.web}
          startInLoadingState
          showsVerticalScrollIndicator={false}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    paddingRight: 8,
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  web: { flex: 1, backgroundColor: 'transparent' },
});

export default PrivacyPolicyModal;
