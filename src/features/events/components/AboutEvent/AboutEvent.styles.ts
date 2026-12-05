import {StyleSheet} from 'react-native';
import {
  heightPercentage,
  heightPercentage as hp,
  widthPercentage,
  widthPercentage as wp,
} from '@/shared/utils/dimensions';
import {
  headerSize,
  insideMargin,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    iconContainer: {
      alignSelf: 'center',
      marginTop: hp(3),
    },
    container: {
      flex: 1,
      padding: mainpadding,
      width: '100%',
    },
    aboutText: {
      fontSize: wp(3.8),
      color: theme?.darkTernary,
      lineHeight: hp(2.5),
      marginBottom: hp(3),
      // textAlign: 'justify',
      flexWrap: 'wrap',
    },
    detailsContainer: {
      marginBottom: hp(3),
      alignItems: 'center',
    },
    detailRow: {
      alignItems: 'center',
      marginBottom: hp(1.5),
    },
    detailText: {
      fontSize: wp(3.5),
      color: theme?.primary,
      marginHorizontal: wp(2),
    },
    btnContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      marginVertical: outsideMargin * 2,
    },
    registerButton: {
      backgroundColor: theme?.secondary,
      borderRadius: wp(15),
      alignItems: 'center',
      width: '65%',
      alignSelf: 'center',
    },
    registerButtonText: {
      color: theme?.white,
      fontSize: wp(4),
      fontWeight: 'bold',
    },

    speakersContainer: {
      justifyContent: 'space-between',
      marginBottom: hp(4),
      flexWrap: 'wrap',
      width: '100%',
    },
    speakerCard: {
      width: '100%',
      alignItems: 'center',
      backgroundColor: theme?.white,
      padding: hp(1.5),
      borderBottomWidth: wp(0.3),
      borderColor: theme.ternary,
      alignSelf: 'center',
      minHeight: hp(13) + wp(13),
    },
    speakerImage: {
      width: wp(8) + hp(8),
      height: wp(8) + hp(8),
      borderRadius: wp(180),
      marginBottom: hp(1),
      shadowColor: 'black',
      shadowOpacity: 0.26,
      shadowOffset: {width: 0, height: hp(2)},
      shadowRadius: hp(1) + wp(1),
      elevation: 5,
      alignSelf: 'center',
    },
    companyImage: {
      width: wp(3.5) + hp(3.5),
      height: wp(3.5) + hp(3.5),
      borderRadius: wp(180),
      marginBottom: hp(1),
      position: 'absolute',
      bottom: wp(-3.3) + hp(-3.3),
      zIndex: 1000,
      shadowColor: 'black',
      shadowOpacity: 0.26,
      shadowOffset: {width: 0, height: hp(2)},
      shadowRadius: hp(1) + wp(1),
      elevation: 5,
      alignSelf: 'center',
      // width: wp(6),
      // height: wp(6),
      // marginBottom: hp(1),
      // backgroundColor: 'red',
      backgroundColor: theme.ternary,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    speakerName: {
      fontSize: headerSize,
      fontWeight: 'bold',
      color: theme?.primary,
      marginBottom: hp(1),
    },
    speakerDescription: {
      fontSize: textSize,
      color: theme?.darkTernary,
    },
    marginBottom4: {
      marginBottom: hp(4),
    },
    locationImage: {
      width: '100%',
      height: hp(22),
      borderRadius: wp(2),
      marginBottom: hp(1.5),
    },
    locationText: {
      fontSize: wp(3.5),
      color: theme?.darkTernary,
      textAlign: 'center',
    },
    devider: {
      borderTopWidth: 0.5,
      borderColor: theme?.primary,
      marginTop: hp(2),
    },

    flatListstyle: {
      width: widthPercentage(90),
    },
    locationDotIcon: {
      alignItems: 'center',
      position: 'absolute',
      top: hp(10),
      left: wp(40),
    },

    borderLeftWidthStyle: {
      borderLeftWidth: wp(0.5),
    },

    mainTimeContainer: {width: '100%'},

    clokIconContainer: {paddingHorizontal: insideMargin * 0.5},

    AdobeIconStyle: {position: 'absolute'},
    downloadText: {
      color: theme?.primary,
      paddingHorizontal: insideMargin,
    },
    downloadTextContainer: {
      width: '70%',
      // marginVertical: insideMargin,
    },
    documentContainer: {width: '50%'},
    fileIconContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      height: '80%',
    },
    CustomFileIcon: {
      shadowColor: 'black',
      shadowOpacity: 0.26,
      shadowOffset: {width: 0, height: hp(2)},
      shadowRadius: hp(1) + wp(1),
      elevation: 5,
    },

    daySpeakerDescription: {
      fontSize: textSize * 0.7,
      color: theme?.darkTernary,
      textAlign: 'center',
    },

    scrollViewCard: {
      flex: 1,
    },

    expandIcon: {
      fontSize: wp(5),
      color: theme?.white,
    },
    collapsibleContent: {
      backgroundColor: theme?.white,
    },
    sectionHeader: {
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: heightPercentage(1.5),
      borderTopWidth: wp(0.5),
      borderColor: theme.lightTernary,
    },
    sectionTitle: {
      fontSize: widthPercentage(4),
      color: theme?.secondary,
      fontWeight: 'bold',
    },
    daySpeakersTitle: {
      color: theme?.primary,
      marginTop: outsideMargin,
    },

    borderBottomLess: {borderBottomWidth: 0},
    leftSection: {width: '66%'},
    rightSection: {
      width: '34%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    imageContainer: {height: wp(7) + hp(7), position: 'relative'},
    separatorText: {
      fontSize: textSize,
      marginHorizontal: 4,
      fontWeight: 'bold',
      color: theme?.black || '#333',
    },
    nameContainerRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'flex-start',
      justifyContent: 'flex-start',
      paddingHorizontal: wp(2),
      width: '100%',
    },
    
  });
