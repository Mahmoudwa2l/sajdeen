import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const FONT_SIZE = Math.max(16, width / 22);

export const mushafPageStyles = StyleSheet.create({
  // ── Page container ──────────────────────────────────────────────────────
  page: {
    width,
    backgroundColor: '#FDF8F0',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 10,
    // height is set dynamically via style prop using pageHeight
  },

  // ── Flex content area (fills space between header & footer) ─────────────
  contentArea: {
    flex: 1,
    justifyContent: 'space-between',
  },

  // ── Loading / Error states ──────────────────────────────────────────────
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#FDF8F0',
  },
  stateText: {
    fontSize: 13, lineHeight: 20,
    color: '#8B6914',
    fontFamily: 'Amiri_400Regular',
    textAlign: 'center',
  },

  // ── Surah banner (Minimalist) ───────────────────────────────────────────
  surahBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
    gap: 12,
  },
  bannerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#C5A97A',
    opacity: 0.6,
  },
  bannerPill: {
    paddingVertical: 4,
    paddingHorizontal: 18,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#C5A97A',
    backgroundColor: '#F9F4E9',
  },
  surahNameAr: {
    fontFamily: 'Amiri_700Bold',
    fontSize: 20, lineHeight: 30,
    color: '#3A2E1A',
    writingDirection: 'rtl',
    },

  // ── Combined header (merged page header + surah banner) ─────────────────
  // Used when a surah starts at the top of the page to save vertical space
  combinedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: '#D4AF3780',
    paddingBottom: 6,
  },
  combinedHeaderSide: {
    minWidth: 36,
  },
  combinedHeaderSideText: {
    fontFamily: 'Amiri_400Regular',
    fontSize: 11, lineHeight: 17,
    color: '#8B6914',
  },
  combinedHeaderCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  combinedHeaderLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#C5A97A',
    opacity: 0.5,
  },
  combinedHeaderPill: {
    paddingVertical: 3,
    paddingHorizontal: 14,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#C5A97A',
    backgroundColor: '#F9F4E9',
  },
  combinedHeaderSurahName: {
    fontFamily: 'Amiri_700Bold',
    fontSize: 17, lineHeight: 26,
    color: '#3A2E1A',
    writingDirection: 'rtl',
    },

  // ── Basmala ─────────────────────────────────────────────────────────────
  basmala: {
    fontFamily: 'Amiri_700Bold',
    fontSize: FONT_SIZE - 2, // smaller font
    color: '#1A1A1A',
    textAlign: 'center',
    writingDirection: 'rtl',
    paddingVertical: 8,
    lineHeight: (FONT_SIZE - 2) * 1.8,
    opacity: 0.85, // slight fade for elegance
  },

  // ── Ayah active highlight (applied to nested <Text> span) ──────────────────
  // backgroundColor on a nested Text highlights just those characters inline.
  ayahActive: {
    backgroundColor: 'rgba(29, 174, 135, 0.22)',
    color: '#0A4A30',
  },

  // ── Mushaf text ──────────────────────────────────────────────────────────
  mushafText: {
    fontFamily: 'Amiri_400Regular',
    fontSize: FONT_SIZE,
    lineHeight: FONT_SIZE * 2.2,
    color: '#1A1A1A',
    textAlign: 'justify',
    writingDirection: 'rtl',
    },
  ayahMarker: {
    fontFamily: 'Amiri_400Regular',
    fontSize: FONT_SIZE - 3,
    color: '#8B4513',
  },

  // ── Page header (Juz / Hizb row) — used when NO surah starts on page ───
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: '#D4AF3780',
    paddingBottom: 4,
  },
  headerText: {
    fontFamily: 'Amiri_400Regular',
    fontSize: 11, lineHeight: 17,
    color: '#8B6914',
  },
  headerSurahName: {
    fontFamily: 'Amiri_700Bold',
    fontSize: 12, lineHeight: 18,
    color: '#1B6B5A',
    textAlign: 'center',
    flex: 1,
  },

  // ── Page footer ──────────────────────────────────────────────
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 0.5,
    borderTopColor: '#D4AF3780',
    paddingTop: 6,
    marginTop: 6,
  },
  footerText: {
    fontFamily: 'Amiri_400Regular',
    fontSize: 11, lineHeight: 17,
    color: '#8B6914',
    minWidth: 40,
  },
  footerTextRight: {
    textAlign: 'right',
  },
  footerOrnament: {
    fontSize: 14, lineHeight: 21,
    color: '#D4AF37',
    textAlign: 'center',
  },
});
