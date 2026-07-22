import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1 },

  /* sheet styles */
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  backdropTouch: { flex: 1 },
  sheet: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0, top: 44,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
  },
  dragHandle: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
    width: '100%',
  },
  dragHandleBar: {
    width: 40,
    height: 5,
    borderRadius: 2.5,
  },

  /* header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  rowRTL: { flexDirection: 'row-reverse' },
  headerBtn: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 18, lineHeight: 27, fontWeight: '800' },
  headerSub: { fontSize: 12, lineHeight: 18, fontWeight: '500', marginTop: 2 },
  saveBtn: {
    paddingHorizontal: 18, paddingVertical: 9,
    borderRadius: 25,
  },
  saveBtnText: { color: '#FFF', fontSize: 14, lineHeight: 21, fontWeight: '700' },

  /* global toggle */
  globalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 20,
    gap: 12,
  },
  globalLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  globalLabel: { fontSize: 15, lineHeight: 23, fontWeight: '600' },

  /* list */
  list: { flex: 1, paddingHorizontal: 20 },
  listLabel: {
    fontSize: 12, lineHeight: 18, fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 0.8,
    marginBottom: 14,
  },

  /* info note */
  infoNote: {
    flexDirection: 'row', alignItems: 'flex-start',
    gap: 10, padding: 14, borderRadius: 16, marginTop: 4,
  },
  infoText: { flex: 1, fontSize: 12, lineHeight: 18 },
});

export const cardStyles = StyleSheet.create({
  container: {
    borderRadius: 20,
    marginBottom: 14,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  rowRTL: { flexDirection: 'row-reverse' },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoBlock: { flex: 1 },
  prayerName: { fontSize: 16, lineHeight: 24, fontWeight: '700', marginBottom: 2 },
  prayerTime: { fontSize: 12, lineHeight: 18, fontWeight: '500' },
  expanded: {
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  sectionLabel: {
    fontSize: 11, lineHeight: 17,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginTop: 4,
  },
  soundRow: { marginBottom: 14 },
  soundChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 25,
    borderWidth: 2,
    marginRight: 8,
  },
  soundLabel: { fontSize: 13, lineHeight: 20, fontWeight: '600' },
  offsetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  offsetChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 25,
    borderWidth: 2,
  },
  offsetLabel: { fontSize: 13, lineHeight: 20, fontWeight: '600' },
});
