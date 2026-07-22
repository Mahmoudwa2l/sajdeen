import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1 },

  // ── Header ──
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  headerRowRTL: {
    flexDirection: 'row-reverse',
  },
  title: {
    fontSize: 26, lineHeight: 39,
    fontWeight: '800',
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 12,
  },
  headerIconsRTL: {
    flexDirection: 'row-reverse',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  
  searchContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },

  // ── Last Read card ──
  lastReadWrapper: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 16,
  },
  slimLastReadCard: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  slimLastReadIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  slimLastReadContent: {
    flex: 1,
    gap: 8,
  },
  slimLastReadTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  slimLastReadLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13, lineHeight: 20,
    fontWeight: '500',
  },
  slimLastReadSurah: {
    color: '#FFFFFF',
    fontSize: 15, lineHeight: 23,
    fontWeight: '700',
  },
  slimLastReadAyah: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13, lineHeight: 20,
    fontWeight: '500',
  },
  
  // Progress bar
  slimProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  slimProgressBarBg: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  slimProgressBarFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  slimProgressText: {
    color: '#FFFFFF',
    fontSize: 11, lineHeight: 17,
    fontWeight: '700',
  },

  slimLastReadArrowBox: {
    width: 24,
    alignItems: 'center',
  },

  // ── Lists ──
  listContent: { paddingBottom: 40 },
  center: { alignItems: 'center', justifyContent: 'center', gap: 12, padding: 40, marginTop: 40 },
  emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 22 },

  // ── Juz section header ──
  juzHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  juzBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  juzBadgeText: {
    color: '#FFFFFF',
    fontSize: 13, lineHeight: 20,
    fontWeight: '800',
  },
  juzTitle: {
    fontSize: 15, lineHeight: 23,
    fontWeight: '700',
    flex: 1,
  },
  juzTitleRTL: {
    textAlign: 'right',
  },

  // ── Bookmark rows ──
  bookmarkRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14, paddingHorizontal: 20, borderBottomWidth: 1,
  },
  bookmarkIcon: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  bookmarkSurah: { fontSize: 13, lineHeight: 20, fontWeight: '600', marginBottom: 3 },
  bookmarkArabic: { fontSize: 13, textAlign: 'right', lineHeight: 20 },
});
