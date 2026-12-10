import { StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');
export const RING = Math.min(width * 0.64, height * 0.3, 235);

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
  },

  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  closeBtn: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, lineHeight: 27, fontWeight: '800', textAlign: 'center' },

  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 40, minHeight: 300 },
  loadingText: { fontSize: 15, lineHeight: 23, textAlign: 'center' },

  accBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    alignSelf: 'center', borderRadius: 25,
    paddingHorizontal: 16, paddingVertical: 6, marginBottom: 8,
  },
  accDot:  { width: 8, height: 8, borderRadius: 4 },
  accText: { fontSize: 12, lineHeight: 18, fontWeight: '700' },

  /* Low Accuracy Quick-Action Pill */
  lowAccPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'center',
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginVertical: 6,
  },
  lowAccText: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
  },

  compassWrap: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 14,
    position: 'relative',
  },
  outerGlow: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  outerRing: {
    width: RING,
    height: RING,
    borderRadius: RING / 2,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cardinal: { position: 'absolute' },
  cardinalTxt: { fontSize: 14, lineHeight: 20, fontWeight: '800' },

  /* Top Target Sight (12 o'clock frame) */
  topSightWrap: {
    position: 'absolute',
    top: -24,
    alignItems: 'center',
    zIndex: 10,
  },
  topSightArrow: {
    width: 0, height: 0,
    borderLeftWidth: 10, borderRightWidth: 10, borderTopWidth: 14,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2, shadowRadius: 3,
  },

  innerCircle: {
    width: 84, height: 84, borderRadius: 42,
    borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
    zIndex: 5,
  },

  /* Figure-8 Calibration Overlay */
  calibOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 30,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  calibIconRing: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  calibTitle: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
  },
  calibSub: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 20,
  },
  calibDoneBtn: {
    borderRadius: 22,
    paddingHorizontal: 32,
    paddingVertical: 10,
  },
  calibDoneTxt: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
  },

  /* Degree & Telemetry Display */
  degreeBlock: {
    alignItems: 'center',
    marginVertical: 6,
  },
  degreeValue: {
    fontSize: 44,
    lineHeight: 52,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  degreeLabel: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
    marginTop: 2,
  },

  /* Shared Telemetry Card Style */
  cardsContainer: {
    width: '88%',
    alignSelf: 'center',
    gap: 10,
    marginVertical: 8,
  },
  card: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    gap: 14,
  },
  cardIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '800',
  },
  cardSub: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
    marginTop: 1,
  },

  banner: {
    width: '88%',
    alignSelf: 'center',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 8,
  },
  bannerTxt: { fontSize: 14, lineHeight: 21, fontWeight: '700', textAlign: 'center' },

  /* Map Visual Card (Image 1 Style) */
  mapCard: {
    width: '92%',
    alignSelf: 'center',
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  mapVisualArea: {
    height: 140,
    width: '100%',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapMetricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  mapMetricBlock: {
    flex: 1,
  },
  mapMetricValue: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
  },
  mapMetricSub: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
    marginTop: 2,
  },

  /* Spirit Level Gauge (Image 1 Style) */
  spiritLevel: {
    position: 'absolute',
    right: 18,
    bottom: 24,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  spiritBubble: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },

  /* Lay Phone Flat Prompt (Image 1 Style) */
  layFlatContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 14,
    alignSelf: 'center',
  },
  layFlatText: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
});
