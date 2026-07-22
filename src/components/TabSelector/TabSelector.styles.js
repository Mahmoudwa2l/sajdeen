import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  container: {
    flexDirection: 'row',
    height: 48,
    borderRadius: 24,
    padding: 4,
  },
  containerRTL: {
    flexDirection: 'row-reverse',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  tabText: {
    fontSize: 14, lineHeight: 21,
    fontWeight: '600',
  },
});
