import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Linking, Alert, Platform, Modal, Pressable, Animated, Dimensions, TouchableWithoutFeedback } from 'react-native';
import { PanGestureHandler, State, GestureHandlerRootView } from 'react-native-gesture-handler';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = SCREEN_HEIGHT * 0.25;
import { styles } from './QuickActions.styles';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { useTranslation } from 'react-i18next';
import * as Location from 'expo-location';
import QiblaModal from '../QiblaModal';

const QuickActionCard = ({ label, title, icon, color, colors, isRTL, onPress }) => (
  <TouchableOpacity
    style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}
    activeOpacity={0.7}
    onPress={onPress}
  >
    <View style={[styles.cardContent, isRTL && styles.rowRTL]}>
      <View style={[styles.textBlock, isRTL && styles.textBlockRTL]}>
        <Text style={[styles.actionLabel, { color: colors.textSecondary }]}>{label}</Text>
        <Text style={[styles.actionTitle, { color: colors.text }]}>{title}</Text>
      </View>
      <View style={[styles.actionIcon, { backgroundColor: color }]}>
        <MaterialCommunityIcons name={icon} size={22} color="#FFFFFF" />
      </View>
    </View>
  </TouchableOpacity>
);

// --- Map app picker modal ---
const MapAppOption = ({ name, icon, iconColor, colors, isRTL, onPress }) => (
  <Pressable
    style={({ pressed }) => [
      styles.mapOption,
      { backgroundColor: pressed ? colors.background : colors.surface },
      isRTL && styles.rowRTL,
    ]}
    onPress={onPress}
  >
    <View style={[styles.mapOptionIcon, { backgroundColor: iconColor }]}>
      <MaterialCommunityIcons name={icon} size={20} color="#FFFFFF" />
    </View>
    <Text style={[styles.mapOptionText, { color: colors.text }, isRTL && { textAlign: 'right' }]}>
      {name}
    </Text>
    <MaterialCommunityIcons
      name={isRTL ? 'chevron-left' : 'chevron-right'}
      size={20}
      color={colors.textSecondary}
    />
  </Pressable>
);

