import { StyleSheet } from 'react-native';

const HERO_HEIGHT = 300;

export const styles = StyleSheet.create({
  container: { flex: 1 },

  /* ── Hero ── */
  hero: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: HERO_HEIGHT,
    zIndex: 0,
    overflow: 'hidden',
  },
  heroGradient: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 32,
    justifyContent: 'flex-end',
  },
  star1: { position: 'absolute', top: 30, right: 30 },
  star2: { position: 'absolute', top: 60, left: 24 },
  closeBtn: {
    position: 'absolute',
    left: 16,
    zIndex: 100,
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.22)',
    alignItems: 'center', justifyContent: 'center',
  },
  sheetWrap: {
    minHeight: 600,
    zIndex: 10,
  },
  sheetHandle: {
    width: 40, height: 4, borderRadius: 2,
    alignSelf: 'center', marginTop: 12, marginBottom: 8,
  },
  heroContent: { alignItems: 'center' },
  heroIconCircle: {
    width: 88, height: 88, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  heroName: {
    fontFamily: 'Cairo_700Bold',
    color: '#FFFFFF', fontSize: 32,
    letterSpacing: -0.5, marginBottom: 4,
  },
  heroTime: {
    fontFamily: 'Cairo_600SemiBold',
    color: 'rgba(255,255,255,0.65)', fontSize: 15,
    marginBottom: 14,
  },
  rakatPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 25, paddingHorizontal: 16, paddingVertical: 7,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
  },
  rakatText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },

  /* ── Scroll ── */
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  rowRTL: { flexDirection: 'row-reverse' },
  textRTL: { textAlign: 'right' },

  /* ── Sections ── */
  section: { borderRadius: 20, padding: 18 },
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center',
    gap: 8, marginBottom: 14,
  },
  sectionTitle: { fontFamily: 'Cairo_700Bold', fontSize: 16 },
  bodyText: { fontFamily: 'Cairo_400Regular', fontSize: 14, lineHeight: 22 },

  /* ── Hadith ── */
  hadithCard: { borderRadius: 20, padding: 18, borderLeftWidth: 4, overflow: 'hidden' },
  quoteIcon: { marginBottom: 8, opacity: 0.7 },
  hadithText: { fontFamily: 'Amiri_400Regular', fontSize: 16, lineHeight: 26, fontStyle: 'italic' },

  /* ── Sunnah Steps ── */
  stepRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    gap: 12, marginBottom: 12,
  },
  stepNum: {
    width: 26, height: 26, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, marginTop: 1,
  },
  stepNumText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  stepText: { fontFamily: 'Cairo_400Regular', flex: 1, fontSize: 14, lineHeight: 21 },
  surahTip: {
    flexDirection: 'row', alignItems: 'flex-start',
    gap: 8, padding: 12, borderRadius: 14,
    borderWidth: 1, marginTop: 8,
  },
  surahText: { fontFamily: 'Cairo_400Regular', flex: 1, fontSize: 13, lineHeight: 20 },

  /* ── Benefits ── */
  benefitRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    gap: 10, marginBottom: 10,
  },
  benefitDot: {
    width: 7, height: 7, borderRadius: 4,
    marginTop: 7, flexShrink: 0,
  },
  benefitText: { fontFamily: 'Cairo_400Regular', flex: 1, fontSize: 14, lineHeight: 21 },

  /* ── Reminder button ── */
  reminderBtn: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 8,
    paddingVertical: 15, borderRadius: 25,
  },
  reminderBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
