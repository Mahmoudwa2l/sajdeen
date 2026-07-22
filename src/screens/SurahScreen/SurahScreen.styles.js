import { StyleSheet, Dimensions, Platform } from 'react-native';

const { width } = Dimensions.get('window');

export const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 40 },
  loadingText: { fontSize: 14, textAlign: 'center', lineHeight: 22 },

  topBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 8, paddingBottom: 8, borderBottomWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 6, elevation: 3,
  },
  topBarCenterTitle: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  topBarTitle: { fontSize: 16, lineHeight: 24, fontWeight: '700', textAlign: 'center' },
  topBarSubtitleRow: { flexDirection: 'row', alignItems: 'center' },
  topBarSubtitle: { fontSize: 10, lineHeight: 15, fontWeight: '600' },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },

  mushafPageContainer: { alignItems: 'center', marginBottom: 20 },
  mushafPageLabel: { fontSize: 13, lineHeight: 20, fontWeight: '500', marginBottom: 8 },
  mushafImageWrapper: { width: width - 32, aspectRatio: 0.65, backgroundColor: '#FFF', borderRadius: 8, overflow: 'hidden', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  mushafImage: { width: '100%', height: '100%' },

  tabRow: { flexDirection: 'row', borderBottomWidth: 1 },
  tabItem: { flex: 1, paddingVertical: 13, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center' },
  tabActive: { flex: 1.3, paddingVertical: 13, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2.5 },
  tabText: { fontSize: 12, lineHeight: 18, fontWeight: '500' },
  tabTextActive: { fontSize: 13, lineHeight: 20, fontWeight: '700' },

  metaRow: {
    flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap',
    paddingHorizontal: 18, paddingVertical: 10, gap: 8, borderBottomWidth: 1,
  },
  juzPill: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  juzText: { fontSize: 11, lineHeight: 17, fontWeight: '800', letterSpacing: 0.3 },
  dot: { fontSize: 14, lineHeight: 21, fontWeight: '700' },
  metaInfo: { fontSize: 12, lineHeight: 18, fontWeight: '500', flexShrink: 1 },

  bismillahBox: { paddingVertical: 22, paddingHorizontal: 24, alignItems: 'center' },
  bismillah: { fontFamily: 'Amiri_700Bold', fontSize: 30, textAlign: 'center', lineHeight: 56 },

  ayahCard: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20, borderBottomWidth: 1 },
  ayahTopRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, justifyContent: 'space-between' },
  badge: { width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  badgeNum: { fontSize: 12, lineHeight: 18, fontWeight: '700' },
  ayahActions: { flexDirection: 'row', gap: 4 },
  ayahActionBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  arabic: { fontFamily: 'Amiri_400Regular', textAlign: 'right', marginBottom: 16 },
  translit: { fontSize: 13, fontStyle: 'italic', lineHeight: 21, marginBottom: 8 },
  translation: { fontSize: 14, lineHeight: 22 },
  rtl: { textAlign: 'right' },

  footer: { padding: 30, alignItems: 'center', gap: 14 },
  footerLine: { width: 50, height: 2, borderRadius: 1, marginBottom: 2 },
  footerLabel: { fontSize: 13, lineHeight: 20, fontStyle: 'italic', fontWeight: '500' },
  nextBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 25, paddingHorizontal: 26, paddingVertical: 13, marginTop: 4 },
  nextBtnText: { color: '#FFF', fontSize: 14, lineHeight: 21, fontWeight: '700' },

  miniPlayer: {
    position: 'absolute', 
    bottom: Platform.OS === 'ios' ? 24 : 0, 
    left: Platform.OS === 'ios' ? 20 : 0, 
    right: Platform.OS === 'ios' ? 20 : 0,
    paddingHorizontal: 16, 
    borderTopWidth: Platform.OS === 'ios' ? 0 : 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: Platform.OS === 'ios' ? 10 : -4 },
    shadowOpacity: Platform.OS === 'ios' ? 0.15 : 0.08, 
    shadowRadius: Platform.OS === 'ios' ? 20 : 10, elevation: 12,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    borderBottomLeftRadius: Platform.OS === 'ios' ? 24 : 0,
    borderBottomRightRadius: Platform.OS === 'ios' ? 24 : 0,
    overflow: 'hidden',
  },
  miniContentRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 14 },
  miniLabelContainer: { flex: 1, paddingRight: 8 },
  miniLabel: { fontSize: 13, lineHeight: 20, fontWeight: '700' },
  miniReciterLabel: { fontSize: 11, lineHeight: 17, marginTop: 4, fontWeight: '600' },
  miniPageLabel: { fontSize: 10, lineHeight: 15, marginTop: 2, fontWeight: '500', letterSpacing: 0.3 },
  
  miniMainControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 2 },
  miniMainControlsRTL: { flexDirection: 'row-reverse' },
  miniBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 18 },
  miniPlayBtn: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 5 },
});
