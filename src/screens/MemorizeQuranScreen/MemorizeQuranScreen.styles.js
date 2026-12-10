import { StyleSheet, Dimensions } from 'react-native';

const { width: SCREEN_W } = Dimensions.get('window');

export const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // ── Header ──
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerRowRTL: {
    flexDirection: 'row-reverse',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '800',
    flex: 1,
    marginHorizontal: 8,
  },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Tab pills ──
  tabPillsWrapper: {
    paddingHorizontal: 20,
    marginBottom: 16,
    flexDirection: 'row',
    gap: 10,
  },
  tabPillsWrapperRTL: {
    flexDirection: 'row-reverse',
  },
  tabPill: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  tabPillText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },

  // ── List ──
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },

  // ── Juz Card ──
  juzCard: {
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
  },
  juzCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 18,
    gap: 12,
  },
  juzCardHeaderRTL: {
    flexDirection: 'row-reverse',
  },
  juzCardTitleArea: {
    flex: 1,
  },
  juzCardTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  juzCardTitleRTL: {
    textAlign: 'right',
    fontFamily: 'Cairo_700Bold',
  },
  juzCardSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
  juzCardSubtitleRTL: {
    textAlign: 'right',
  },
  juzMenuBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Expanded Juz content ──
  juzExpandedContent: {
    paddingHorizontal: 0,
    paddingBottom: 4,
  },

  // ── Surah row inside expanded Juz ──
  surahRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 18,
    gap: 12,
  },
  surahRowRTL: {
    flexDirection: 'row-reverse',
  },
  surahNumberBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  surahNumberText: {
    fontSize: 13,
    fontWeight: '800',
  },
  surahInfo: {
    flex: 1,
  },
  surahInfoRTL: {
    alignItems: 'flex-end',
  },
  surahName: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },
  surahNameRTL: {
    textAlign: 'right',
  },
  surahMeta: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
    marginTop: 2,
  },
  surahMetaRTL: {
    textAlign: 'right',
  },
  surahProgressBar: {
    height: 4,
    borderRadius: 2,
    marginTop: 6,
    overflow: 'hidden',
  },
  surahProgressFill: {
    height: '100%',
    borderRadius: 2,
  },
  surahActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  surahActionsRTL: {
    flexDirection: 'row-reverse',
  },
  surahActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Divider inside expanded Juz ──
  surahDivider: {
    height: 1,
    marginHorizontal: 18,
  },

  // ── Empty state ──
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    fontWeight: '500',
  },

  // ── Surah tab list item ──
  surahListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    gap: 14,
    borderBottomWidth: 1,
  },
  surahListItemRTL: {
    flexDirection: 'row-reverse',
  },
  surahListInfo: {
    flex: 1,
  },
  surahListInfoRTL: {
    alignItems: 'flex-end',
  },
  surahListName: {
    fontSize: 15,
    lineHeight: 21,
    fontWeight: '700',
  },
  surahListNameRTL: {
    textAlign: 'right',
  },
  surahListSubtext: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
    marginTop: 2,
  },
  surahListSubtextRTL: {
    textAlign: 'right',
  },
  surahListProgressBar: {
    height: 4,
    borderRadius: 2,
    marginTop: 6,
    overflow: 'hidden',
  },
  surahListProgressFill: {
    height: '100%',
    borderRadius: 2,
  },

  // ── Memorized check badge ──
  memorizedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
