import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  ltrDirection: {
    transform: [{ scaleX: 1 }],
  },
  rtlDirection: {
    transform: [{ scaleX: -1 }],
  },
});
