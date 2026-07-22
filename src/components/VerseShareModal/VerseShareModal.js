import React, { useState, useRef } from 'react';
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
  PanResponder,
} from 'react-native';
import { styles, storyStyles } from './VerseShareModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
// Preview fills screen width; height is computed dynamically in the component

/* ── Background gradient presets ── */
const BACKGROUNDS = [
  { id: 'teal',    colors: ['#0F5046', '#1B9E8E'] },
  { id: 'ocean',   colors: ['#0D2137', '#1A5276', '#2E86C1'] },
  { id: 'night',   colors: ['#0C0C1E', '#1A1A3E', '#2D2D6E'] },
  { id: 'gold',    colors: ['#4A3600', '#8B6914', '#D4A017'] },
  { id: 'rose',    colors: ['#4A1942', '#803366', '#C56498'] },
  { id: 'emerald', colors: ['#004D40', '#00695C', '#00897B'] },
  { id: 'sunset',  colors: ['#2D1B69', '#B7410E', '#FF6F00'] },
  { id: 'dark',    colors: ['#000000', '#1A1A1A', '#2C2C2C'] },
];


/* ── Layout presets ── */
const LAYOUTS = [
  { id: 'centered', label: 'Center',  align: 'center' },
  { id: 'top',      label: 'Top',     align: 'flex-start' },
  { id: 'bottom',   label: 'Bottom',  align: 'flex-end' },
];

/* ════════════════════════════════════════════
   Story Card — rendered at FULL resolution
   for the capture (1080 × 1920) and also used
   for the on-screen preview (scaled down).
   ════════════════════════════════════════════ */
