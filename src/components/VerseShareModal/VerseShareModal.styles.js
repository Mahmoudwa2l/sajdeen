import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  modalContainer: { flex: 1, backgroundColor: '#111117' },

  /* top bar */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  closeBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  topBarTitle: { color: '#FFF', fontSize: 17, lineHeight: 26, fontWeight: '700' },
  shareBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#1B9E8E', borderRadius: 25,
    paddingHorizontal: 20, paddingVertical: 10, minWidth: 90, justifyContent: 'center',
  },
  shareBtnText: { color: '#FFF', fontSize: 14, lineHeight: 21, fontWeight: '700' },

  /* preview */
  previewWrap: { alignItems: 'center', paddingVertical: 10 },

  /* hidden hi-res capture */
  hiddenCapture: {
    position: 'absolute',
    left: -9999,
    top: -9999,
    opacity: 1, // must be 1 for ViewShot to render
  },

  /* toolbar */
  toolbar: {
    flex: 1,
    backgroundColor: '#1A1A22',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: 4,
  },
  toolbarInner: { padding: 20, paddingBottom: 44 },
  sectionLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12, lineHeight: 18, fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 1,
    marginBottom: 12, marginTop: 10,
  },
  row: { marginBottom: 14 },

  /* bg circles */
  bgCircle: {
    width: 44, height: 44, borderRadius: 22,
    marginRight: 12, borderWidth: 2, borderColor: 'transparent', padding: 2,
  },
  bgCircleActive: { borderColor: '#1B9E8E' },
  bgCircleInner: { flex: 1, borderRadius: 20 },

  /* chips */
  chip: {
    paddingHorizontal: 18, paddingVertical: 10,
    borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.08)',
    marginRight: 10, borderWidth: 2, borderColor: 'transparent',
  },
  chipActive: { borderColor: '#1B9E8E', backgroundColor: 'rgba(27,158,142,0.15)' },
  chipText: { color: 'rgba(255,255,255,0.6)', fontSize: 14, lineHeight: 21, fontWeight: '600' },
  chipTextActive: { color: '#1B9E8E' },

  /* toggles */
  toggleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10 },
  toggle: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  toggleActive: { backgroundColor: 'rgba(27,158,142,0.15)', borderColor: 'rgba(27,158,142,0.3)' },
  toggleText: { color: '#777', fontSize: 13, lineHeight: 20, fontWeight: '600' },
  toggleTextActive: { color: '#1B9E8E' },
});

export const storyStyles = StyleSheet.create({
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  ornament: {
    position: 'absolute',
  },
  content: {
    alignItems: 'center',
  },
  arabic: {
    color: '#FFFFFF',
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  english: {
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  reference: {
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '600',
    textAlign: 'center',
  },
  watermark: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  watermarkText: {
    color: 'rgba(255,255,255,0.35)',
    fontWeight: '700',
    letterSpacing: 1,
  },
});
