import { StyleSheet, Dimensions } from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.75)', // Deep dark overlay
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 24,
    overflow: 'hidden',
  },
  dragHandle: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 8,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
  },
  dragHandleBar: {
    width: 48,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(150, 150, 150, 0.3)',
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 24, paddingBottom: 16, borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 20, fontWeight: '700', fontFamily: 'Inter_700Bold' },
  closeBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },

  tabRow: { flexDirection: 'row', borderBottomWidth: 1 },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 5, paddingVertical: 12,
  },
  tabLabel: { fontSize: 12, fontWeight: '600' },

  content: { padding: 16, gap: 12, paddingBottom: 60 },
  centered: { paddingTop: 40, alignItems: 'center' },

  settingCard: {
    borderRadius: 16, padding: 16, gap: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  settingLabelRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10 
  },
  settingLabel: { 
    fontSize: 14, 
    fontWeight: '600',
    textAlign: 'left' // default
  },

  segmented: { flexDirection: 'row', gap: 6 },
  segment: {
    width: 40, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(128,128,128,0.12)',
  },
  segmentText: { fontSize: 14, fontWeight: '700' },

  speedRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  speedBtn: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10,
    backgroundColor: 'rgba(128,128,128,0.12)',
  },
  speedText: { fontSize: 13, fontWeight: '600' },

  toggle: {
    width: 46, height: 26, borderRadius: 13, alignSelf: 'flex-end',
    justifyContent: 'center',
  },
  toggleThumb: {
    position: 'absolute', width: 22, height: 22, borderRadius: 11,
    backgroundColor: '#FFF',
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 3, elevation: 2,
  },

  reciterRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderRadius: 14, padding: 12, borderWidth: 1.5,
  },
  reciterIcon: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(128,128,128,0.12)',
    overflow: 'hidden',
  },
  reciterIconSelected: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#10B981', // using primary-like green
    overflow: 'hidden',
  },
  reciterName: { fontSize: 14, fontWeight: '600' },
  reciterStyle: { fontSize: 11, marginTop: 2 },
  rowRTL: { flexDirection: 'row-reverse' },

  searchWrap: {
    marginBottom: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    paddingVertical: 0,
  },

  /* ── Nationality Filter ── */
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
