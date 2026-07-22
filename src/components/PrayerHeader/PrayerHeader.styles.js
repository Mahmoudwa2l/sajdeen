import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1A9E8F',
    paddingBottom: 90,
    paddingHorizontal: 22,
    position: 'relative',
    overflow: 'hidden',
  },
  mosqueContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  /* ─ layout ─ */
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    zIndex: 2,
  },
  rowRTL: { flexDirection: 'row-reverse' },
  /* ─ time ─ */
  clockBlock: {
    flex: 1,
    justifyContent: 'center',
  },
  nextPrayerLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
    flexWrap: 'wrap',
    flexShrink: 1,
  },
  nextPrayerLabel: {
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 12,
    lineHeight: 20,
    paddingVertical: 2,
    color: 'rgba(255,255,255,0.75)',
    letterSpacing: 0.3,
  },
  timeText: {
    fontSize: 52,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(0,0,0,0.18)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  periodText: {
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 18,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  /* ─ countdown ─ */
  countdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 2,
  },
  countdownText: {
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 12,
    color: '#FFFFFF',
  },
  /* ─ date / location ─ */
  dateBlock: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    maxWidth: 150,
    paddingLeft: 8,
  },
  dateBlockRTL: {
    alignItems: 'flex-start',
    paddingLeft: 0,
    paddingRight: 8,
  },
  hijriDate: {
    fontFamily: 'Cairo_700Bold',
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 7,
    lineHeight: 22,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  locationText: {
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 11,
    color: '#FFFFFF',
    maxWidth: 110,
  },
});
