import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 0,
    marginTop: 20,
    zIndex: 2,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  prayerItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
  },
  activeItem: {
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  currentItem: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  currentIndicator: {
    position: 'absolute',
    bottom: 6,
    width: 12,
    height: 3,
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  icon: {
    marginBottom: 4,
  },
  name: {
    fontSize: 13, lineHeight: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  time: {
    fontSize: 13, lineHeight: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 2,
  },
  activeText: {
    color: '#FFFFFF',
  },
  nextDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.7)',
    marginTop: 3,
  },
});
