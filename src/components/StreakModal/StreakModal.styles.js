import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1 },
  rowRTL: { flexDirection: 'row-reverse' },
  textRTL: { textAlign: 'right' },
  dragHandle: {
    alignItems: 'center',
    paddingVertical: 10,
    width: '100%',
  },
  dragHandleBar: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
  },

  /* header */
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
  },
  closeBtn: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, lineHeight: 27, fontWeight: '800' },

  scroll: { paddingHorizontal: 20, gap: 16 },

  /* hero */
  hero: {
    borderRadius: 24, padding: 28,
    alignItems: 'center', overflow: 'hidden',
    position: 'relative',
  },
  heroBgIcon: {
    position: 'absolute', top: -10, right: -10, opacity: 1,
  },
  heroIcon: { marginBottom: 4 },
  heroNumber: {
    color: '#FFFFFF', fontSize: 72, fontWeight: '900',
    lineHeight: 80, letterSpacing: -2,
  },
  heroLabel: {
    color: 'rgba(255,255,255,0.7)', fontSize: 17, lineHeight: 26,
    fontWeight: '600', marginBottom: 16,
  },
  tierPill: {
    borderRadius: 25, paddingHorizontal: 18, paddingVertical: 8,
    borderWidth: 1, marginBottom: 10,
  },
  tierText: { fontSize: 14, lineHeight: 21, fontWeight: '800' },
  heroMotiv: {
    color: 'rgba(255,255,255,0.5)', fontSize: 12, lineHeight: 18,
    fontWeight: '500', textAlign: 'center', marginTop: 2,
  },

  /* stats */
  statsRow: {
    flexDirection: 'row', borderRadius: 20,
    paddingVertical: 18,
  },
  statCell: { flex: 1, alignItems: 'center', gap: 4 },
  statVal:  { fontSize: 22, lineHeight: 33, fontWeight: '800' },
  statLbl:  { fontSize: 11, lineHeight: 17, fontWeight: '600' },
  statDivider: { width: 1, marginVertical: 4 },

  /* sections */
  section: { borderRadius: 20, padding: 18 },
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center',
    gap: 8, marginBottom: 14,
  },
  sectionTitle: { fontSize: 16, lineHeight: 24, fontWeight: '700' },

  /* milestone road */
  milestoneRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  milestoneItem: {
    flex: 1, alignItems: 'center', position: 'relative',
  },
  milestoneLine: {
    position: 'absolute',
    top: 20, left: '50%', right: '-50%',
    height: 2, zIndex: 0,
  },
  milestoneCircle: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    zIndex: 1,
  },
  milestoneDays: {
    fontSize: 13, lineHeight: 20, fontWeight: '800', marginTop: 6,
  },
  milestoneLabel: {
    fontSize: 10, lineHeight: 15, fontWeight: '600', textAlign: 'center', marginTop: 2,
  },

  /* calendar */
  calendarRow: { flexDirection: 'row', flexWrap: 'nowrap' },
  weekCol: { flexDirection: 'column', alignItems: 'center' },
  monthLabel: { fontSize: 9, lineHeight: 14, fontWeight: '700', height: 16, textAlign: 'center' },

  /* legend */
  legend: {
    flexDirection: 'row', gap: 16,
    marginTop: 12, justifyContent: 'flex-end',
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 10, height: 10, borderRadius: 3 },
  legendTxt: { fontSize: 11, lineHeight: 17, fontWeight: '600' },

  /* rules */
  ruleRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    gap: 12, marginBottom: 12,
  },
  ruleIcon: {
    width: 34, height: 34, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  ruleTxt: { flex: 1, fontSize: 13, lineHeight: 20, paddingTop: 7 },

  /* hadith */
  hadithCard: { borderRadius: 20, padding: 18, borderLeftWidth: 4 },
  hadithText: { fontSize: 14, lineHeight: 22, fontStyle: 'italic', fontWeight: '500' },
});

export const cellStyles = StyleSheet.create({
  cell: { width: 30, height: 30, borderRadius: 7, margin: 2 },
});
