import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  /* pill button */
  pill: {
    flexDirection: 'row', alignItems: 'center',
    gap: 4, borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 6,
    borderWidth: 1,
  },
  flag: { fontSize: 15, lineHeight: 23 },
  pillCode: { fontSize: 12, lineHeight: 18, fontWeight: '800', letterSpacing: 0.5 },

  /* backdrop */
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },

  /* bottom sheet */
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

  /* language rows */
  langList: { gap: 10 },
  langRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 14, borderRadius: 16,
    paddingVertical: 13, paddingHorizontal: 14,
    borderWidth: 1,
  },
  langFlag: { fontSize: 26, lineHeight: 39 },
  langText: { flex: 1 },
  langNative: { fontSize: 16, lineHeight: 24, fontWeight: '700' },
  langLabel:  { fontSize: 12, lineHeight: 18, marginTop: 1 },
});
