import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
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
    maxHeight: '85%',
  },
  handle: {
    width: 40, height: 4, borderRadius: 2,
    alignSelf: 'center', marginBottom: 14,
  },
  sheetTitle: {
    fontSize: 18, lineHeight: 27, fontWeight: '800',
    textAlign: 'center', marginBottom: 4,
  },
  sheetSubtitle: {
    fontSize: 12, lineHeight: 18, fontWeight: '500',
    textAlign: 'center', marginBottom: 18,
  },

  /* ── Section label ── */
  sectionLabel: {
    fontSize: 12, lineHeight: 18, fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 10, marginTop: 6,
    textTransform: 'uppercase',
  },

  /* ── Prayer row ── */
  prayerRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 14,
    borderRadius: 14, marginBottom: 8,
    borderWidth: 1,
  },
  rowRTL: { flexDirection: 'row-reverse' },
  prayerIcon: {
    width: 34, height: 34, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  prayerName: {
    flex: 1, fontSize: 15, lineHeight: 23, fontWeight: '600',
    marginHorizontal: 12,
  },

  /* ── Sound selector ── */
  soundSection: {
    marginTop: 6, marginBottom: 4,
  },
  soundRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, marginBottom: 8,
    flexWrap: 'wrap',
  },
  soundChip: {
    flexDirection: 'row', alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  soundChipLabel: {
    fontSize: 13, lineHeight: 20, fontWeight: '600',
  },

  /* ── Done button ── */
  doneBtn: {
    marginTop: 12,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  doneBtnText: {
    fontSize: 15, lineHeight: 23, fontWeight: '700',
    color: '#FFFFFF',
  },

  /* ── Pill trigger ── */
  pill: {
    flexDirection: 'row', alignItems: 'center',
    gap: 4, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 8,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 13, lineHeight: 20, fontWeight: '700', letterSpacing: 0.3,
  },
});
