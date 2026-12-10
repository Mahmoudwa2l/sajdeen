import { StyleSheet } from 'react-native';

const HERO_HEIGHT = 270;

export const styles = StyleSheet.create({
  container: { flex: 1 },

  /* Hero – fixed behind scroll */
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
    paddingBottom: 28,
    justifyContent: 'flex-end',
  },
  heroCenter: { alignItems: 'center', gap: 10 },
  heroIconWrap: {
    width: 80, height: 80, borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center', justifyContent: 'center',
  },
  heroTitle: {
    color: '#FFF', fontSize: 24, lineHeight: 36, fontWeight: '800',
    letterSpacing: -0.3, textAlign: 'center',
  },
  heroPill: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)',
  },
  heroPillText: { color: '#FFF', fontSize: 13, lineHeight: 20, fontWeight: '700' },
  decCircle1: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.09)', top: -50, right: -30,
  },
  decCircle2: {
    position: 'absolute', width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.07)', top: 40, right: 80,
  },

  /* Close – always on top */
  closeBtn: {
    position: 'absolute',
    left: 16,
    zIndex: 100,
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.22)',
    alignItems: 'center', justifyContent: 'center',
  },

  /* Scrollable sheet */
  scrollContent: { flexGrow: 1 },
  sheet: {
    minHeight: 500,
    paddingHorizontal: 16,
    paddingTop: 12,
    zIndex: 10,
  },
  handle: {
    width: 40, height: 4, borderRadius: 2,
    alignSelf: 'center', marginBottom: 20,
  },

  /* Empty */
  emptyWrap: { paddingTop: 60, alignItems: 'center', gap: 14 },
  emptyText: { fontSize: 14, lineHeight: 21, textAlign: 'center' },

  /* Duas list */
  duasList: { gap: 16 },

  /* Dua card */
  duaCard: {
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  duaTop: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12, gap: 10,
  },
  rowRTL: { flexDirection: 'row-reverse' },
  textRTL: { textAlign: 'right' },
  numBadge: {
    width: 28, height: 28, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1.5,
  },
  numText: { fontSize: 12, lineHeight: 18, fontWeight: '800' },
  sourceText: { flex: 1, fontSize: 12, lineHeight: 18, fontWeight: '500' },
  arabicBox: {
    paddingHorizontal: 18, paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  arabicText: {
    fontFamily: 'Amiri_400Regular',
    fontSize: 24, textAlign: 'right', lineHeight: 44,
  },
  translitText: {
    paddingHorizontal: 18, paddingTop: 14,
    fontSize: 13, fontStyle: 'italic', lineHeight: 20,
  },
  translationText: {
    paddingHorizontal: 18, paddingTop: 8, paddingBottom: 12,
    fontSize: 14, lineHeight: 22,
  },
  benefitRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 6,
    marginHorizontal: 18, paddingTop: 10, paddingBottom: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  benefitText: { flex: 1, fontSize: 12, fontStyle: 'italic', lineHeight: 18 },
  actions: {
    flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 14, gap: 10,
  },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, borderWidth: 1,
  },
  actionLabel: { fontSize: 12, lineHeight: 18, fontWeight: '600' },

  /* Inline card navigation */
  inlineNavContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  inlineNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    gap: 6,
  },
  inlinePrevBtn: {
    borderWidth: 1,
    flex: 1,
  },
  inlineNextBtn: {
    flex: 1.3,
  },
  inlineNavBtnText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  inlineNextBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },

  /* Floating Bottom Navigation Bar */
  floatingNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
    zIndex: 150,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 6,
  },
  prevBtn: {
    borderWidth: 1,
  },
  nextBtn: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  navBtnText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  nextBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  counterBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterText: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
});
