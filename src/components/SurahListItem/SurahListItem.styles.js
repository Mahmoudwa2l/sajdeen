import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  rowRTL: { flexDirection: 'row-reverse' },
  hexContainer: {
    width: 36,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hexNumber: {
    position: 'absolute',
    fontFamily: 'Cairo_700Bold',
    fontSize: 13,
    width: 36,
    textAlign: 'center',
  },
  info: {
    flex: 1,
    marginHorizontal: 16,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
    flexShrink: 1,
  },
  name: {
    fontFamily: 'Cairo_700Bold',
    fontSize: 16,
    flexShrink: 1,
    lineHeight: 24,
  },
  arabicName: {
    fontFamily: 'Amiri_700Bold',
    fontSize: 20,
    flexShrink: 1,
    lineHeight: 34,
  },
  translation: {
    fontFamily: 'Cairo_400Regular',
    fontSize: 13,
    lineHeight: 20,
  },
});
