import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1 },

  /* ── Header ── */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  headerTitle: {
    fontSize: 20, lineHeight: 30,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  closeBtn: {
    width: 36, height: 36, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  rowRTL: { flexDirection: 'row-reverse' },
  textRTL: { textAlign: 'right' },

  /* ── Search ── */
  searchWrap: {
    marginHorizontal: 20,
    marginBottom: 14,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14, lineHeight: 21,
    fontWeight: '500',
    paddingVertical: 0,
  },

  /* ── Now Playing bar ── */
  nowPlayingBar: {
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  nowPlayingDot: {
    width: 8, height: 8, borderRadius: 4,
  },
  nowPlayingText: {
    flex: 1,
    fontSize: 12, lineHeight: 18,
    fontWeight: '600',
  },
  stopBtn: {
    width: 28, height: 28, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
  },

  /* ── Reciter list ── */
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  reciterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    marginBottom: 8,
    gap: 12,
  },
  reciterAvatar: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  rankNumber: {
    fontSize: 16, lineHeight: 24, fontWeight: '800', letterSpacing: -0.5,
  },
  reciterInfo: {
    flex: 1,
  },
  reciterName: {
    fontSize: 14, lineHeight: 21,
    fontWeight: '700',
    marginBottom: 2,
  },
  reciterStyle: {
    fontSize: 11, lineHeight: 17,
    fontWeight: '500',
  },
  reciterCountry: {
    fontSize: 10, lineHeight: 15,
    fontWeight: '500',
    marginTop: 2,
  },
  selectedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  selectedText: {
    fontSize: 9, lineHeight: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  playBtn: {
    width: 36, height: 36, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  loadingWrap: {
    width: 36, height: 36,
    alignItems: 'center', justifyContent: 'center',
  },

  /* ── Section header ── */
  sectionLabel: {
    fontSize: 11, lineHeight: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginTop: 16,
    paddingHorizontal: 4,
  },

  /* ── Nationality Filter ── */
  filterContainer: {
    height: 44,
    marginBottom: 10,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 44,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
  },
  filterChipText: {
    fontSize: 13, lineHeight: 20,
    fontWeight: '600',
    textAlignVertical: 'center',
  },
});