const MapAppPickerModal = ({ visible, onClose, onSelect, colors, isRTL, t }) => {
  const panY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const panRef = useRef(null);
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const isDismissing = useRef(false);

  useEffect(() => {
    if (visible) {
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
    }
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

  const dismissRef = useRef(dismissSheet);
  dismissRef.current = dismissSheet;

  const onGestureEvent = (e) => {
    const { translationY } = e.nativeEvent;
    if (translationY > 0) {
      panY.setValue(translationY);
    }
  };

  const onHandlerStateChange = (e) => {
    if (e.nativeEvent.oldState === State.ACTIVE) {
      const { translationY, velocityY } = e.nativeEvent;
      if (translationY > DISMISS_THRESHOLD || velocityY > 500) {
        dismissRef.current();
      } else {
        Animated.spring(panY, {
          toValue: 0,
          damping: 22,
          stiffness: 400,
          mass: 0.8,
          useNativeDriver: true,
        }).start();
      }
    }
  };

  const sheetOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT * 0.6],
    outputRange: [1, 0.92],
    extrapolate: 'clamp',
  });
  const sheetScale = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT],
    outputRange: [1, 0.95],
    extrapolate: 'clamp',
  });
  const backdropOpacity = panY.interpolate({
    inputRange: [0, SCREEN_HEIGHT],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const finalBackdropOpacity = Animated.multiply(backdropAnim, backdropOpacity);

  return (
    <Modal visible={visible} transparent={true} animationType="none" statusBarTranslucent={true} onRequestClose={dismissSheet}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Animated.View style={[styles.modalOverlay, { opacity: finalBackdropOpacity }]}>
          <TouchableWithoutFeedback onPress={dismissSheet}>
            <View style={{ flex: 1 }} />
          </TouchableWithoutFeedback>
        </Animated.View>

        <PanGestureHandler
          ref={panRef}
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={onHandlerStateChange}
          activeOffsetY={[-10, 10]}
        >
          <Animated.View
            style={[
              styles.modalSheet,
              {
                backgroundColor: colors.surface,
                opacity: sheetOpacity,
                transform: [{ translateY: panY }, { scale: sheetScale }],
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
              },
            ]}
          >
            <View style={styles.modalHandle} />
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {t('chooseMapApp') || 'Open in Maps'}
            </Text>
            <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
              {t('chooseMapAppSubtitle') || 'Find the nearest mosque using'}
            </Text>

            <MapAppOption
              name="Apple Maps"
              icon="map"
              iconColor="#1C1C1E"
              colors={colors}
              isRTL={isRTL}
              onPress={() => { dismissSheet(); onSelect('apple'); }}
            />
            <MapAppOption
              name="Google Maps"
              icon="google-maps"
              iconColor="#34A853"
              colors={colors}
              isRTL={isRTL}
              onPress={() => { dismissSheet(); onSelect('google'); }}
            />
            <MapAppOption
              name="Waze"
              icon="waze"
              iconColor="#33CCFF"
              colors={colors}
              isRTL={isRTL}
              onPress={() => { dismissSheet(); onSelect('waze'); }}
            />
          </Animated.View>
        </PanGestureHandler>
      </GestureHandlerRootView>
    </Modal>
  );
};

const QuickActions = () => {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const isRTL = ['ar', 'ur'].includes(i18n.language);

  const [qiblaVisible, setQiblaVisible] = useState(false);
  const [mapPickerVisible, setMapPickerVisible] = useState(false);
  const [coords, setCoords] = useState(null);

  const openInApp = async (app, latitude, longitude) => {
    let url;
    const label = encodeURIComponent('Mosque');

    switch (app) {
      case 'apple':
        url = `maps://?q=${label}&sll=${latitude},${longitude}&z=15`;
        break;
      case 'google':
        // Use the geo-anchored "near" search with ll= so it skips the geolocation
        // step and goes straight to results — this is what cuts the load time.
        url = `comgooglemaps://?q=mosque&center=${latitude},${longitude}&zoom=15`;
        break;
      case 'waze':
        url = `waze://?q=mosque&ll=${latitude},${longitude}&navigate=yes`;
        break;
      default:
        return;
    }

    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      Linking.openURL(url);
      return;
    }

    // Fallbacks to web versions if the native app isn't installed
    switch (app) {
      case 'apple':
        Linking.openURL(`https://maps.apple.com/?q=${label}&sll=${latitude},${longitude}&z=15`);
        break;
      case 'google':
        Linking.openURL(
          `https://www.google.com/maps/search/?api=1&query=mosque&query_place_id=&center=${latitude},${longitude}`
        );
        break;
      case 'waze':
        Linking.openURL(`https://waze.com/ul?q=mosque&ll=${latitude},${longitude}&navigate=yes`);
        break;
    }
  };

  const handleMosque = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('locationDenied'), t('mosqueFindMsg'));
      return;
    }
    try {
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = loc.coords;
      setCoords({ latitude, longitude });

      if (Platform.OS === 'android') {
        // Android natively shows a chooser with all installed map apps for the geo: intent.
        // Adding z= keeps the zoom tight so results render faster.
        Linking.openURL(`geo:${latitude},${longitude}?q=mosque&z=15`);
      } else {
        // iOS: use our own styled picker instead of the plain Alert
        setMapPickerVisible(true);
      }
    } catch (e) {
      Alert.alert(t('error'), t('couldNotGetYourLocation'));
    }
  };

  const handleSelectMapApp = (app) => {
    setMapPickerVisible(false);
    if (coords) {
      openInApp(app, coords.latitude, coords.longitude);
    }
  };

  return (
    <>
      <View style={[styles.container, isRTL && styles.rowRTL]}>
        <QuickActionCard
          label={t('locateLabel')}
          title={t('qibla')}
          icon="compass-outline"
          color={colors.primary}
          colors={colors}
          isRTL={isRTL}
          onPress={() => setQiblaVisible(true)}
        />
        <QuickActionCard
          label={t('findNearest')}
          title={t('mosque')}
          icon="mosque"
          color={colors.primary}
          colors={colors}
          isRTL={isRTL}
          onPress={handleMosque}
        />
      </View>

      <QiblaModal
        visible={qiblaVisible}
        onClose={() => setQiblaVisible(false)}
      />

      <MapAppPickerModal
        visible={mapPickerVisible}
        onClose={() => setMapPickerVisible(false)}
        onSelect={handleSelectMapApp}
        colors={colors}
        isRTL={isRTL}
        t={t}
      />
    </>
  );
};

export default QuickActions;
