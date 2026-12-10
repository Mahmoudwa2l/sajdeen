import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
const LOGO_SIZE = Math.min(width * 0.35, 130);

export const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1A9B8A',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },

  /* ── Background Aura Glow ── */
  auraGlow: {
    position: 'absolute',
    width: LOGO_SIZE * 2.4,
    height: LOGO_SIZE * 2.4,
    borderRadius: LOGO_SIZE * 1.2,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },

  /* ── App Logo Container ── */
  logoWrapper: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: LOGO_SIZE * 0.24,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },

  /* ── Logo Image ── */
  logoImage: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },

  /* ── Tagline ── */
  tagline: {
    marginTop: 36,
    paddingHorizontal: 40,
    fontFamily: 'Cairo_400Regular',
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    includeFontPadding: false,
    letterSpacing: 0.3,
  },
});