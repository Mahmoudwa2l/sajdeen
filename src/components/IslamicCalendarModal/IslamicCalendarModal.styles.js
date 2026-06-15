import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1 },

  hero: {
    paddingHorizontal: 24, paddingBottom: 0, overflow: 'hidden',
  },
  decCircle1: {
    position: 'absolute', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.07)', top: -60, right: -30,
  },
  decCircle2: {
    position: 'absolute', width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.05)', top: 40, right: 80,
  },
  closeBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.22)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  heroCenter: { alignItems: 'center', paddingBottom: 20 },
  hijriDay: { color: '#FFF', fontSize: 72, fontWeight: '800', lineHeight: 80, letterSpacing: -4 },
  hijriMonth: { color: '#FFF', fontSize: 22, fontWeight: '700', textAlign: 'center' },
  hijriYear: { color: 'rgba(255,255,255,0.65)', fontSize: 15, fontWeight: '500', marginTop: 4 },
  divider: { height: 1, width: 80, marginVertical: 12 },
  gregorianStr: { color: 'rgba(255,255,255,0.7)', fontSize: 13, textAlign: 'center' },

  tabs: {
    flexDirection: 'row', borderRadius: 16, padding: 4, marginBottom: 0,
  },
  tab: {
    flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: 12,
  },
  tabActive: { backgroundColor: '#FFF' },
  tabText: { color: 'rgba(255,255,255,0.65)', fontSize: 13, fontWeight: '600' },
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
  cardTitle: { fontSize: 15, fontWeight: '700' },
  cardMonthName: { fontSize: 17, fontWeight: '700', textAlign: 'center', marginVertical: 4 },
  cardBody: { fontSize: 14, lineHeight: 22 },

  eventRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth,
  },
  eventDay: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  eventDayText: { color: '#FFF', fontSize: 14, fontWeight: '800' },
  eventName: { flex: 1, fontSize: 14, fontWeight: '500' },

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
  monthNumText: { fontSize: 14, fontWeight: '800' },
  monthInfo: { flex: 1, gap: 2 },
  monthNameEn: { fontSize: 14, fontWeight: '600' },
  monthNameAr: { fontSize: 12 },
  currentBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
  },
  currentBadgeText: { color: '#FFF', fontSize: 10, fontWeight: '800' },
});
