import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export const styles = StyleSheet.create({
  /* ── Sheet animation (matches QiblaModal) ── */
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  backdropTouch: { flex: 1 },
  sheet: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0, top: 44,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  dragHandle: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 6,
    width: '100%',
  },
  dragHandleBar: {
    width: 44,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },

  /* ── Header ── */
  container: { flex: 1, alignItems: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    width: '100%', paddingHorizontal: 16, marginBottom: 12,
  },
  rowRTL: { flexDirection: 'row-reverse' },
  closeBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.22)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { color: '#FFF', fontSize: 18, lineHeight: 27, fontWeight: '800' },

  /* Selector Pills (Subhan Allah, Alhamdulillah, etc.) */
  selectorWrap: {
    minHeight: 64,
    width: '100%',
    flexGrow: 0,
    marginVertical: 4,
  },
  selectorScroll: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 8,
    alignItems: 'center',
  },
  selectorPill: {
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectorText: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '700',
  },

  /* Arabic Dhikr Display */
  arabicDisplay: {
    fontFamily: 'Amiri_700Bold',
    color: '#FFF',
    fontSize: 34,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 12,
    lineHeight: 70,
  },
  translitDisplay: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    lineHeight: 20,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 0,
    marginBottom: 6,
  },

  /* Hero Count Display Above Subha */
  countHeroBox: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
    paddingVertical: 4,
  },
  countHeroNumber: {
    color: '#FFF',
    fontSize: 54,
    fontWeight: '900',
    lineHeight: 60,
    letterSpacing: -1,
    textAlign: 'center',
  },
  countHeroTarget: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontSize: 18,
    fontWeight: '600',
  },
  countHeroHint: {
    color: 'rgba(255, 255, 255, 0.55)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 2,
    textAlign: 'center',
  },

  /* Stats Row */
  statsRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginTop: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 20, paddingVertical: 14, paddingHorizontal: 28,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
    gap: 20,
  },
  statBox: { alignItems: 'center', gap: 2 },
  statVal: { color: '#FFF', fontSize: 20, lineHeight: 28, fontWeight: '800' },
  statLbl: { color: 'rgba(255,255,255,0.7)', fontSize: 12, lineHeight: 17, fontWeight: '600' },
  statDivider: { width: 1, height: 32 },

  /* Controls */
  controls: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    marginTop: 16,
  },
  controlBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 22, paddingVertical: 11, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)',
  },
  controlBtnText: { color: '#FFF', fontSize: 14, lineHeight: 20, fontWeight: '700' },
});
