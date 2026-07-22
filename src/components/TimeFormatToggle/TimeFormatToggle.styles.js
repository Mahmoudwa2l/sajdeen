import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row', alignItems: 'center',
    gap: 4, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 1,
  },
  pillCode: { fontSize: 13, lineHeight: 20, fontWeight: '700', letterSpacing: 0.3 },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingTop: 12, paddingHorizontal: 20,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12, shadowRadius: 20,
    elevation: 20,
  },
  handle: {
    width: 40, height: 4, borderRadius: 2,
    alignSelf: 'center', marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 17, lineHeight: 26, fontWeight: '800',
    textAlign: 'center', marginBottom: 16,
  },
  optionList: { gap: 10 },
  optRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 14, borderRadius: 16,
    paddingVertical: 14, paddingHorizontal: 16,
    borderWidth: 1,
  },
  rowRTL: { flexDirection: 'row-reverse' },
  optText: { flex: 1 },
  optLabel: { fontSize: 15, lineHeight: 23, fontWeight: '600' },
});
