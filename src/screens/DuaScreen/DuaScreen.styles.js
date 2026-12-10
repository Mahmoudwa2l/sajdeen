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
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 34, // was missing — clips ascenders/cap-height on bold 26px text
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

  textRTL: { textAlign: 'right' },

  /* ── Content ── */
  content: {
    paddingHorizontal: 16,
    paddingBottom: 100,
    zIndex: 3,
  },

  /* Card list */
  cardsList: { gap: 10 },

  /* Category card – matches LastReadCard / QuickActions */
  card: {
    borderRadius: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 14,
  },
  rowRTL: { flexDirection: 'row-reverse' },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardText: { flex: 1, gap: 2 },
  cardTextRTL: { alignItems: 'flex-end' },
  cardTitle: { fontSize: 15, fontWeight: '600', lineHeight: 20, },
  cardCount: { fontSize: 12, fontWeight: '400', lineHeight: 16, },

  /* Tabs */
  tabsScroll: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  pillTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 8,
    minHeight: 40,
    borderRadius: 24,
    marginRight: 8,
    borderWidth: 1,
    gap: 6,
  },
  pillTabRTL: {
    marginLeft: 8,
    marginRight: 0,
    flexDirection: 'row-reverse',
  },
  pillTabText: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'Cairo_600SemiBold',
    marginTop: 2,
  },

  /* Accordion Component */
  accordionContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  accordionHeaderRTL: {
    flexDirection: 'row-reverse',
  },
  accordionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  accordionHeaderLeftRTL: {
    flexDirection: 'row-reverse',
  },
  accordionIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accordionTitle: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    lineHeight: 20,
  },
  accordionTitleRTL: {
    textAlign: 'right',
  },
  accordionHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  playAllIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  accordionContent: {
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  playAllExpandedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 12,
    gap: 8,
  },
  playAllExpandedText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },

  /* Dua Row Items */
  duaRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: 0.5,
  },
  duaRowItemRTL: {
    flexDirection: 'row-reverse',
  },
  duaRowItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  duaRowItemLeftRTL: {
    flexDirection: 'row-reverse',
  },
  duaRowTitle: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
    lineHeight: 19,
  },
  duaRowTitleRTL: {
    textAlign: 'right',
  },

  /* Feelings Grid */
  feelingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  feelingCard: {
    width: '30%',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    gap: 8,
  },
  feelingEmoji: {
    fontSize: 28,
  },
  feelingText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 16,
  },
});
