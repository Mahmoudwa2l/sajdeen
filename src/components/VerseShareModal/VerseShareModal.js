import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  Dimensions,
  StatusBar,
  ActivityIndicator,
  Image,
  LayoutAnimation,
  Share,
  StyleSheet,
  Alert,
  Linking,
  Clipboard,
} from 'react-native';
import { styles, storyStyles } from './VerseShareModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import Animated, { useSharedValue, useAnimatedStyle, runOnJS } from 'react-native-reanimated';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';

const { width: SCREEN_W } = Dimensions.get('window');

/* ── Background gradient presets ── */
const BACKGROUNDS = [
  { id: 'darkTeal', colors: ['#0A2A26', '#124E46'] }, // Deep Islamic green
  { id: 'obsidian', colors: ['#121212', '#262626'] }, // Sleek dark mode
  { id: 'midnight', colors: ['#0A1128', '#162550'] }, // Deep navy blue
  { id: 'mocha',    colors: ['#3E2723', '#5D4037'] }, // Warm earth brown
  { id: 'plum',     colors: ['#2A0845', '#4E1A70'] }, // Deep spiritual purple
  { id: 'forest',   colors: ['#1B3320', '#2E5437'] }, // Natural forest green
  { id: 'slate',    colors: ['#1F232B', '#343B47'] }, // Modern gray-blue
  { id: 'bronze',   colors: ['#6D4C41', '#8D6E63'] }, // Soft sand/bronze
];

/* ── TikTok-style Platforms removed since direct intents are unsupported in Expo ── */

/* ── Arabic Text Formatter (strips raw HTML for perfect Arabic shaping) ── */
const renderFormattedArabicText = (text, fontSize, style) => {
  if (!text) return null;
  const cleanText = text.replace(/<[^>]*>/g, '').trim();
  return (
    <Text style={[style, { fontSize, lineHeight: Math.round(fontSize * 2.4) }]}>
      {cleanText}
    </Text>
  );
};

/* ════════════════════════════════════════════
   Story Card — rendered at FULL resolution
   for capture (1080 × 1920) & on-screen preview
   ════════════════════════════════════════════ */
const StoryCard = React.forwardRef(
  ({ verse, bg, arabicFontSize, showTranslation, showReference, showWatermark, previewMode, previewW, previewH }, ref) => {
    const scale = previewMode && previewW ? previewW / 1080 : 1;
    const s = (val) => Math.round(val * scale);

    const cardStyle = previewMode
      ? { width: previewW, height: previewH }
      : { width: 1080, height: 1920 };

    const arabicFS = s(arabicFontSize);
    const englishFS = s(arabicFontSize * 0.45);

    const cleanEnglish = verse.english ? verse.english.replace(/<[^>]*>/g, '').trim() : '';
    const cleanReference = verse.reference ? verse.reference.replace(/<[^>]*>/g, '').trim() : '';

    return (
      <LinearGradient
        colors={bg.colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[storyStyles.card, cardStyle, { justifyContent: 'center' }]}
      >
        {/* Content */}
        <View style={[storyStyles.content, { paddingHorizontal: s(80) }]}>
          {renderFormattedArabicText(verse.arabic, arabicFS, storyStyles.arabic)}

          {showTranslation && !!cleanEnglish && (
            <>
              <View style={[storyStyles.divider, { width: s(120), marginVertical: s(40) }]} />
              <Text style={[storyStyles.english, { fontSize: englishFS, lineHeight: Math.round(englishFS * 1.6) }]}>
                {"“"}{cleanEnglish}{"”"}
              </Text>
            </>
          )}

          {showReference && !!cleanReference && (
            <Text style={[storyStyles.reference, { fontSize: s(32), marginTop: s(36) }]}>
              {"— "}{cleanReference}
            </Text>
          )}
        </View>

        {/* Watermark */}
        {showWatermark && (
          <View style={[storyStyles.watermark, { bottom: s(60) }]}>
            <View style={[storyStyles.watermarkBadge, { paddingHorizontal: s(16), paddingVertical: s(8), borderRadius: s(24), borderWidth: s(1), gap: s(12) }]}>
              <Image source={require('../../../assets/icon.png')} style={{ width: s(40), height: s(40), borderRadius: s(10) }} />
              <View>
                <Text style={[storyStyles.watermarkTitle, { fontSize: s(22) }]}>Sajdeen</Text>
                <Text style={[storyStyles.watermarkSub, { fontSize: s(16), marginTop: -4 }]}>Daily Muslim App</Text>
              </View>
            </View>
          </View>
        )}
      </LinearGradient>
    );
  }
);

