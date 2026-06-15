import { StyleSheet } from 'react-native';

const RING = 260;

export const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row-reverse' },

  /* sheet styles */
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
  },

  header: {
    width: '100%',
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
  },
  closeBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { color: '#FFF', fontSize: 18, fontWeight: '800', textAlign: 'center' },
  headerSub:   { color: 'rgba(255,255,255,0.45)', fontSize: 11, textAlign: 'center', marginTop: 2 },

  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 40 },
  loadingText: { color: 'rgba(255,255,255,0.55)', fontSize: 15, textAlign: 'center' },

  accBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    alignSelf: 'center', borderRadius: 25,
    paddingHorizontal: 16, paddingVertical: 7, marginBottom: 12,
  },
  accDot:  { width: 8, height: 8, borderRadius: 4 },
  accText: { fontSize: 12, fontWeight: '700' },

  compassWrap: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center', marginVertical: 20 },
  outerRing: {
    width: RING, height: RING, borderRadius: RING / 2,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
    position: 'relative', overflow: 'hidden',
  },
  outerRingAligned: {
    borderColor: '#50C878',
    backgroundColor: 'rgba(80,200,120,0.06)',
  },
  cardinal: { position: 'absolute' },
  cardinalTxt: { color: 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: '800' },
  cardinalN:   { color: '#FF6B6B', fontSize: 15 },

  innerCircle: {
    width: 76, height: 76, borderRadius: 38,
    backgroundColor: 'rgba(27,158,142,0.18)',
    borderWidth: 2, borderColor: 'rgba(27,158,142,0.35)',
    alignItems: 'center', justifyContent: 'center',
  },
  innerCircleAligned: {
    backgroundColor: 'rgba(80,200,120,0.18)',
    borderColor: '#50C87870',
  },

  /* needle */
  needle: {
    position: 'absolute',
    width: 8,
    height: RING - 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  needleHead: {
    position: 'absolute', top: 4,
    width: 0, height: 0,
    borderLeftWidth: 7, borderRightWidth: 7, borderBottomWidth: 64,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
    borderBottomColor: '#1B9E8E',
  },
  needleTail: {
    position: 'absolute', bottom: 4,
    width: 0, height: 0,
    borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 52,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
    borderTopColor: 'rgba(255,255,255,0.18)',
  },

  infoPanel: {
    flexDirection: 'row', alignSelf: 'center',
    width: '90%', justifyContent: 'space-evenly',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 20, paddingVertical: 14, paddingHorizontal: 12,
    marginVertical: 14,
  },
  infoCell:    { alignItems: 'center', paddingHorizontal: 18 },
  infoVal:     { color: '#FFF', fontSize: 22, fontWeight: '800' },
  infoLbl:     { color: 'rgba(255,255,255,0.45)', fontSize: 11, fontWeight: '600', marginTop: 2 },
  infoDivider: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.12)' },

  banner: {
    width: '90%', alignSelf: 'center',
    borderRadius: 14,
    paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center',
  },
  bannerTxt: { fontSize: 14, fontWeight: '700', textAlign: 'center' },

  coords: {
    color: 'rgba(255,255,255,0.3)', fontSize: 11,
    textAlign: 'center', marginTop: 10, letterSpacing: 0.3,
  },
  hint: {
    color: 'rgba(255,255,255,0.25)', fontSize: 11,
    textAlign: 'center', marginTop: 8, paddingHorizontal: 32, lineHeight: 16,
  },
});
