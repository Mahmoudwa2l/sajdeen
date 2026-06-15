import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  /* ── Wrapper ── */
  wrapper: {
    marginHorizontal: 20,
    borderRadius: 20,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    paddingBottom: 16,
  },

  /* ── Header ── */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 14,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  headerPeriod: {
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  textRTL: {
    textAlign: 'right',
  },

  /* ── Time cards row ── */
  timeRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    gap: 8,
    marginBottom: 14,
  },
  timeCard: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  timeLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  timeValue: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  timeUnit: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: 2,
  },
  timeHighlight: {
    borderWidth: 1.5,
  },

  /* ── Stats strip ── */
  statsStrip: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    gap: 6,
    marginBottom: 14,
  },
  statChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  statChipValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  statChipLabel: {
    fontSize: 9,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.2,
  },
  statChipIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* ── Khatma progress ── */
  khatmaSection: {
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  khatmaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  khatmaLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  khatmaPercent: {
    fontSize: 13,
    fontWeight: '800',
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },

  /* ── Bottom info row ── */
  infoRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    gap: 8,
  },
  infoCard: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  infoSub: {
    fontSize: 10,
    fontWeight: '500',
  },

  /* ── Weekly mini chart ── */
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 40,
    paddingHorizontal: 18,
    marginBottom: 14,
    gap: 4,
  },
  chartBarWrap: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  chartBar: {
    width: '70%',
    borderRadius: 4,
    minHeight: 4,
  },
  chartDayLabel: {
    fontSize: 8,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
});