/* ════════════════════════════════════
   Main Modal
   ════════════════════════════════════ */
const VerseShareModal = ({ visible, onClose, verse }) => {
  const insets = useSafeAreaInsets();
  const captureRef = useRef();

  const [bgIndex, setBgIndex] = useState(0);
  const [arabicFontSize, setArabicFontSize] = useState(100);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showReference, setShowReference] = useState(true);
  const [showWatermark, setShowWatermark] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [activePlatform, setActivePlatform] = useState(null);
  const [shareSheetVisible, setShareSheetVisible] = useState(false);
  const [isToolbarExpanded, setIsToolbarExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState('background');
  const [previewLayout, setPreviewLayout] = useState({ w: 0, h: 0 });

  const toggleToolbar = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsToolbarExpanded(!isToolbarExpanded);
  };

  const bg = BACKGROUNDS[bgIndex];

  const captureWithTimeout = async (ref, timeoutMs = 5000) => {
    if (!ref.current || !ref.current.capture) {
      throw new Error('Capture ref not ready');
    }
    let timeoutId;
    try {
      return await Promise.race([
        ref.current.capture({ format: 'png', quality: 1 }),
        new Promise((_, reject) => {
          timeoutId = setTimeout(() => reject(new Error('Capture timeout')), timeoutMs);
        }),
      ]);
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const handleShareToPlatform = async (platformId) => {
    setActivePlatform(platformId);
    setSharing(true);
    try {
      // Save to gallery
      if (platformId === 'save') {
        let uri = null;
        try { uri = await captureWithTimeout(captureRef); } catch (err) {}
        if (uri) {
          const { status } = await MediaLibrary.requestPermissionsAsync();
          if (status === 'granted') {
            await MediaLibrary.saveToLibraryAsync(uri);
            Alert.alert('✅', 'Image saved to gallery');
          } else {
            Alert.alert('Permission needed', 'Please allow photo library access to save images.');
          }
        } else {
          Alert.alert('Error', 'Could not capture image. Please try again.');
        }
        return;
      }

      // Copy text
      if (platformId === 'copy') {
        const cleanArabic = verse.arabic ? verse.arabic.replace(/<[^>]*>/g, '') : '';
        const cleanEnglish = verse.english ? verse.english.replace(/<[^>]*>/g, '') : '';
        const cleanRef = verse.reference ? verse.reference.replace(/<[^>]*>/g, '') : '';
        const text = `${cleanArabic}\n\n"${cleanEnglish}"\n— ${cleanRef}\n\nShared via Sajdeen App`;
        Clipboard.setString(text);
        Alert.alert('✅', 'Text copied to clipboard');
        return;
      }

      // Share image via native share sheet (image pre-loaded)
      let uri = null;
      try { uri = await captureWithTimeout(captureRef); } catch (err) {}
      if (!uri) {
        Alert.alert('Error', 'Could not capture image. Please try again.');
        return;
      }
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Share Verse',
        UTI: 'public.png',
      });
    } catch (e) {
      if (e?.message !== 'User did not share') {
        console.warn('[Share] Sharing error:', e);
        Alert.alert('Error', 'Something went wrong while sharing. Please try again.');
      }
    } finally {
      setSharing(false);
      setActivePlatform(null);
    }
  };

  const handleCopyText = async () => {
    if (!verse) return;
    const cleanArabic = verse.arabic ? verse.arabic.replace(/<[^>]*>/g, '') : '';
    const cleanEnglish = verse.english ? verse.english.replace(/<[^>]*>/g, '') : '';
    const cleanRef = verse.reference ? verse.reference.replace(/<[^>]*>/g, '') : '';
    const text = `${cleanArabic}\n\n"${cleanEnglish}"\n— ${cleanRef}\n\nShared via Sajdeen App`;
    try {
      await Share.share({ message: text });
      setShareSheetVisible(false);
    } catch (e) {}
  };

  if (!verse) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={[styles.modalContainer, { paddingTop: Math.max(insets.top, 44) }]}>
        <StatusBar barStyle="light-content" />

        {/* ── Top bar ── */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.topBarTitle}>Share Ayah</Text>

          <TouchableOpacity
            onPress={() => handleShareToPlatform('share')}
            style={styles.shareBtn}
            activeOpacity={0.8}
            disabled={sharing}
          >
            {sharing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="share-social-outline" size={18} color="#FFFFFF" />
                <Text style={styles.shareBtnText}>Share</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* ── Preview (visible & perfectly aligned) ── */}
        <View
          style={styles.previewWrap}
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            if (width > 0 && height > 0) {
              const targetAspect = 9 / 16;
              let cardH = height * 0.95;
              let cardW = cardH * targetAspect;
              if (cardW > width - 32) {
                cardW = width - 32;
                cardH = cardW / targetAspect;
              }
              setPreviewLayout({ w: Math.round(cardW), h: Math.round(cardH) });
            }
          }}
        >
          {previewLayout.w > 0 && previewLayout.h > 0 && (
            <StoryCard
              verse={verse}
              bg={bg}
              arabicFontSize={arabicFontSize}
              showTranslation={showTranslation}
              showReference={showReference}
              showWatermark={showWatermark}
              previewMode
              previewW={previewLayout.w}
              previewH={previewLayout.h}
            />
          )}
        </View>

        {/* ── Hidden hi-res capture target (1080x1920) ── */}
        <View
          style={styles.hiddenCapture}
          pointerEvents="none"
          collapsable={false}
        >
          <ViewShot
            ref={captureRef}
            options={{ format: 'png', quality: 1 }}
            style={{ width: 1080, height: 1920 }}
          >
            <StoryCard
              verse={verse}
              bg={bg}
              arabicFontSize={arabicFontSize}
              showTranslation={showTranslation}
              showReference={showReference}
              showWatermark={showWatermark}
              previewMode={false}
            />
          </ViewShot>
        </View>

        {/* ── Toolbar Container ── */}
        <View style={styles.toolbarContainer}>
          <TouchableOpacity style={styles.toolbarHeader} onPress={toggleToolbar} activeOpacity={0.8}>
            <View style={styles.toolbarHandle} />
          </TouchableOpacity>

          {/* Active Tool Content */}
          {isToolbarExpanded && (
            <View style={styles.activeToolContainer}>
              {activeTab === 'background' && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.activeToolScroll}>
                  {BACKGROUNDS.map((b, i) => (
                    <TouchableOpacity key={b.id} onPress={() => setBgIndex(i)} style={[styles.bgCircle, bgIndex === i && styles.bgCircleActive]}>
                      <LinearGradient colors={b.colors} style={styles.bgCircleInner} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}

              {activeTab === 'font' && (
                <FontSizeSlider value={arabicFontSize} onChange={setArabicFontSize} min={60} max={180} />
              )}

              {activeTab === 'toggles' && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.activeToolScroll}>
                  <TogglePill label="Translation" active={showTranslation} onPress={() => setShowTranslation(!showTranslation)} />
                  <TogglePill label="Reference" active={showReference} onPress={() => setShowReference(!showReference)} />
                  <TogglePill label="Watermark" active={showWatermark} onPress={() => setShowWatermark(!showWatermark)} />
                </ScrollView>
              )}
            </View>
          )}

          {/* Bottom Tab Bar */}
          <View style={styles.bottomTabs}>
            <TabButton icon="color-palette-outline" label="Background" isActive={activeTab === 'background'} onPress={() => { setActiveTab('background'); setIsToolbarExpanded(true); }} />
            <TabButton icon="text-outline" label="Font" isActive={activeTab === 'font'} onPress={() => { setActiveTab('font'); setIsToolbarExpanded(true); }} />
            <TabButton icon="options-outline" label="Elements" isActive={activeTab === 'toggles'} onPress={() => { setActiveTab('toggles'); setIsToolbarExpanded(true); }} />
            <TabButton icon="download-outline" label="Save" isActive={false} onPress={() => handleShareToPlatform('save')} />
            <TabButton icon="copy-outline" label="Copy" isActive={false} onPress={() => handleShareToPlatform('copy')} />
          </View>
        </View>
      </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

