import { headerSize, outsideMargin, textSize } from '@/shared/theme/globalStyles';
import {
  heightPercentage as hp,
  widthPercentage as wp,
} from '@/shared/utils/dimensions';
import { StyleSheet } from 'react-native';
import { Colors } from '@/shared/theme/colors';

export const createStyles = (theme?: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      width: '100%',
      paddingHorizontal: wp(5),
      paddingVertical: hp(2),
      marginBottom: hp(5),
    },
    rowContainer: {
      alignItems: 'center',
      justifyContent: 'space-between',
      borderColor: theme.ternary,
    },
    attendeeImage: {
      width: wp(8), // smaller
      height: wp(8),
      borderRadius: wp(4),
      borderWidth: 0.5, // optional subtle border
      borderColor: '#ccc',
    },

    chatButton: {
      // minimal styling for the button container
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: wp(2),
      paddingVertical: hp(0.5),
    },

    chatButtonContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },

    chatText: {
      fontSize: wp(3.5),
      fontWeight: '400',
      color: theme?.primary || '#007AFF',
      marginRight: wp(1), // small space between text and icon
      alignSelf: 'center',
    },

    avatarContainer: {
      // Only needed if you separate avatar logic
      marginRight: wp(2),
    },
    avatar: {
      width: wp(5) + hp(5),
      height: wp(5) + hp(5),
      borderRadius: wp(150),
      borderColor: Colors.lightTernary,
      borderWidth: 1,
    },
    avatarPlaceholder: {
      width: wp(5) + hp(5),
      height: wp(5) + hp(5),
      borderRadius: wp(160),
      backgroundColor: theme.lightTernary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    initials: {
      fontSize: textSize * 1.3,
      fontWeight: '600',
      color: Colors.secondary,
    },

    infoButton: {
      // minimal styling for the button container
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: hp(0.5),
    },

    openInfoContainer: {
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: hp(1),
      borderBottomWidth: wp(0.3),
      borderColor: theme.ternary,
      minHeight: hp(15),
    },
    infoContainer: {
      borderBottomWidth: wp(0.3),
      borderColor: theme.ternary,
      paddingVertical: hp(1),
    },

    companyText: {
      fontSize: headerSize,
      color: theme?.primary || '#007AFF',
    },
    // descriptionText: {
    //   fontSize: textSize,
    //   color: theme?.black || '#333',
    //   flexShrink: 1,
    //   flexWrap: 'wrap',
    //   lineHeight: hp(2.4),
    // },
    // secondLineRow: {
    //   width: '60%', // same as name container width
    //   alignSelf: 'flex-start',
    //   paddingTop: 2,
    // },
    // separatorText: {
    //   fontSize: textSize,
    //   marginHorizontal: 4,
    //   // color: Colors.primary,
    //   fontWeight: '900',
    // },
    // attendeeName: {
    //   fontSize: textSize,
    //   fontWeight: 'bold',
    //   color: Colors.primary,
    // },
    fullLineText: {
      // flex: 1,
      flexWrap: 'wrap',
      width: '70%',
      // lineHeight: hp(2.5),
    },
    nameRow: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-start',
      flexWrap: 'wrap',
      paddingRight: wp(2),
      paddingLeft: wp(2),
    },

    // nameText: {
    //   fontSize: textSize,
    //   fontWeight: 'bold',
    //   color: Colors.primary,
    //   flexWrap: 'wrap',
    //   flexShrink: 1,
    //   width: '100%',
    //   lineHeight: hp(2.8),
    // },

    nameContainerRow: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-start',
      flexWrap: 'wrap',
      paddingHorizontal: wp(2),
    },

    nameText: {
      fontSize: textSize,
      fontWeight: 'bold',
      color: Colors.primary,
      flexShrink: 1,
      flexWrap: 'wrap',
      lineHeight: hp(2.5),
    },

    // attendeeName: {
    //   fontSize: textSize,
    //   fontWeight: 'bold',
    //   color: Colors.primary,
    // },

    // companyNameText: {
    //   fontSize: textSize,
    //   color: Colors.black, // or use a lighter gray like '#555' or theme.secondary
    // },

    // separatorText: {
    //   fontSize: textSize,
    //   marginHorizontal: 4,
    //   color: Colors.black,
    //   fontWeight: 'bold',
    // },

    chatButtonContainer: { width: '10%' },
    // infoButtonContainer: {width: '20%'},
    nameContainer: { width: '58%' },

    userInfoContainer: {
      width: '78%',
      borderTopWidth: wp(0.3),
      borderColor: theme.lightTernary,
      paddingVertical: '2%',
    },

    imageContainer: { width: '22%' },

    topNameContainer: {
      // marginHorizontal: insideMargin,
      justifyContent: 'center',
    },
    downNameContainer: { width: '100%' },

    cardViwe: {
      marginVertical: outsideMargin,
    },
    searchSectionStyle: {
      borderColor: theme.lightTernary, // Light blue border
      backgroundColor: theme.white, // White background
      height: hp(5), // Adjust height to fit design
      borderRadius: 10, // Rounded corners
      width: '100%',
    },
    SearchInputStyle: { width: '90%' },

    iconContainerStyle: {
      paddingLeft: 5, // Align icon to the left
    },

    nameAndDetailsContainer: {
      flexDirection: 'column',
      alignSelf: 'flex-start',
      paddingHorizontal: wp(2),
    },

    attendeeName: {
      fontSize: textSize,
      fontWeight: 'bold',
      color: Colors.primary,
      flexShrink: 1,
    },

    companyNameText: {
      fontSize: textSize,
      color: Colors.black,
      flexShrink: 1,
    },

    // descriptionText: {
    //   fontSize: textSize,
    //   color: theme?.black || '#333',
    //   flexWrap: 'wrap',
    //   flexShrink: 1,
    //   lineHeight: hp(2.4),
    // },
    separatorText: {
      fontSize: textSize,
      fontWeight: 'bold',
      color: Colors.black,
      marginHorizontal: 4,
    },
    secondLineRow: {
      width: '100%',
      alignSelf: 'flex-start',
      paddingHorizontal: wp(2),
      paddingTop: hp(0.5),
    },
    descriptionText: {
      fontSize: textSize,
      color: theme?.black || '#333',
      flexShrink: 1,
      flexWrap: 'wrap',
      lineHeight: hp(2.4),
      width: '100%',
    },
  });
