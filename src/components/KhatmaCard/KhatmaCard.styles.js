import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  /* ── Empty state ── */
  emptyCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    alignItems: 'center',
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 20, lineHeight: 30,
    fontWeight: '800',
    marginTop: 14,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySub: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
    paddingHorizontal: 10,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 25,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontSize: 14, lineHeight: 21,
    fontWeight: '700',
  },

  /* ── Active card ── */
  card: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rowRTL: { flexDirection: 'row-reverse' },
  textRTL: { textAlign: 'right' },
  progressRingRTL: { marginRight: 0, marginLeft: 20 },
  summaryMarginRTL: { marginLeft: 0, marginRight: 14 },
  title: {
    fontSize: 16, lineHeight: 24,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12, lineHeight: 18,
    marginBottom: 16,
    fontWeight: '500',
  },

  /* ── Progress ring + stats ── */
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  progressRing: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 20,
  },
  progressPercent: {
    fontSize: 22, lineHeight: 33,
    fontWeight: '800',
  },
  progressLabel: {
    fontSize: 10, lineHeight: 15,
    fontWeight: '600',
    marginTop: 2,
  },
  statsCol: {
    flex: 1,
    gap: 8,
  },
  statItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18, lineHeight: 27,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 11, lineHeight: 17,
    fontWeight: '500',
  },

  /* ── Progress bar ── */
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },

  /* ── Log button ── */
  logBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 25,
  },
  logBtnText: {
    color: '#FFFFFF',
    fontSize: 14, lineHeight: 21,
    fontWeight: '700',
  },

  /* ── Complete banner ── */
  completeBanner: {
    backgroundColor: 'rgba(80,200,120,0.12)',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  completeBannerText: {
    fontSize: 13, lineHeight: 20,
    fontWeight: '600',
    color: '#2E8B57',
    textAlign: 'center',
  },
});

export const setupStyles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(128,128,128,0.3)',
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22, lineHeight: 33,
    fontWeight: '800',
    marginBottom: 20,
    textAlign: 'center',
  },
  label: {
    fontSize: 13, lineHeight: 20,
    fontWeight: '600',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  optionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 2,
  },
  optionText: {
    fontSize: 15, lineHeight: 23,
    fontWeight: '700',
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 22,
  },
  summaryBig: {
    fontSize: 20, lineHeight: 30,
    fontWeight: '800',
  },
  summarySub: {
    fontSize: 12, lineHeight: 18,
    fontWeight: '500',
    marginTop: 2,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 25,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  cancelText: {
    fontSize: 15, lineHeight: 23,
    fontWeight: '600',
  },
  startBtn: {
    flex: 1.5,
    paddingVertical: 14,
    borderRadius: 25,
    alignItems: 'center',
  },
  startText: {
    color: '#FFF',
    fontSize: 15, lineHeight: 23,
    fontWeight: '700',
  },
});
