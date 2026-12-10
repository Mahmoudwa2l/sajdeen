import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

export const styles = StyleSheet.create({
  /* ── Sheet / Modal ── */
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  backdropTouch: {
    flex: 1,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 40,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
  },
  dragHandle: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
    width: '100%',
  },
  dragHandleBar: {
    width: 40,
    height: 4.5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },

  /* ── Top Bar ── */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
    paddingVertical: 6,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  resetBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },

  /* ── 3-Tier Dhikr Card ── */
  cardWrapper: {
    width: '100%',
    paddingHorizontal: 16,
    marginTop: 6,
    marginBottom: 4,
  },
  dhikrCard: {
    width: '100%',
    borderRadius: 24,
    borderWidth: 1,
    paddingVertical: 18,
    paddingHorizontal: 20,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
    overflow: 'hidden',
  },
  cornerOrnamentTL: {
    position: 'absolute',
    top: 8,
    left: 8,
  },
  cornerOrnamentTR: {
    position: 'absolute',
    top: 8,
    right: 8,
    transform: [{ scaleX: -1 }],
  },
  cornerOrnamentBL: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    transform: [{ scaleY: -1 }],
  },
  cornerOrnamentBR: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    transform: [{ scale: -1 }],
  },
  cardInner: {
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardNavBtnLeft: {
    position: 'absolute',
    left: 6,
    top: '50%',
    marginTop: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  cardNavBtnRight: {
    position: 'absolute',
    right: 6,
    top: '50%',
    marginTop: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  arabicTextCard: {
    fontFamily: 'Amiri_700Bold',
    fontSize: 23,
    textAlign: 'center',
    lineHeight: 38,
  },
  dashedDivider: {
    width: '80%',
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    marginVertical: 10,
  },
  translationCard: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '400',
  },
  transliterationCard: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    fontWeight: '500',
  },

  /* ── Counter Readout ── */
  counterContainer: {
    width: '100%',
    paddingHorizontal: 28,
    marginTop: 14,
    marginBottom: 4,
    alignItems: 'flex-start',
  },
  counterContainerRTL: {
    alignItems: 'flex-end',
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  mainCountNumber: {
    fontSize: 46,
    lineHeight: 50,
    fontWeight: '900',
    letterSpacing: -1,
  },
  targetCountSlash: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
  },
  roundLabel: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    marginTop: 1,
  },

  /* ── Main Bead Area ── */
  beadArea: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* ── Bottom Floating Action Buttons ── */
  bottomBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  floatingActionBtn: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
});
