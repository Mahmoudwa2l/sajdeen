import { StyleSheet } from 'react-native';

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
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
  },
  dragHandle: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
    width: '100%',
  },
  dragHandleBar: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },

  /* ── Layout ── */
  container: { flex: 1, alignItems: 'center' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    width: '100%', paddingHorizontal: 16, marginBottom: 20,
  },
  rowRTL: { flexDirection: 'row-reverse' },
  closeBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.22)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { color: '#FFF', fontSize: 17, fontWeight: '700' },

  selectorWrap: { maxHeight: 44, width: '100%', flexGrow: 0 },
  selectorScroll: { paddingHorizontal: 16, gap: 8 },
  selectorPill: {
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1,
  },
  selectorText: { fontSize: 13, fontWeight: '600' },

  arabicDisplay: {
    fontFamily: 'Amiri_700Bold',
    color: '#FFF', fontSize: 32,
    textAlign: 'center', marginTop: 24, lineHeight: 52,
  },
  translitDisplay: {
    color: 'rgba(255,255,255,0.85)', fontSize: 14, fontStyle: 'italic',
    textAlign: 'center', marginTop: 4,
  },
  meaningDisplay: {
    color: 'rgba(255,255,255,0.7)', fontSize: 13,
    textAlign: 'center', marginTop: 3,
  },

  counterArea: { marginTop: 32, alignItems: 'center', justifyContent: 'center' },
  completedFlash: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    zIndex: 5,
  },
  counterCircle: {
    width: 200, height: 200, borderRadius: 100,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)',
  },
  progressRingBg: { position: 'absolute', inset: 8, borderRadius: 100, borderWidth: 2 },
  progressFill: { position: 'absolute', inset: 8, borderRadius: 100, borderWidth: 0 },
  counterInner: {
    width: 160, height: 160, borderRadius: 80,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    gap: 2,
  },
  countNumber: {
    color: '#FFF', fontSize: 56, fontWeight: '800', lineHeight: 64, letterSpacing: -2,
  },
  countTarget: { color: 'rgba(255,255,255,0.65)', fontSize: 16, fontWeight: '600' },
  tapHint: { color: 'rgba(255,255,255,0.55)', fontSize: 11, marginTop: 2 },

  statsRow: {
    flexDirection: 'row', alignItems: 'center', marginTop: 32,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 20, paddingVertical: 16, paddingHorizontal: 32,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
    gap: 24,
  },
  statBox: { alignItems: 'center', gap: 4 },
  statVal: { color: '#FFF', fontSize: 22, fontWeight: '800' },
  statLbl: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '600' },
  statDivider: { width: 1, height: 36 },

  controls: {
    flexDirection: 'row', gap: 12, marginTop: 24,
  },
  controlBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 20, paddingVertical: 12, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  controlBtnText: { color: '#FFF', fontSize: 13, fontWeight: '600' },
});
