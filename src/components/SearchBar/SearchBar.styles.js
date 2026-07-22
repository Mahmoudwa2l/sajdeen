import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  inputWrapper: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 40,
  },
  inputWrapperCompact: {
    height: 36,
    borderRadius: 18,
  },
  searchIcon: {
    marginEnd: 6,
  },
  input: {
    flex: 1,
    fontSize: 13, lineHeight: 20,
    fontWeight: '400',
  },
});
