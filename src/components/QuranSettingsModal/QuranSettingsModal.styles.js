import { StyleSheet, Dimensions, Platform } from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Softer dark overlay
  },
  backdropTouch: {
    flex: 1,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: SCREEN_HEIGHT * 0.85,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    borderCurve: 'continuous',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.15,
    shadowRadius: 30,
    elevation: 24,
    overflow: 'hidden',
  },
  dragHandle: {
    alignItems: 'center',
    paddingTop: 14,
    paddingBottom: 8,
  },
  dragHandleBar: {
    width: 44,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(150, 150, 150, 0.3)',
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 24, paddingBottom: 12, paddingTop: 4,
  },
  headerTitle: { fontSize: 22, lineHeight: 33, fontWeight: '800', fontFamily: 'Inter_700Bold', letterSpacing: -0.5 },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },

  tabRow: { 
    flexDirection: 'row', 
    marginHorizontal: 20, 
    marginVertical: 12,
    borderRadius: 14, 
    padding: 4,
    borderCurve: 'continuous'
  },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10, borderRadius: 10, borderCurve: 'continuous'
  },
  tabLabel: { fontSize: 13, lineHeight: 20 },

  content: { padding: 20, gap: 14, paddingBottom: 60 },
  centered: { paddingTop: 40, alignItems: 'center' },

  settingCard: {
    borderRadius: 20, padding: 16, gap: 12,
    borderCurve: 'continuous',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04, shadowRadius: 8, elevation: 1,
  },
  settingLabelRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10 
  },
  settingLabel: { 
    fontSize: 15, lineHeight: 23, 
    fontWeight: '600',
  },

  segmented: { flexDirection: 'row', gap: 8 },
  segment: {
    width: 44, height: 40, borderRadius: 12, borderCurve: 'continuous',
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(128,128,128,0.1)',
  },
  segmentText: { fontSize: 15, lineHeight: 23, fontWeight: '700' },

  toggle: {
    width: 48, height: 28, borderRadius: 14, alignSelf: 'flex-end',
    justifyContent: 'center',
  },
  toggleThumb: {
    position: 'absolute', width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#FFF',
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 3, elevation: 2,
  },

  reciterRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    borderRadius: 18, padding: 12, borderWidth: 1.5,
    borderCurve: 'continuous',
  },
  reciterIcon: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(128,128,128,0.1)',
    overflow: 'hidden',
    borderCurve: 'continuous',
  },
  reciterIconSelected: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#10B981', 
    overflow: 'hidden',
    borderCurve: 'continuous',
  },
  reciterName: { fontSize: 15, lineHeight: 23, fontWeight: '600', letterSpacing: -0.3 },
  reciterStyle: { fontSize: 12, lineHeight: 18, marginTop: 3 },
  rowRTL: { flexDirection: 'row-reverse' },

  searchWrap: {
    marginBottom: 16,
    borderRadius: 16,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15, lineHeight: 23,
    fontWeight: '500',
    paddingVertical: 0,
  },

  /* ── Nationality Filter ── */
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderCurve: 'continuous',
  },
  filterChipText: {
    fontSize: 13, lineHeight: 20,
    fontWeight: '600',
  },
});
