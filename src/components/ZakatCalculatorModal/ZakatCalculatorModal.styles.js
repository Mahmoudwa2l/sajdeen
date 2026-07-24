import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.65)',
  },

  sheetContainer: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 20,
  },

  hero: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  dragHandleContainer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  dragHandle: {
    width: 40,
    height: 4.5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  decCircle1: {
    position: 'absolute', width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.08)', top: -40, right: -30,
  },
  decCircle2: {
    position: 'absolute', width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.06)', top: 50, right: 50,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  rowRTL: { flexDirection: 'row-reverse' },
  closeBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.22)',
    alignItems: 'center', justifyContent: 'center',
  },
  resetBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  heroTitle: { color: '#FFF', fontSize: 18, lineHeight: 27, fontWeight: '800' },
  nisabRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
    marginBottom: 12,
  },
  nisabText: { color: 'rgba(255,255,255,0.85)', fontSize: 12, lineHeight: 18, flex: 1 },

  /* Slide Tabs */
  tabs: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#F97316',
    fontWeight: '700',
  },

  content: { padding: 16, gap: 12 },

  card: {
    borderRadius: 20, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
    gap: 8,
  },
  cardLabel: { fontSize: 12, lineHeight: 18, fontWeight: '600' },
  sectionTitle: { fontSize: 15, lineHeight: 23, fontWeight: '700', marginBottom: 4 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 14, lineHeight: 21, fontWeight: '700' },
  infoText: { fontSize: 13, lineHeight: 21 },
  textRTL: { textAlign: 'right' },

  currencyRow: { gap: 8, paddingVertical: 4 },
  currencyPill: {
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1.5,
  },
  currencyText: { fontSize: 13, lineHeight: 20, fontWeight: '700' },

  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth,
  },
  assetIcon: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  assetLabel: { fontSize: 13, lineHeight: 20, fontWeight: '500' },
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 12, borderWidth: 1.5,
    paddingHorizontal: 10, paddingVertical: 6,
    minWidth: 110,
  },
  currencySymbol: { fontSize: 11, lineHeight: 17, fontWeight: '600', marginRight: 4 },
  input: { fontSize: 14, lineHeight: 21, fontWeight: '600', minWidth: 70 },

  resultCard: { borderRadius: 20, padding: 20, gap: 16 },
  resultStatus: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  resultStatusText: { color: '#FFF', fontSize: 14, lineHeight: 21, fontWeight: '700' },
  resultRows: { gap: 8 },
  resultLine: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  resultLineLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 13, lineHeight: 20 },
  resultLineVal: { color: '#FFF', fontSize: 13, lineHeight: 20, fontWeight: '600' },
  resultDivider: { height: 1, marginVertical: 4 },
  zakatBox: {
    borderRadius: 16, padding: 16, alignItems: 'center', gap: 6,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  zakatLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12, lineHeight: 18, fontWeight: '500' },
  zakatAmount: { color: '#FFF', fontSize: 32, lineHeight: 48, fontWeight: '800', letterSpacing: -1 },
  disclaimer: { color: 'rgba(255,255,255,0.55)', fontSize: 11, lineHeight: 17, textAlign: 'center' },
});
