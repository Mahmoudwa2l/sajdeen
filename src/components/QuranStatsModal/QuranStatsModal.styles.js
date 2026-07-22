import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1 },

  /* ── Hero header ── */
  hero: {
    paddingBottom: 24,
    alignItems: 'center',
  },
  heroTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  closeBtn: {
    width: 36, height: 36, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  heroBadge: {
    paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.18)',
  },
  heroBadgeText: {
    fontSize: 11, lineHeight: 17, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.5,
  },
  heroIconCircle: {
    width: 64, height: 64, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center', justifyContent: 'center',
    marginTop: 8, marginBottom: 12,
  },
  heroTitle: {
    fontSize: 22, lineHeight: 33, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.3,
  },
  heroSub: {
    fontSize: 12, lineHeight: 18, fontWeight: '500', color: 'rgba(255,255,255,0.75)',
    marginTop: 4, textAlign: 'center', paddingHorizontal: 40,
  },
  rowRTL: { flexDirection: 'row-reverse' },
  textRTL: { textAlign: 'right' },

  /* ── Content ── */
  content: { paddingHorizontal: 20, paddingBottom: 100 },

  /* ── Summary cards ── */
  summaryRow: {
    flexDirection: 'row', gap: 10, marginTop: 20,
  },
  summaryCard: {
    flex: 1, borderRadius: 16, padding: 14, alignItems: 'center',
  },
  summaryCardHighlight: { borderWidth: 1.5 },
  summaryIcon: {
    width: 32, height: 32, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  summaryValue: { fontSize: 26, lineHeight: 39, fontWeight: '800', letterSpacing: -0.5 },
  summaryUnit: { fontSize: 10, lineHeight: 15, fontWeight: '500', marginTop: 2 },
  summaryLabel: {
    fontSize: 10, lineHeight: 15, fontWeight: '600', marginTop: 4,
    textTransform: 'uppercase', letterSpacing: 0.3,
  },

  /* ── Section headers ── */
  sectionTitle: {
    fontSize: 16, lineHeight: 24, fontWeight: '700', marginTop: 24, marginBottom: 14,
  },

  /* ── Weekly chart ── */
  chartCard: {
    borderRadius: 16, padding: 16, paddingBottom: 12,
  },
  chartSubtitle: {
    fontSize: 11, lineHeight: 17, fontWeight: '500', marginBottom: 14,
  },
  chartBarsRow: {
    flexDirection: 'row', alignItems: 'flex-end',
    justifyContent: 'space-between', height: 100, gap: 6,
  },
  chartBarWrap: {
    flex: 1, alignItems: 'center', gap: 6,
  },
  chartBar: {
    width: '65%', borderRadius: 6, minHeight: 6,
  },
  chartBarValue: {
    fontSize: 8, lineHeight: 12, fontWeight: '700',
  },
  chartDayLabel: {
    fontSize: 10, lineHeight: 15, fontWeight: '600',
  },
  chartTotalRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginTop: 14, paddingTop: 12,
    borderTopWidth: 1,
  },
  chartTotalLabel: { fontSize: 12, lineHeight: 18, fontWeight: '600' },
  chartTotalValue: { fontSize: 14, lineHeight: 21, fontWeight: '800' },

  /* ── Stats grid ── */
  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10,
  },
  statCard: {
    width: '47%', borderRadius: 16, padding: 14,
  },
  statIconRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10,
  },
  statIconCircle: {
    width: 32, height: 32, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  statLabel: {
    fontSize: 10, lineHeight: 15, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.3,
  },
  statValue: { fontSize: 22, lineHeight: 33, fontWeight: '800', letterSpacing: -0.5 },
  statSub: { fontSize: 10, lineHeight: 15, fontWeight: '500', marginTop: 2 },

  /* ── Khatma progress ── */
  khatmaCard: {
    borderRadius: 16, padding: 16,
  },
  khatmaTopRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 12,
  },
  khatmaLabel: { fontSize: 14, lineHeight: 21, fontWeight: '700' },
  khatmaPercent: { fontSize: 20, lineHeight: 30, fontWeight: '800' },
  progressBg: {
    height: 12, borderRadius: 6, overflow: 'hidden',
  },
  progressFill: {
    height: '100%', borderRadius: 6,
  },
  khatmaDetailsRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginTop: 12, paddingTop: 12, borderTopWidth: 1,
  },
  khatmaDetailItem: { alignItems: 'center' },
  khatmaDetailValue: { fontSize: 16, lineHeight: 24, fontWeight: '800' },
  khatmaDetailLabel: { fontSize: 9, lineHeight: 14, fontWeight: '600', marginTop: 2, textTransform: 'uppercase' },

  /* ── Highlight cards (most read, listening) ── */
  highlightRow: {
    flexDirection: 'row', gap: 10, marginTop: 10,
  },
  highlightCard: {
    flex: 1, borderRadius: 16, padding: 14,
  },
  highlightIcon: {
    width: 36, height: 36, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  highlightLabel: {
    fontSize: 10, lineHeight: 15, fontWeight: '600', textTransform: 'uppercase',
    letterSpacing: 0.3, marginBottom: 6,
  },
  highlightValue: { fontSize: 16, lineHeight: 24, fontWeight: '800', marginBottom: 2 },
  highlightSub: { fontSize: 10, lineHeight: 15, fontWeight: '500' },
});
