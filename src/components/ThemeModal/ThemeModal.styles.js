import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1 },

  /* ── Header ── */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 20, lineHeight: 30, fontWeight: '800', letterSpacing: -0.3,
  },
  closeBtn: {
    width: 36, height: 36, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  rowRTL: { flexDirection: 'row-reverse' },
  textRTL: { textAlign: 'right' },

  /* ── Current Theme Card ── */
  currentCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 18,
    marginBottom: 20,
    overflow: 'hidden',
  },
  currentLabel: {
    fontSize: 10, lineHeight: 15, fontWeight: '700', letterSpacing: 0.5,
    textTransform: 'uppercase', marginBottom: 6,
  },
  currentName: {
    fontSize: 18, lineHeight: 27, fontWeight: '800', color: '#FFFFFF',
  },
  currentSub: {
    fontSize: 11, lineHeight: 17, fontWeight: '500', color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  previewRow: {
    flexDirection: 'row', gap: 6, marginTop: 14,
  },
  previewDot: {
    width: 24, height: 24, borderRadius: 8,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)',
  },

  /* ── Section label ── */
  sectionLabel: {
    fontSize: 11, lineHeight: 17, fontWeight: '700', letterSpacing: 0.5,
    textTransform: 'uppercase', marginBottom: 12,
    paddingHorizontal: 24,
  },

  /* ── Theme grid ── */
  grid: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  themeCard: {
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  themePreview: {
    width: 50, height: 50, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  themeColorRow: {
    flexDirection: 'row', gap: 3,
    position: 'absolute', bottom: 4,
  },
  themeColorDot: {
    width: 8, height: 8, borderRadius: 4,
  },
  themeInfo: {
    flex: 1,
  },
  themeName: {
    fontSize: 14, lineHeight: 21, fontWeight: '700', marginBottom: 2,
  },
  themeSub: {
    fontSize: 11, lineHeight: 17, fontWeight: '500',
  },
  selectedBadge: {
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 8,
  },
  selectedText: {
    fontSize: 9, lineHeight: 14, fontWeight: '700', color: '#FFFFFF',
    letterSpacing: 0.4, textTransform: 'uppercase',
  },
  lockIcon: {
    width: 32, height: 32, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
});
