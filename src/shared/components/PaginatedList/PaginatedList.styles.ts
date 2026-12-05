import { StyleSheet } from 'react-native';
import {
  mainpadding,
} from '@/shared/theme/globalStyles';


export const createStyles = (theme?: any) =>
  StyleSheet.create({
  contentContainerStyle: {
    padding: mainpadding,
  },
  emptyContainer:{
    textAlign: "center", marginTop: 30 
  }
});
