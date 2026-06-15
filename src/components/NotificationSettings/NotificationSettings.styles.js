import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  loader: { paddingVertical: 20, alignItems: 'center' },

  /* Sub-section label */
  subHeader: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    paddingTop: 18,
    paddingBottom: 4,
    paddingHorizontal: 0,
    opacity: 0.75,
  },

  /* Permission warning */
  permBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 4,
    marginTop: 8,
  },
  permText: { fontSize: 13, fontWeight: '600', flex: 1 },

  /* Mirrors ProfileScreen SettingRow exactly */
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  rowRTL: { flexDirection: 'row-reverse' },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 14,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingTextBlock: { flex: 1 },
  settingTitle:     { fontSize: 15, fontWeight: '600' },
  settingSubtitle:  { fontSize: 11, marginTop: 2, fontWeight: '400' },

  /* Prayer chips */
  chipSection: { paddingVertical: 10 },
  chipHint:    { fontSize: 11, fontWeight: '600', marginBottom: 8, opacity: 0.8 },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  chipText: { fontSize: 12, fontWeight: '700' },

  /* Time picker row */
  timeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingBottom: 14,
  },
  timeLabel: { fontSize: 12, fontWeight: '600' },
  timePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 4,
    paddingVertical: 4,
    gap: 2,
  },
  timeBtn: {
    width: 28, height: 28,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: 8,
  },
  timeDigit: {
    fontSize: 18,
    fontWeight: '700',
    minWidth: 30,
    textAlign: 'center',
  },
  timeSep: {
    fontSize: 18,
    fontWeight: '700',
    paddingHorizontal: 2,
  },

  /* Sound chips */
  soundChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  soundChipText: { fontSize: 11, fontWeight: '700' },

  /* Premium badge & title row */
  premiumTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#D4A017',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  premiumBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});
