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
import { Colors } from '@/shared/theme/colors';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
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
      fontWeight: 'bold',
      fontSize: headerSize * 0.9,
    },
    collapsibleContent: {
      backgroundColor: theme?.white,
    },
    marginBottom4: {
      marginBottom: hp(4),
    },
    scrollViewCard: {
      // paddingBottom: heightPercentage(1),
      // backgroundColor:'red'
    },
    flatListstyle: {
      width: widthPercentage(90),
    },
    speakerCard: {
      alignItems: 'center',
      backgroundColor: theme?.white,
      padding: hp(1),
      minHeight: hp(10) + wp(10),
    },
    bottomCardContainer: {
      width: '100%',
      paddingHorizontal: mainpadding,
    },
    mainCardContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: widthPercentage(0.5),
      borderColor: theme.lightTernary,
      marginVertical: outsideMargin * .5,
      width: '95%',
      alignSelf: 'center',
      borderRadius: heightPercentage(0.5) + widthPercentage(1),
      paddingBottom:heightPercentage(1.25),
    },
    topCardContainer: {
      alignItems: 'center',
      height: heightPercentage(4),
      width: '100%',
      justifyContent: 'center',
      borderRadius: heightPercentage(0.5) + widthPercentage(1),
    },

    borderRightWidthStyle: {
      borderRightWidth: wp(0.5),
    },
    clokIconContainer: {paddingHorizontal: insideMargin * 0.5 , alignSelf:'center'},
    textTimeStyle: {color: theme?.white},
    timeContainer: {
      backgroundColor: theme?.primary,
      alignItems: 'center',
      width: '100%',
      height: '100%',
      paddingHorizontal: mainpadding,
      borderTopRightRadius: hp(0.5) + wp(1),
      borderTopLeftRadius: hp(0.5) + wp(1),
    },
    dayDescription: {
      color: theme?.black,
      fontSize: textSize * 0.9,
    },
    dayTitle: {
      color: theme?.secondary,
      fontSize: headerSize * 0.9,
      marginVertical: insideMargin,
      fontWeight: 'bold',
    },

    speakersContainer: {
      justifyContent: 'space-between',
      marginBottom: hp(4),
      flexWrap: 'wrap',
      width: '100%',
    },

    daySpeakerCard: {
      width: '50%',
      alignItems: 'center',
      backgroundColor: theme?.white,
      borderRadius: wp(2),
      padding: hp(2),
      marginVertical: insideMargin,
      // elevation: 3,
      // shadowColor: '#000',
      // shadowOpacity: 0.1,
      // shadowRadius: 5,
    },

    daySpeakerImage: {
      width: wp(7) + hp(7),
      height: wp(7) + hp(7),
      borderRadius: wp(180),
      marginBottom: hp(1),
      shadowColor: 'black',
      shadowOpacity: 0.26,
      shadowOffset: {width: 0, height: hp(2)},
      shadowRadius: hp(1) + wp(1),
      elevation: 5,
      alignSelf: 'center',
    },
    daySpeakerName: {
      fontSize: textSize * 0.9,
      fontWeight: 'bold',
      color: theme?.primary,
    },

    Card: {
      width: wp(90),
      minHeight: hp(50),
      maxHeight: hp(50),
      borderTopEndRadius: 0,
      borderTopStartRadius: 0,
      borderColor: theme?.lightSecondary,
      borderWidth: wp(0.2),
      paddingVertical: mainpadding,
    },

    inactiveTabStyle: {
      height: hp(5),
      borderWidth: 0,
      borderBottomWidth: 0,
      backgroundColor: theme?.secondary,
      borderTopEndRadius: wp(0.5) + hp(0.5),
      borderTopStartRadius: wp(0.5) + hp(0.5),
      width: widthPercentage(22),
    },

    ActiveTabStyle: {
      height: hp(5),
      borderWidth: 0,
      borderBottomWidth: 0,
      backgroundColor: theme?.primary,
      borderTopEndRadius: wp(0.5) + hp(0.5),
      borderTopStartRadius: wp(0.5) + hp(0.5),
      width: widthPercentage(22),
    },
    dateTitle: {
      fontSize: headerSize,
      color: theme.secondary,
      marginHorizontal: insideMargin,
      marginBottom: insideMargin * 0.5,
    },
    minContainer: {
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    noData: {
      fontSize: headerSize,
      color: theme.secondary,
      marginHorizontal: insideMargin,
      marginBottom: insideMargin * 0.5,
      marginVertical: outsideMargin,
    },
    companyImage: {
      width: wp(3) + hp(3),
      height: wp(3) + hp(3),
      position: 'absolute',
      bottom: wp(-1.7) + hp(-1.7),
      alignSelf: 'center',
      backgroundColor: theme?.ternary,
      borderRadius: wp(180), // half of width/height for a perfect circle
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: 'black',
      shadowOpacity: 0.26,
      shadowOffset: {width: 0, height: hp(0.5)},
      shadowRadius: hp(1),
      elevation: 5,
      overflow: 'hidden',
    },
    borderBottomLess: {borderBottomWidth: 0},
    daySpeakerCompanyName: {
      color: theme?.black,
      fontSize: textSize * 0.8,
      marginBottom: hp(0.5),
    },

    leftSection: {width: '60%'},
    rightSection: {
      width: '40%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    imageContainer: {height: wp(7) + hp(7), position: 'relative'},
    textContainer: {top: heightPercentage(2)},

    speakersMainContainer: {
      borderTopWidth: widthPercentage(0.3),
      borderColor: theme.ternary,
    },
    headOfSessionsMainContainer: {},
    actionButtonsContainer: {
      flexDirection: 'row',
      gap: widthPercentage(2),
      marginTop: heightPercentage(1),
      marginLeft: widthPercentage(3),
    },
    
    inlineButtons: {
      flexDirection: 'row',
      gap: widthPercentage(1),
    },
    
    inlineButton: {
      backgroundColor: Colors.secondary,
      paddingVertical: heightPercentage(0.3),
      paddingHorizontal: widthPercentage(3),
      borderRadius: widthPercentage(1.5),
      // marginLeft: widthPercentage(1),
    },
    
    inlineButtonText: {
      color: Colors.white,
      fontWeight: '500',
      fontSize: widthPercentage(3),
    },
    
  });
