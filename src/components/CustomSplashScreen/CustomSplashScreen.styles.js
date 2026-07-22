import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const LOGO_SIZE = Math.min(width * 0.32, 130);

export const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1A9B8A',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },

  glow: {
    position: 'absolute',
    width: LOGO_SIZE * 2.6,
    height: LOGO_SIZE * 2.6,
    borderRadius: LOGO_SIZE * 1.3,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },

  ring: {
    position: 'absolute',
    width: LOGO_SIZE * 1.6,
    height: LOGO_SIZE * 1.6,
    borderRadius: LOGO_SIZE * 0.8,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },

  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoWrapper: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: LOGO_SIZE * 0.28,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },

  logo: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },

  title: {
    marginTop: 28,
    fontFamily: 'Cairo_700Bold',
    fontSize: 24,
    lineHeight: 32,
    color: '#FFFFFF',
    textAlign: 'center',
    includeFontPadding: false,
  },

  tagline: {
    marginTop: 8,
    paddingHorizontal: 40,
    fontFamily: 'Cairo_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255, 255, 255, 0.85)',
    textAlign: 'center',
    includeFontPadding: false,
  },

  dotsRow: {
    position: 'absolute',
    bottom: 60,
    flexDirection: 'row',
    gap: 8,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
});