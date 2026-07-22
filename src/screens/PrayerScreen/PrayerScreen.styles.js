import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1 },

  /* ── Header – exact same pattern as DuaScreen ── */
  header: {
    paddingHorizontal: 24,
    paddingBottom: 38,
    gap: 8,
    overflow: 'hidden',
  },
  decCircle1: {
    position: 'absolute', width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.07)', top: -50, right: -30,
  },
  decCircle2: {
    position: 'absolute', width: 110, height: 110, borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.05)', top: 60, right: 80,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  clockText: {
    color: '#FFFFFF',
    fontSize: 52,
    fontWeight: '700',
    letterSpacing: -2,
  },
  periodText: {
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 18,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 10,
  },
  dateText: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    fontWeight: '500',
    marginTop: -4,
  },
  nextPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignSelf: 'flex-start',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  nextPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  locationText: {
    color: 'rgba(255,255,255,0.68)',
    fontSize: 11,
    fontWeight: '500',
  },
  textRTL: { textAlign: 'right' },
  rowRTL: { flexDirection: 'row-reverse' },

  /* ── Content – same as HomeScreen/DuaScreen ── */
  content: {
    paddingHorizontal: 16,
    paddingBottom: 100,
    paddingTop: 16,
    zIndex: 3,
  },

  /* ── Prayer times card ── */
  card: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  cardSub: {
    fontSize: 11,
    fontWeight: '400',
  },

  /* Prayer row */
  prayerList: { gap: 12 },
  prayerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    backgroundColor: '#FFFFFF',
  },
  prayerIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  prayerMid: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  prayerName: {
    fontSize: 15,
    fontWeight: '600',
  },
  badge: {
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 0.4,
  },
  prayerTime: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  nextGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nextDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  /* Section label — same as DuaScreen */
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    paddingHorizontal: 4,
    paddingBottom: 12,
    marginTop: 24,
    letterSpacing: 0.3,
  },

  /* Tools list */
  toolsList: { gap: 10 },
  toolCard: {
    borderRadius: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  toolCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 14,
  },
  toolIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  toolText: {
    flex: 1,
    gap: 2,
  },
  toolLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  toolSub: {
    fontSize: 12,
    fontWeight: '400',
  },

  /* Prayer row active states */
  prayerRowActive: { borderColor: 'rgba(26, 158, 143, 0.5)', borderWidth: 1, backgroundColor: 'rgba(26, 158, 143, 0.1)' },
  prayerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  prayerIconCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(26, 158, 143, 0.1)' },
  prayerNameActive: { fontFamily: 'Cairo_700Bold', color: '#1A9E8F' },
  prayerSubtitle: { fontFamily: 'Cairo_400Regular', fontSize: 12, color: '#888' },
  prayerRight: { alignItems: 'flex-end' },
  prayerTimeActive: { fontFamily: 'Cairo_700Bold', color: '#1A9E8F' },
});