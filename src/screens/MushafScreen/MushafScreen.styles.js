import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  pageWrapper: {
    paddingTop: 10,
    paddingBottom: 140, // plenty of space for mini player and pagination
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  loaderContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  highlightBox: {
    position: 'absolute',
    backgroundColor: 'rgba(52, 211, 153, 0.28)',
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: 'rgba(52, 211, 153, 0.55)',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  errorText: {
    fontSize: 13, lineHeight: 20,
    marginTop: 6,
  },
  paginationBadge: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 24,
    borderWidth: 1.5,
    backgroundColor: '#fff', 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
    gap: 6,
  },
  paginationSurah: {
    fontSize: 13, lineHeight: 20,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  paginationDivider: {
    paddingHorizontal: 2,
  },
  paginationDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  paginationText: {
    fontSize: 14, lineHeight: 21,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // ── Ayah Info Panel ─────────────────────
  infoPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    maxHeight: '60%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 16,
  },
  infoPanelHandle: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 10,
  },
  infoPanelHandleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
  },
  infoPanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 0,
  },
  infoPanelTitle: {
    fontSize: 16, lineHeight: 24,
    fontWeight: '700',
  },
  infoPanelSubtitle: {
    fontSize: 12, lineHeight: 18,
    fontWeight: '600',
    marginTop: 2,
  },
  infoPanelCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoPanelScroll: {
    maxHeight: 320,
  },
  infoPanelArabic: {
    fontFamily: 'Amiri_400Regular',
    fontSize: 22,
    lineHeight: 42,
    textAlign: 'right',
    marginBottom: 10,
  },
  infoPanelTranslit: {
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 20,
    marginBottom: 8,
  },
  infoPanelTranslation: {
    fontSize: 14,
    lineHeight: 22,
    paddingBottom: 8,
  },

  // ── Tafseer ─────────────────────────────
  tafseerSection: {
    borderTopWidth: 1,
    marginTop: 8,
    paddingTop: 12,
  },
  tafseerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  tafseerLabel: {
    fontSize: 13, lineHeight: 20,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  tafseerSource: {
    fontSize: 11, lineHeight: 17,
    fontWeight: '400',
  },
  tafseerText: {
    fontSize: 14,
    lineHeight: 24,
    paddingBottom: 12,
  },
  tafseerEmpty: {
    fontSize: 13, lineHeight: 20,
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 10,
  },
});
