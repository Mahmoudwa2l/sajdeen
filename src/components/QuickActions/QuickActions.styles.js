import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  card: {
    flex: 1,
    borderRadius: 20,
    padding: 14,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textBlock: {
    flex: 1,
    marginRight: 8,
  },
  textBlockRTL: {
    alignItems: 'flex-end',
    marginRight: 0,
    marginLeft: 8,
  },
  actionLabel: {
    fontFamily: 'Cairo_400Regular',
    fontSize: 11,
    lineHeight: 16,
    flexWrap: 'wrap',
  },
  actionTitle: {
    fontFamily: 'Cairo_700Bold',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 2,
    flexWrap: 'wrap',
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  // --- Map app picker modal ---
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D1D6',
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontFamily: 'Cairo_700Bold',
    fontSize: 18,
    marginBottom: 4,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontFamily: 'Cairo_400Regular',
    fontSize: 13,
    marginBottom: 16,
    textAlign: 'center',
  },
  mapOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginBottom: 8,
    gap: 12,
  },
  mapOptionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapOptionText: {
    flex: 1,
    fontFamily: 'Cairo_700Bold',
    fontSize: 15,
  },
  modalCancel: {
    marginTop: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalCancelText: {
    fontFamily: 'Cairo_700Bold',
    fontSize: 16,
  },
});
