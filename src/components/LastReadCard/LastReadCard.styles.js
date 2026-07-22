import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  /* ── Last Read Card ── */
  card: {
    borderRadius: 20, padding: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 12,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 3,
  },
  leftContent: { flex: 1 },
  label: { fontFamily: 'Cairo_600SemiBold', fontSize: 11, marginBottom: 4 },
  infoRow: { flexDirection: 'row', alignItems: 'center' },
  rowRTL: { flexDirection: 'row-reverse' },
  bookIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 18 },
  textGroup: { marginStart: 8 },
  textGroupRTL: { marginStart: 0, marginEnd: 8, alignItems: 'flex-end' },
  surahName: { fontFamily: 'Cairo_700Bold', fontSize: 14 },
  juzTag: { fontFamily: 'Cairo_400Regular', fontSize: 11, marginTop: 1 },
  continueBtn: { borderRadius: 25, paddingHorizontal: 22, paddingVertical: 10, minWidth: 90, alignItems: 'center' },
  continueText: { fontFamily: 'Cairo_700Bold', color: '#FFFFFF', fontSize: 13 },

  /* ── Start Reciting Card ── */
  startCard: {
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  startIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  startTextBlock: {
    flex: 1,
  },
  startTitle: {
    fontFamily: 'Cairo_700Bold',
    fontSize: 15,
    lineHeight: 22,
    color: '#FFFFFF',
    marginBottom: 2,
  },
  startSub: {
    fontFamily: 'Cairo_400Regular',
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    lineHeight: 18,
  },
});
