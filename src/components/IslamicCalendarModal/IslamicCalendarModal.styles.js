import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1 },

  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },

  sheetContainer: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },

  dragHandleContainer: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 6,
    width: '100%',
  },
  dragHandle: {
    width: 42,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },

  hero: {
    paddingHorizontal: 24, paddingBottom: 14, overflow: 'hidden',
  },
  decCircle1: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.07)', top: -60, right: -30,
  },
  decCircle2: {
    position: 'absolute', width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.05)', top: 40, right: 80,
  },

  heroCenter: { alignItems: 'center', paddingBottom: 12 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 6 },
  heroDateBox: { alignItems: 'center', justifyContent: 'center' },
  heroDateInfo: { justifyContent: 'center' },

  hijriDay: { color: '#FFF', fontSize: 60, fontWeight: '800', lineHeight: 68, letterSpacing: -2 },
  hijriMonth: { color: '#FFF', fontSize: 22, lineHeight: 30, fontWeight: '700' },
  hijriYear: { color: 'rgba(255,255,255,0.7)', fontSize: 14, lineHeight: 20, fontWeight: '500', marginTop: 2 },
  gregorianStr: { color: 'rgba(255,255,255,0.8)', fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 2 },

  tabs: {
    flexDirection: 'row', borderRadius: 16, padding: 4, marginTop: 6,
  },
  tab: {
    flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: 12,
  },
  tabActive: { backgroundColor: '#FFF' },
  tabText: { color: 'rgba(255,255,255,0.65)', fontSize: 13, lineHeight: 20, fontWeight: '600' },
  tabTextActive: { color: '#6366F1' },

  content: { padding: 16, gap: 12 },

  card: {
    borderRadius: 20, padding: 18,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07, shadowRadius: 10, elevation: 3, gap: 8,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowRTL: { flexDirection: 'row-reverse' },
  textRTL: { textAlign: 'right' },
  cardTitle: { fontSize: 15, lineHeight: 23, fontWeight: '700' },
  cardMonthName: { fontSize: 17, lineHeight: 26, fontWeight: '700', textAlign: 'center', marginVertical: 4 },
  cardBody: { fontSize: 14, lineHeight: 22 },

  eventRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth,
  },
  eventDay: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  eventDayText: { color: '#FFF', fontSize: 14, lineHeight: 21, fontWeight: '800' },
  eventName: { flex: 1, fontSize: 14, lineHeight: 21, fontWeight: '500' },

  monthsList: { gap: 8 },
  monthRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderRadius: 16, padding: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  monthNum: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  monthNumText: { fontSize: 14, lineHeight: 21, fontWeight: '800' },
  monthInfo: { flex: 1, gap: 2 },
  monthNameEn: { fontSize: 14, lineHeight: 21, fontWeight: '600' },
  monthNameAr: { fontSize: 12, lineHeight: 18 },
  currentBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
  },
  currentBadgeText: { color: '#FFF', fontSize: 10, lineHeight: 15, fontWeight: '800' },
});
