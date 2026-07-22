import React, { useEffect, useRef } from 'react';
import { View, Text, Modal, TouchableOpacity, Animated } from 'react-native';
import { styles } from './ActiveAzanScreen.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import useSharedPrayerTimes from '../../utils/PrayerTimesContext';
import { getNotifSettings } from '../../services/notificationService';

const ATHAN_SOUNDS = {
  default: require('../../../assets/sounds/azan_default.wav'),
  makkah: require('../../../assets/sounds/azan_makkah.wav'),
  madinah: require('../../../assets/sounds/azan_madinah.wav'),
  mishary: require('../../../assets/sounds/azan_mishary.wav'),
};

const ActiveAzanScreen = () => {
  const { activeAzanPrayer, dismissAzan } = useSharedPrayerTimes();
  const { t } = useTranslation();
  const soundRef = useRef(null);
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let isCancelled = false;

    if (activeAzanPrayer) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }).start();

      const playAzan = async () => {
        try {
          const settings = await getNotifSettings();
          if (isCancelled) return;

          const soundId = settings?.azanSound || 'default';
          const asset = ATHAN_SOUNDS[soundId] || ATHAN_SOUNDS.default;

          await setAudioModeAsync({
            playsInSilentMode: true,
            shouldPlayInBackground: true,
            interruptionMode: 'doNotMix',
          });
          if (isCancelled) return;

          const player = createAudioPlayer(asset, { downloadFirst: true });

          if (isCancelled) {
            try { player.remove(); } catch (e) {}
            return;
          }

          player.addListener('playbackStatusUpdate', (status) => {
            if (status.didJustFinish) {
              dismissAzan();
            }
          });

          soundRef.current = player;
          player.play();
        } catch (e) {
          console.warn('Failed to play Azan', e);
        }
      };

      playAzan();
    } else {
      scaleAnim.setValue(0);
      if (soundRef.current) {
        try {
          soundRef.current.pause();
          soundRef.current.remove();
        } catch(e) {}
        soundRef.current = null;
      }
    }

    return () => {
      isCancelled = true;
      if (soundRef.current) {
        try {
          soundRef.current.pause();
          soundRef.current.remove();
        } catch(e) {}
        soundRef.current = null;
      }
    };
  }, [activeAzanPrayer]);

  const handleDismiss = () => {
    if (soundRef.current) {
      try {
        soundRef.current.pause();
        soundRef.current.remove();
      } catch(e) {}
      soundRef.current = null;
    }
    dismissAzan();
  };

  if (!activeAzanPrayer) return null;

  return (
    <Modal visible={!!activeAzanPrayer} animationType="fade" transparent statusBarTranslucent>
      <View style={styles.modalContainer}>
        <LinearGradient
          colors={['#10B981', '#059669', '#047857']}
          style={styles.gradientBg}
        >
          <Animated.View style={[styles.content, { transform: [{ scale: scaleAnim }] }]}>
            <View style={[styles.iconContainer, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
              <MaterialCommunityIcons name="mosque" size={60} color="#FFF" />
            </View>
            <Text style={styles.title}>{t('timeForPrayer')}</Text>
            <Text style={styles.subtitle}>{t(activeAzanPrayer)}</Text>

            <TouchableOpacity style={styles.dismissBtn} onPress={handleDismiss} activeOpacity={0.8}>
              <MaterialCommunityIcons name="check-all" size={24} color="#059669" />
              <Text style={[styles.dismissBtnText, { color: '#059669' }]}>{t('dismiss')}</Text>
            </TouchableOpacity>
          </Animated.View>
        </LinearGradient>
      </View>
    </Modal>
  );
};

export default ActiveAzanScreen;
