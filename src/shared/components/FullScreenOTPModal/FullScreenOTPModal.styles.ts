import { StyleSheet } from 'react-native';

import { headerSize, mainpadding, textSize } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex:1
    },
    modalBox: {
      width: '85%',
      padding: 20,
      borderRadius: 12,
      backgroundColor: '#fff',
    },
    fullScreen: {
      flex: 1,
      backgroundColor: '#fff', // or whatever full screen bg you want
      justifyContent: 'center',
      alignItems: 'center',
      marginTop:"20%"
    },

    iconContainer: {
      paddingInline: mainpadding * 0.8,
      paddingVertical: mainpadding * 0.8,
      borderRadius: widthPercentage(10),
      borderWidth: widthPercentage(0.6),
      borderColor: 'transparent',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#F0F9FB',
    },
    centerWrap: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: widthPercentage(4),
      paddingVertical: heightPercentage(2),
    },
    card: {
      width: '100%',
      backgroundColor: Colors.white,
      borderRadius: 16,
      paddingTop: heightPercentage(2),
      paddingHorizontal: widthPercentage(4),
    },

    otpTextContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: heightPercentage(1),
    },
    title: {
      fontSize: headerSize * 1.4,
      fontWeight: '700',
      color: Colors.black,
      // marginBottom: heightPercentage(1.5),
    },

    sendText: {
      color: '#536174',
      fontSize: textSize,
    },

    methodValue: {
      color: Colors.primary,
      fontSize: textSize * 1.2,
    },
    enterVerification: {
      marginTop: mainpadding * 1.3,
      fontSize: textSize * 1.2,
    },
    body: {
      // adaptive height so the modal never overflows on small screens
      minHeight: heightPercentage(40),
      maxHeight: heightPercentage(50),
      justifyContent: 'center',
    },
  });
