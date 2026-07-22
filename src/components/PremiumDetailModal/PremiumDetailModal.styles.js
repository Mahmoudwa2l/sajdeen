import { StyleSheet } from 'react-native';

const GOLD       = '#D4A017';
const GOLD_LIGHT = '#F5D76E';
const GOLD_DARK  = '#8B6914';

export const styles = StyleSheet.create({
  /* ── Container ── */
  container: {
    flex: 1,
  },

  /* ── Hero header ── */
  hero: {
    paddingBottom: 30,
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
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBadge: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  heroBadgeText: {
    fontSize: 11, lineHeight: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  crownCircle: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 14,
  },
  heroTitle: {
    fontSize: 24, lineHeight: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 19,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  textRTL: {
    textAlign: 'right',
  },

  /* ── Star ornaments ── */
  starTL: {
    position: 'absolute', top: 20, left: 20, opacity: 0.1,
  },
  starBR: {
    position: 'absolute', bottom: 20, right: 20, opacity: 0.08,
  },

  /* ── Scrollable content ── */
  content: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },

  /* ── Feature cards ── */
  featuresSectionTitle: {
    fontSize: 16, lineHeight: 24,
    fontWeight: '700',
    marginBottom: 14,
    marginTop: 6,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 10,
    gap: 14,
  },
  featureIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTextBlock: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 14, lineHeight: 21,
    fontWeight: '700',
    marginBottom: 3,
  },
  featureDesc: {
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 16,
  },
  featureCheck: {
    width: 24,
    height: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(80,200,120,0.12)',
  },

  /* ── Pricing section ── */
  pricingTitle: {
    fontSize: 16, lineHeight: 24,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 14,
  },
  planRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  planCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    alignItems: 'center',
    position: 'relative',
  },
  planCardSelected: {
    borderWidth: 2,
  },
  bestBadge: {
    position: 'absolute',
    top: -10,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: GOLD,
  },
  bestBadgeText: {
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
    fontSize: 24, lineHeight: 36,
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

  /* ── CTA button ── */
  ctaBtn: {
    borderRadius: 16,
    paddingVertical: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  ctaBtnText: {
    fontSize: 16, lineHeight: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },

  /* ── Restore ── */
  restoreBtn: {
    alignSelf: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginTop: 4,
  },
  restoreText: {
    fontSize: 12, lineHeight: 18,
    fontWeight: '600',
    color: GOLD,
  },

  /* ── Guarantee ── */
  guaranteeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
    marginBottom: 20,
  },
  guaranteeText: {
    fontSize: 11, lineHeight: 17,
    fontWeight: '500',
  },

  /* ── Testimonial ── */
  testimonialCard: {
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
    marginBottom: 10,
  },
  testimonialText: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  testimonialAuthor: {
    fontSize: 11, lineHeight: 17,
    fontWeight: '700',
    marginTop: 8,
  },
});
