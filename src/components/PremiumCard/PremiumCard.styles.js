import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  /* ── Outer wrapper ── */
  wrapper: {
    marginHorizontal: 20,
    borderRadius: 20,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },

  /* ── Premium gradient banner ── */
  banner: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 18,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bannerIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  bannerTextBlock: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 17, lineHeight: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  bannerSub: {
    fontSize: 12, lineHeight: 18,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  textRTL: {
    textAlign: 'right',
  },

  /* ── Star ornaments ── */
  starTop: {
    position: 'absolute',
    top: 10,
    right: 14,
    opacity: 0.12,
  },
  starBottom: {
    position: 'absolute',
    bottom: 8,
    left: 14,
    opacity: 0.08,
  },

  /* ── Plans section ── */
  plansContainer: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  planRow: {
    flexDirection: 'row',
    gap: 10,
  },
  planCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    alignItems: 'center',
    position: 'relative',
  },
  planCardSelected: {
    borderWidth: 2,
  },
  bestValueBadge: {
    position: 'absolute',
    top: -10,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  bestValueText: {
    fontSize: 9, lineHeight: 14,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  planDuration: {
    fontSize: 12, lineHeight: 18,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 4,
  },
  planPrice: {
    fontSize: 22, lineHeight: 33,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  planPeriod: {
    fontSize: 11, lineHeight: 17,
    fontWeight: '500',
    marginTop: 2,
  },
  planSavings: {
    fontSize: 10, lineHeight: 15,
    fontWeight: '700',
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },

  /* ── Upgrade button ── */
  upgradeBtn: {
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 8,
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  upgradeBtnText: {
    fontSize: 15, lineHeight: 23,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },

  /* ── Restore button ── */
  restoreBtn: {
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 6,
  },
  restoreText: {
    fontSize: 12, lineHeight: 18,
    fontWeight: '600',
  },

  /* ── Active subscription state ── */
  activeCard: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#50C878',
  },
  activeLabel: {
    fontSize: 14, lineHeight: 21,
    fontWeight: '700',
  },
  activeStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(80, 200, 120, 0.15)',
  },
  activeStatusText: {
    fontSize: 11, lineHeight: 17,
    fontWeight: '700',
    color: '#50C878',
  },
  renewalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  renewalText: {
    fontSize: 12, lineHeight: 18,
    fontWeight: '500',
  },

  /* ── Features list ── */
  featuresWrap: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 5,
  },
  featureText: {
    fontSize: 12, lineHeight: 18,
    fontWeight: '500',
  },

  /* ── Cancel subscription ── */
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  cancelText: {
    fontSize: 12, lineHeight: 18,
    fontWeight: '600',
    color: '#FF4444',
  },
});
