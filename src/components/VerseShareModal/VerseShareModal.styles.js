import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#0B0B0F',
  },

  /* top bar */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    color: '#FFFFFF',
    fontFamily: 'Cairo_700Bold',
    fontSize: 17,
    includeFontPadding: false,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1B9E8E',
    borderRadius: 22,
    paddingHorizontal: 16,
    height: 40,
    justifyContent: 'center',
  },
  shareBtnText: {
    color: '#FFFFFF',
    fontFamily: 'Cairo_700Bold',
    fontSize: 14,
    includeFontPadding: false,
  },

  /* preview container */
  previewWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },

  /* hidden hi-res capture target */
  hiddenCapture: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 1080,
    height: 1920,
    zIndex: -999,
    opacity: 0.01,
  },

  /* toolbar container */
  toolbarContainer: {
    backgroundColor: '#16161E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  toolbarHeader: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  toolbarHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  activeToolContainer: {
    height: 60,
    justifyContent: 'center',
  },
  activeToolScroll: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },

  /* background circles */
  bgCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    padding: 2,
  },
  bgCircleActive: {
    borderColor: '#1B9E8E',
  },
  bgCircleInner: {
    flex: 1,
    borderRadius: 18,
  },

  /* chips */
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  chipActive: {
    borderColor: '#1B9E8E',
    backgroundColor: 'rgba(27,158,142,0.18)',
  },
  chipText: {
    color: 'rgba(255,255,255,0.6)',
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 13,
    includeFontPadding: false,
  },
  chipTextActive: {
    color: '#1B9E8E',
  },

  /* toggles */
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  toggleActive: {
    backgroundColor: 'rgba(27,158,142,0.18)',
    borderColor: 'rgba(27,158,142,0.3)',
  },
  toggleText: {
    color: 'rgba(255,255,255,0.5)',
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 13,
    includeFontPadding: false,
  },
  toggleTextActive: {
    color: '#1B9E8E',
  },

  /* bottom tabs */
  bottomTabs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  tabBtn: {
    alignItems: 'center',
    gap: 4,
  },
  tabIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconWrapActive: {
    backgroundColor: '#1B9E8E',
  },
  tabLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 11,
    includeFontPadding: false,
  },
  tabLabelActive: {
    color: '#FFFFFF',
  },

  /* TikTok-style Share Sheet Drawer */
  shareSheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  shareSheetContainer: {
    backgroundColor: '#16161E',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  shareSheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignSelf: 'center',
    marginBottom: 14,
  },
  shareSheetHeader: {
    paddingHorizontal: 20,
    marginBottom: 16,
    flexDirection: 'column',
  },
  shareSheetTitle: {
    color: '#FFFFFF',
    fontFamily: 'Cairo_700Bold',
    fontSize: 16,
    includeFontPadding: false,
  },
  shareSheetSub: {
    color: 'rgba(255,255,255,0.5)',
    fontFamily: 'Cairo_400Regular',
    fontSize: 12,
    marginTop: 2,
    includeFontPadding: false,
  },
  platformScroll: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    gap: 14,
  },
  platformItem: {
    alignItems: 'center',
    width: 72,
  },
  platformBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  platformLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 14,
    includeFontPadding: false,
  },
  actionsDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginVertical: 16,
    marginHorizontal: 20,
  },
  actionsScroll: {
    paddingHorizontal: 16,
    gap: 14,
  },
  actionItem: {
    alignItems: 'center',
    width: 72,
  },
  actionBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  actionLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 11,
    textAlign: 'center',
    includeFontPadding: false,
  },
  cancelBtn: {
    marginTop: 18,
    marginHorizontal: 20,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    color: '#FFFFFF',
    fontFamily: 'Cairo_700Bold',
    fontSize: 14,
    includeFontPadding: false,
  },
});

export const storyStyles = StyleSheet.create({
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  ornament: {
    position: 'absolute',
  },
  content: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  arabic: {
    fontFamily: 'Amiri_700Bold',
    color: '#FFFFFF',
    textAlign: 'center',
    includeFontPadding: false,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  english: {
    fontFamily: 'Cairo_400Regular',
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    fontStyle: 'italic',
    includeFontPadding: false,
  },
  reference: {
    fontFamily: 'Cairo_600SemiBold',
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    includeFontPadding: false,
  },
  watermark: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  watermarkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  watermarkTitle: {
    fontFamily: 'Cairo_700Bold',
    color: '#FFFFFF',
    includeFontPadding: false,
  },
  watermarkSub: {
    fontFamily: 'Cairo_400Regular',
    color: 'rgba(255,255,255,0.7)',
    includeFontPadding: false,
  },
});
