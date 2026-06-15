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
  cardTitle: { fontSize: 15, fontWeight: '600' },
  cardCount: { fontSize: 12, fontWeight: '400' },
});
