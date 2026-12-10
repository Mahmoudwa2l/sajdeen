import { StyleSheet } from 'react-native';

export const memStyles = StyleSheet.create({
  textArea: {
    position: 'relative',
    minHeight: 60,
    marginBottom: 16,
  },
  textLayer: {
    // Both layers are positioned absolutely so they overlap
    // and can crossfade between hidden/revealed states
  },
  maskedContainer: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  dotsText: {
    fontSize: 22,
    fontFamily: 'Amiri_400Regular',
    textAlign: 'center',
    lineHeight: 38,
    letterSpacing: 3,
  },
  tapHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  tapHint: {
    fontSize: 12,
    fontWeight: '600',
  },
});