/* ── Toggle pill sub-component ── */
const TogglePill = ({ label, active, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    style={[styles.toggle, active && styles.toggleActive]}
  >
    <Ionicons
      name={active ? 'checkmark-circle' : 'ellipse-outline'}
      size={15}
      color={active ? '#1B9E8E' : 'rgba(255,255,255,0.4)'}
    />
    <Text style={[styles.toggleText, active && styles.toggleTextActive]}>{label}</Text>
  </TouchableOpacity>
);

/* ── Tab Button sub-component ── */
const TabButton = ({ icon, label, isActive, onPress }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.tabBtn}>
    <View style={[styles.tabIconWrap, isActive && styles.tabIconWrapActive]}>
      <Ionicons name={icon} size={20} color={isActive ? '#FFFFFF' : 'rgba(255,255,255,0.5)'} />
    </View>
    <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>{label}</Text>
  </TouchableOpacity>
);

/* ── FontSizeSlider (Reanimated — runs on native UI thread) ── */
const FontSizeSlider = React.memo(({ value, onChange, min, max }) => {
  const trackWidth = useSharedValue(0);
  const progress = useSharedValue((value - min) / (max - min));
  const [displayValue, setDisplayValue] = useState(value);

  // Sync shared value when parent value changes (e.g. from +/- buttons)
  React.useEffect(() => {
    progress.value = (value - min) / (max - min);
    setDisplayValue(value);
  }, [value]);

  const updateDisplay = useCallback((val) => {
    setDisplayValue(val);
  }, []);

  const commitValue = useCallback((val) => {
    setDisplayValue(val);
    onChange(val);
  }, [onChange]);

  const pan = Gesture.Pan()
    .onBegin((e) => {
      'worklet';
      if (trackWidth.value > 0) {
        const ratio = Math.max(0, Math.min(1, e.x / trackWidth.value));
        progress.value = ratio;
        const newVal = Math.round(min + ratio * (max - min));
        runOnJS(updateDisplay)(newVal);
      }
    })
    .onUpdate((e) => {
      'worklet';
      if (trackWidth.value > 0) {
        const ratio = Math.max(0, Math.min(1, e.x / trackWidth.value));
        progress.value = ratio;
        const newVal = Math.round(min + ratio * (max - min));
        runOnJS(commitValue)(newVal);
      }
    })
    .onEnd((e) => {
      'worklet';
      if (trackWidth.value > 0) {
        const ratio = Math.max(0, Math.min(1, e.x / trackWidth.value));
        progress.value = ratio;
        const newVal = Math.round(min + ratio * (max - min));
        runOnJS(commitValue)(newVal);
      }
    })
    .minDistance(0)
    .hitSlop({ top: 15, bottom: 15, left: 0, right: 0 });

  const tap = Gesture.Tap()
    .onEnd((e) => {
      'worklet';
      if (trackWidth.value > 0) {
        const ratio = Math.max(0, Math.min(1, e.x / trackWidth.value));
        progress.value = ratio;
        const newVal = Math.round(min + ratio * (max - min));
        runOnJS(commitValue)(newVal);
      }
    });

  const gesture = Gesture.Race(pan, tap);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const thumbStyle = useAnimatedStyle(() => ({
    left: `${progress.value * 100}%`,
  }));

  return (
    <View style={{ paddingHorizontal: 20, width: '100%' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <TouchableOpacity
          onPress={() => onChange(Math.max(min, value - 4))}
          style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}
          activeOpacity={0.7}
        >
          <Ionicons name="remove" size={18} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={{ flex: 1 }}>
          <Text style={{ color: '#FFF', fontFamily: 'Cairo_700Bold', fontSize: 12, textAlign: 'center', marginBottom: 8 }}>
            {displayValue}
          </Text>
          <GestureDetector gesture={gesture}>
            <Animated.View
              onLayout={(e) => { trackWidth.value = e.nativeEvent.layout.width; }}
              style={{ height: 30, justifyContent: 'center' }}
            >
              <View style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 2, overflow: 'hidden' }}>
                <Animated.View style={[{
                  position: 'absolute', left: 0, top: 0, bottom: 0,
                  backgroundColor: '#1B9E8E', borderRadius: 2,
                }, fillStyle]} />
              </View>
              <Animated.View style={[{
                position: 'absolute',
                top: 3,
                width: 24, height: 24,
                borderRadius: 12,
                backgroundColor: '#FFFFFF',
                shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 6, shadowOffset: { width: 0, height: 3 },
                elevation: 6,
                transform: [{ translateX: -12 }],
              }, thumbStyle]} />
            </Animated.View>
          </GestureDetector>
        </View>

        <TouchableOpacity
          onPress={() => onChange(Math.min(max, value + 4))}
          style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
});

export default VerseShareModal;
