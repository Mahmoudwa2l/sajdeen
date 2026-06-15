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
} from 'react-native';
import { styles, storyStyles } from './VerseShareModal.styles';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';

const { width: SCREEN_W } = Dimensions.get('window');
const STORY_PREVIEW_W = SCREEN_W * 0.58;
const STORY_PREVIEW_H = STORY_PREVIEW_W * 1.6;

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

/* ── Font size presets ── */
const FONTS = [
  { id: 'default',  label: 'Aa',  arabicSize: 24, englishSize: 13 },
  { id: 'large',    label: 'AA',  arabicSize: 30, englishSize: 15 },
  { id: 'compact',  label: 'aA',  arabicSize: 20, englishSize: 12 },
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
  ({ verse, bg, font, layout, showTranslation, showReference, showWatermark, previewMode }, ref) => {
    const cardStyle = previewMode
      ? { width: STORY_PREVIEW_W, height: STORY_PREVIEW_H }
      : { width: 1080, height: 1920 };

    const scale = previewMode ? 1 : 1;
    const arabicFS = previewMode ? font.arabicSize : font.arabicSize * 2.8;
    const englishFS = previewMode ? font.englishSize : font.englishSize * 2.6;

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
          <View style={[storyStyles.watermark, { bottom: previewMode ? 14 : 50 }]}>
            <MaterialCommunityIcons name="mosque" size={previewMode ? 11 : 32} color="rgba(255,255,255,0.35)" />
            <Text style={[storyStyles.watermarkText, { fontSize: previewMode ? 9 : 26 }]}>Sajdeen</Text>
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
  const [fontIndex, setFontIndex] = useState(0);
  const [layoutIndex, setLayoutIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(true);
  const [showReference, setShowReference] = useState(true);
  const [showWatermark, setShowWatermark] = useState(true);
  const [sharing, setSharing] = useState(false);

  const bg = BACKGROUNDS[bgIndex];
  const font = FONTS[fontIndex];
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
      <View style={[styles.modalContainer, { paddingTop: insets.top }]}>
        <StatusBar barStyle="light-content" />

        {/* ── Top bar ── */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>Create Story</Text>
          <TouchableOpacity
            onPress={handleShareAsImage}
            style={styles.shareBtn}
            activeOpacity={0.7}
            disabled={sharing}
          >
            {sharing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="image-outline" size={17} color="#FFFFFF" />
                <Text style={styles.shareBtnText}>Share</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* ── Preview (visible) ── */}
        <View style={styles.previewWrap}>
          <StoryCard
            verse={verse}
            bg={bg}
            font={font}
            layout={layout}
            showTranslation={showTranslation}
            showReference={showReference}
            showWatermark={showWatermark}
            previewMode
          />
        </View>

        {/* ── Hidden hi-res capture target ── */}
        <View style={styles.hiddenCapture} pointerEvents="none">
          <ViewShot ref={captureRef} options={{ format: 'png', quality: 1 }}>
            <StoryCard
              verse={verse}
              bg={bg}
              font={font}
              layout={layout}
              showTranslation={showTranslation}
              showReference={showReference}
              showWatermark={showWatermark}
              previewMode={false}
            />
          </ViewShot>
        </View>

        {/* ── Toolbar ── */}
        <ScrollView
          style={styles.toolbar}
          contentContainerStyle={styles.toolbarInner}
          showsVerticalScrollIndicator={false}
        >
          {/* Backgrounds */}
          <Text style={styles.sectionLabel}>Background</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row}>
            {BACKGROUNDS.map((b, i) => (
              <TouchableOpacity
                key={b.id}
                onPress={() => setBgIndex(i)}
                activeOpacity={0.7}
                style={[styles.bgCircle, bgIndex === i && styles.bgCircleActive]}
              >
                <LinearGradient colors={b.colors} style={styles.bgCircleInner} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Font size */}
          <Text style={styles.sectionLabel}>Font</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row}>
            {FONTS.map((f, i) => (
              <TouchableOpacity
                key={f.id}
                onPress={() => setFontIndex(i)}
                activeOpacity={0.7}
                style={[styles.chip, fontIndex === i && styles.chipActive]}
              >
                <Text style={[styles.chipText, fontIndex === i && styles.chipTextActive]}>{f.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Layout */}
          <Text style={styles.sectionLabel}>Layout</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row}>
            {LAYOUTS.map((l, i) => (
              <TouchableOpacity
                key={l.id}
                onPress={() => setLayoutIndex(i)}
                activeOpacity={0.7}
                style={[styles.chip, layoutIndex === i && styles.chipActive]}
              >
                <Text style={[styles.chipText, layoutIndex === i && styles.chipTextActive]}>{l.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Toggles */}
          <Text style={styles.sectionLabel}>Show / Hide</Text>
          <View style={styles.toggleRow}>
            <TogglePill label="Translation" active={showTranslation} onPress={() => setShowTranslation(!showTranslation)} />
            <TogglePill label="Reference" active={showReference} onPress={() => setShowReference(!showReference)} />
            <TogglePill label="Watermark" active={showWatermark} onPress={() => setShowWatermark(!showWatermark)} />
          </View>
        </ScrollView>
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

export default VerseShareModal;
