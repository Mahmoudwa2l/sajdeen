import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Dimensions,
  Animated,
  StatusBar,
  ScrollView,
  Platform,
} from 'react-native';
import { styles } from './DuaStoryModal.styles';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatNumber } from '../../utils/formatUtils';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const STORY_DURATION = 10000; // 10 seconds per dua

const DuaStoryModal = ({ visible, duas, categoryTitle, categoryColor, onClose }) => {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const isRTL = ['ar', 'ur'].includes(i18n.language);
  const accentColor = categoryColor || '#3B82F6';

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  
  // Progress bar animation
  const storyAnimValue = useRef(new Animated.Value(0)).current;
  const isPaused = useRef(false);
  const currentProgress = useRef(0);

  // Touch tracking
  const touchStartTime = useRef(0);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  const startStoryAnimation = (fromValue = 0) => {
    storyAnimValue.setValue(fromValue);
    Animated.timing(storyAnimValue, {
      toValue: 1,
      duration: STORY_DURATION * (1 - fromValue),
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        handleNext();
      }
    });
  };

  const pauseStoryAnimation = () => {
    isPaused.current = true;
    storyAnimValue.stopAnimation((val) => {
      currentProgress.current = val;
    });
  };

  const resumeStoryAnimation = () => {
    if (isPaused.current) {
      isPaused.current = false;
      startStoryAnimation(currentProgress.current);
    }
  };

  // Reset state when modal becomes visible
  useEffect(() => {
    if (visible && duas && duas.length > 0) {
      setCurrentIndex(0);
      setIsCompleted(false);
      fadeAnim.setValue(1);
      scaleAnim.setValue(1);
      slideAnim.setValue(0);
      isPaused.current = false;
      currentProgress.current = 0;
      startStoryAnimation(0);
    } else {
      storyAnimValue.stopAnimation();
    }
    return () => storyAnimValue.stopAnimation();
  }, [visible, duas]);

  // When currentIndex changes, restart animation
  useEffect(() => {
    if (visible && !isCompleted && duas && duas.length > 0) {
      isPaused.current = false;
      currentProgress.current = 0;
      startStoryAnimation(0);
    }
  }, [currentIndex, visible, isCompleted]);

  if (!visible || !duas || duas.length === 0) return null;

  const currentDua = duas[currentIndex];
  const repeatCount = currentDua?.repeat || 1;
  const isLastDua = currentIndex === duas.length - 1;

  const animateTransition = (nextIndex, direction = 'next') => {
    const isNext = direction === 'next';
    const outValue = isRTL 
      ? (isNext ? SCREEN_WIDTH * 0.2 : -SCREEN_WIDTH * 0.2)
      : (isNext ? -SCREEN_WIDTH * 0.2 : SCREEN_WIDTH * 0.2);
    const inValue = isRTL
      ? (isNext ? -SCREEN_WIDTH * 0.2 : SCREEN_WIDTH * 0.2)
      : (isNext ? SCREEN_WIDTH * 0.2 : -SCREEN_WIDTH * 0.2);

    // Fade out and slide
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: outValue,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setCurrentIndex(nextIndex);
      
      // Reset positions for slide in
      slideAnim.setValue(inValue);
      
      // Fade in and slide to center
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 100,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const handlePrevious = () => {
    storyAnimValue.stopAnimation();
    if (currentIndex > 0) {
      animateTransition(currentIndex - 1, 'prev');
    } else {
      startStoryAnimation(0);
    }
  };

  const handleNext = () => {
    storyAnimValue.stopAnimation();
    if (isLastDua) {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        setIsCompleted(true);
        fadeAnim.setValue(1);
      });
    } else {
      animateTransition(currentIndex + 1, 'next');
    }
  };

  const handleTouchStart = (e) => {
    pauseStoryAnimation();
    touchStartTime.current = Date.now();
    touchStartX.current = e.nativeEvent.pageX;
    touchStartY.current = e.nativeEvent.pageY;
  };

  const handleTouchEnd = (e) => {
    resumeStoryAnimation();
    const touchDuration = Date.now() - touchStartTime.current;
    const touchEndX = e.nativeEvent.pageX;
    const touchEndY = e.nativeEvent.pageY;
    
    // Quick tap without much movement
    if (touchDuration < 300 && Math.abs(touchEndX - touchStartX.current) < 15 && Math.abs(touchEndY - touchStartY.current) < 15) {
      if (touchEndX < SCREEN_WIDTH * 0.3) {
        isRTL ? handleNext() : handlePrevious();
      } else {
        isRTL ? handlePrevious() : handleNext();
      }
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="overFullScreen" transparent={false}>
      <LinearGradient 
        colors={[accentColor, '#000000']} 
        style={styles.container}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.6 }}
      >
        <StatusBar barStyle="light-content" />
        
        {/* Story Header */}
        <View style={[styles.header, { paddingTop: Math.max(insets.top, Platform.OS === 'ios' ? 50 : 20) }]}>
          <View style={[styles.segmentsContainer, isRTL && styles.segmentsContainerRTL]}>
            {duas.map((_, index) => {
              let width = '0%';
              if (index < currentIndex) width = '100%';
              if (index === currentIndex) {
                width = storyAnimValue.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%']
                });
              }
              return (
                <View key={index} style={[styles.segmentBackground, isRTL && styles.segmentBackgroundRTL]}>
                  <Animated.View style={[styles.segmentFill, { width }]} />
                </View>
              );
            })}
          </View>
          
          <View style={styles.headerControls}>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>

        {isCompleted ? (
          // Completion Screen
          <View style={styles.completionContainer}>
            <View style={[styles.completionIconWrap, { backgroundColor: accentColor + '40' }]}>
              <Ionicons name="checkmark-circle" size={80} color="#FFF" />
            </View>
            <Text style={styles.completionTitle}>{t('allDuasCompleted', { defaultValue: 'All Duas Completed' })}</Text>
            <Text style={styles.completionSub}>{categoryTitle}</Text>
            
            <TouchableOpacity 
              style={[styles.doneButton, { backgroundColor: accentColor }]} 
              onPress={onClose}
              activeOpacity={0.8}
            >
              <Text style={[styles.doneButtonText, { color: '#FFF' }]}>{t('dismiss', { defaultValue: 'Done' })}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          // Story Content
          <View 
            style={styles.contentContainer}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={resumeStoryAnimation}
          >
            <Animated.View 
              style={[
                styles.duaCard, 
                { 
                  opacity: fadeAnim,
                  transform: [
                    { translateX: slideAnim },
                    { scale: scaleAnim }
                  ]
                }
              ]}
            >
              <ScrollView showsVerticalScrollIndicator={false} bounces={false} contentContainerStyle={styles.scrollContent}>
                <Text style={styles.arabicText}>{currentDua.arabic}</Text>
                
                {!isRTL && (
                  <Text style={styles.transliterationText}>{currentDua.transliteration}</Text>
                )}
                
                <Text style={[styles.translationText, isRTL && styles.translationTextRTL]}>
                  {t(`dua_${currentDua.id}_translation`, { defaultValue: currentDua.translation })}
                </Text>
                
                {(currentDua.benefit || t(`dua_${currentDua.id}_benefit`, { defaultValue: '' })) ? (
                  <View style={styles.benefitRow}>
                    <Ionicons name="sparkles-outline" size={16} color={accentColor} />
                    <Text style={styles.benefitText}>
                      {t(`dua_${currentDua.id}_benefit`, { defaultValue: currentDua.benefit })}
                    </Text>
                  </View>
                ) : null}

                {repeatCount > 1 && (
                  <View style={styles.repeatBadge}>
                    <Ionicons name="repeat" size={16} color={accentColor} />
                    <Text style={[styles.repeatText, { color: accentColor }]}>
                      {t('repeatTimes', { count: repeatCount, defaultValue: `Repeat ${repeatCount} times` })}
                    </Text>
                  </View>
                )}
              </ScrollView>
            </Animated.View>
          </View>
        )}
      </LinearGradient>
    </Modal>
  );
};

export default DuaStoryModal;