const StoryCard = React.forwardRef(
  ({ verse, bg, arabicFontSize, layout, showTranslation, showReference, showWatermark, previewMode, previewW, previewH }, ref) => {
    const cardStyle = previewMode
      ? { width: previewW, height: previewH }
      : { width: 1080, height: 1920 };

    const arabicFS = previewMode ? arabicFontSize : arabicFontSize * 2.8;
    const englishFS = previewMode ? arabicFontSize * 0.5 : arabicFontSize * 0.5 * 2.6;

    return (
      <LinearGradient
        colors={bg.colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[storyStyles.card, cardStyle, { justifyContent: layout.align }]}
      >
        {/* Decorative ornaments */}
        <View style={[storyStyles.ornament, { top: previewMode ? 16 : 60, left: previewMode ? 16 : 60 }]}>
          <MaterialCommunityIcons name="star-four-points" size={previewMode ? 24 : 70} color="rgba(255,255,255,0.08)" />
        </View>
        <View style={[storyStyles.ornament, { top: previewMode ? 20 : 70, right: previewMode ? 20 : 70 }]}>
          <MaterialCommunityIcons name="star-four-points" size={previewMode ? 18 : 50} color="rgba(255,255,255,0.06)" />
        </View>
        <View style={[storyStyles.ornament, { bottom: previewMode ? 44 : 160, left: previewMode ? 16 : 60 }]}>
          <MaterialCommunityIcons name="star-four-points" size={previewMode ? 16 : 45} color="rgba(255,255,255,0.06)" />
        </View>
        <View style={[storyStyles.ornament, { bottom: previewMode ? 44 : 160, right: previewMode ? 16 : 60 }]}>
          <MaterialCommunityIcons name="star-four-points" size={previewMode ? 22 : 64} color="rgba(255,255,255,0.07)" />
        </View>

        {/* Content */}
        <View style={[storyStyles.content, { paddingHorizontal: previewMode ? 20 : 80 }]}>
          <Text style={[storyStyles.arabic, { fontSize: arabicFS, lineHeight: arabicFS * 1.7 }]}>
            {verse.arabic}
          </Text>

          {showTranslation && (
            <>
              <View style={[storyStyles.divider, { width: previewMode ? 36 : 100, marginVertical: previewMode ? 12 : 40 }]} />
              <Text style={[storyStyles.english, { fontSize: englishFS, lineHeight: englishFS * 1.6 }]}>
                {"“"}{verse.english}{"”"}
              </Text>
            </>
          )}

          {showReference && (
            <Text style={[storyStyles.reference, { fontSize: previewMode ? 10 : 28, marginTop: previewMode ? 10 : 30 }]}>
              {"— "}{verse.reference}
            </Text>
          )}
        </View>

        {/* Watermark */}
        {showWatermark && (
          <View style={[storyStyles.watermark, { bottom: previewMode ? 12 : 44 }]}>
            {/* App icon + name row */}
            <View style={{ alignItems: 'center', gap: previewMode ? 4 : 12 }}>
              <Image
                source={require('../../../assets/icon.png')}
                style={{
                  width: previewMode ? 28 : 80,
                  height: previewMode ? 28 : 80,
                  borderRadius: previewMode ? 7 : 20,
                }}
              />
              <Text style={[storyStyles.watermarkTitle, { fontSize: previewMode ? 12 : 34 }]}>
                Sajdeen
              </Text>
            </View>

            {/* Divider */}
            <View style={{
              width: previewMode ? 40 : 120,
              height: 1,
              backgroundColor: 'rgba(255,255,255,0.2)',
              marginVertical: previewMode ? 4 : 12,
            }} />

            {/* Store row */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: previewMode ? 4 : 10 }}>
              <Ionicons name="logo-apple" size={previewMode ? 10 : 28} color="rgba(255,255,255,0.7)" />
              <Ionicons name="logo-google-playstore" size={previewMode ? 9 : 25} color="rgba(255,255,255,0.7)" />
              <Text style={[storyStyles.watermarkSub, { fontSize: previewMode ? 8 : 22 }]}>
                Download now
              </Text>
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
  const [arabicFontSize, setArabicFontSize] = useState(24); // 14–40 range
  const [layoutIndex, setLayoutIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showReference, setShowReference] = useState(true);
  const [showWatermark, setShowWatermark] = useState(true);
  const [sharing, setSharing] = useState(false);
  const [isToolbarExpanded, setIsToolbarExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState('background');
  const [previewLayout, setPreviewLayout] = useState({ w: SCREEN_W, h: SCREEN_W * 1.6 });

  const toggleToolbar = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsToolbarExpanded(!isToolbarExpanded);
  };

  const bg = BACKGROUNDS[bgIndex];
  const layout = LAYOUTS[layoutIndex];

  const handleShareAsImage = async () => {
    if (!captureRef.current) return;
    setSharing(true);
    try {
      const uri = await captureRef.current.capture({
        format: 'png',
        quality: 1,
      });
      await Sharing.shareAsync(uri, {
        mimeType: 'image/png',
        dialogTitle: 'Share Verse',
      });
    } catch (e) {
      // ignore
    } finally {
      setSharing(false);
    }
  };

  if (!verse) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
      <View style={[styles.modalContainer, { paddingTop: Math.max(insets.top, 44) }]}>
        <StatusBar barStyle="light-content" />

        {/* ── Top bar ── */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.topBarActions}>
            <TouchableOpacity
              onPress={handleShareAsImage}
              style={styles.iconBtn}
              activeOpacity={0.7}
              disabled={sharing}
            >
              {sharing ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons name="share-social-outline" size={26} color="#FFFFFF" />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleShareAsImage}
              style={[styles.iconBtn, { backgroundColor: '#1B9E8E', borderRadius: 22 }]}
              activeOpacity={0.7}
              disabled={sharing}
            >
              <Ionicons name="download-outline" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Preview (visible) ── */}
        <View
          style={styles.previewWrap}
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            // Fit a 9:16 card inside the available space
            const cardW = Math.min(width, height / 1.6);
            const cardH = cardW * 1.6;
            setPreviewLayout({ w: cardW, h: cardH });
          }}
        >
          <StoryCard
            verse={verse}
            bg={bg}
            arabicFontSize={arabicFontSize}
            layout={layout}
            showTranslation={showTranslation}
            showReference={showReference}
            showWatermark={showWatermark}
            previewMode
            previewW={previewLayout.w}
            previewH={previewLayout.h}
          />
        </View>

        {/* ── Hidden hi-res capture target ── */}
        <View style={styles.hiddenCapture} pointerEvents="none">
          <ViewShot ref={captureRef} options={{ format: 'png', quality: 1 }}>
            <StoryCard
              verse={verse}
              bg={bg}
              arabicFontSize={arabicFontSize}
              layout={layout}
              showTranslation={showTranslation}
              showReference={showReference}
              showWatermark={showWatermark}
              previewMode={false}
            />
          </ViewShot>
        </View>

        {/* ── Toolbar Header / Handle ── */}
        <TouchableOpacity style={styles.toolbarHeader} onPress={toggleToolbar} activeOpacity={0.8}>
           <Ionicons name={isToolbarExpanded ? "chevron-down" : "chevron-up"} size={24} color="rgba(255,255,255,0.5)" />
        </TouchableOpacity>

        {/* ── Toolbar Content (Active Tab) ── */}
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
              <FontSizeSlider value={arabicFontSize} onChange={setArabicFontSize} min={14} max={42} />
            )}

            {activeTab === 'layout' && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.activeToolScroll}>
                {LAYOUTS.map((l, i) => (
                  <TouchableOpacity key={l.id} onPress={() => setLayoutIndex(i)} style={[styles.chip, layoutIndex === i && styles.chipActive]}>
                    <Text style={[styles.chipText, layoutIndex === i && styles.chipTextActive]}>{l.label}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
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

        {/* ── Bottom Tab Bar ── */}
        <View style={styles.bottomTabs}>
           <TabButton icon="color-palette-outline" label="Background" isActive={activeTab === 'background'} onPress={() => { setActiveTab('background'); setIsToolbarExpanded(true); }} />
           <TabButton icon="text-outline" label="Font" isActive={activeTab === 'font'} onPress={() => { setActiveTab('font'); setIsToolbarExpanded(true); }} />
           <TabButton icon="grid-outline" label="Layout" isActive={activeTab === 'layout'} onPress={() => { setActiveTab('layout'); setIsToolbarExpanded(true); }} />
           <TabButton icon="options-outline" label="Elements" isActive={activeTab === 'toggles'} onPress={() => { setActiveTab('toggles'); setIsToolbarExpanded(true); }} />
        </View>
      </View>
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
      color={active ? '#1B9E8E' : '#666'}
    />
    <Text style={[styles.toggleText, active && styles.toggleTextActive]}>{label}</Text>
  </TouchableOpacity>
);

/* ── Tab Button sub-component ── */
const TabButton = ({ icon, label, isActive, onPress }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.tabBtn}>
    <View style={[styles.tabIconWrap, isActive && styles.tabIconWrapActive]}>
      <Ionicons name={icon} size={22} color={isActive ? '#FFFFFF' : 'rgba(255,255,255,0.5)'} />
    </View>
    <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>{label}</Text>
  </TouchableOpacity>
);

/* ── FontSizeSlider ── */
const FontSizeSlider = ({ value, onChange, min, max }) => {
  const trackRef = useRef(null);
  const trackWidth = useRef(0);
  const startX = useRef(0);
  const startVal = useRef(value);

  const valueToPercent = (v) => (v - min) / (max - min);
  const percentToValue = (p) => Math.round(min + p * (max - min));

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (_, gs) => {
        startX.current = gs.x0;
        startVal.current = value;
      },
      onPanResponderMove: (_, gs) => {
        if (trackWidth.current === 0) return;
        const delta = gs.moveX - startX.current;
        const percent = Math.max(0, Math.min(1, valueToPercent(startVal.current) + delta / trackWidth.current));
        onChange(percentToValue(percent));
      },
    })
  ).current;

  const thumbLeft = `${valueToPercent(value) * 100}%`;

  return (
    <View style={{ paddingHorizontal: 24, width: '100%' }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
        <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: '600' }}>A</Text>
        <Text style={{ color: '#FFF', fontSize: 13, fontWeight: '700' }}>{value}px</Text>
        <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 18, fontWeight: '600' }}>A</Text>
      </View>
      <View
        ref={trackRef}
        onLayout={(e) => { trackWidth.current = e.nativeEvent.layout.width; }}
        style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 2 }}
        {...panResponder.panHandlers}
      >
        {/* Filled track */}
        <View style={{
          position: 'absolute', left: 0, top: 0, bottom: 0,
          width: thumbLeft, backgroundColor: '#1B9E8E', borderRadius: 2,
        }} />
        {/* Thumb */}
        <View style={[
          {
            position: 'absolute',
            top: -10, left: thumbLeft,
            width: 24, height: 24,
            borderRadius: 12,
            backgroundColor: '#FFFFFF',
            shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 6, shadowOffset: { width: 0, height: 3 },
            elevation: 6,
            transform: [{ translateX: -12 }],
          },
        ]} />
      </View>
    </View>
  );
};

export default VerseShareModal;
