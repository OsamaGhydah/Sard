import { StyleSheet} from'react-native';
import { Colors } from '@/shared/theme/colors';
import { heightPercentage as hp , widthPercentage as wp } from '@/shared/utils/dimensions';

export const iconColor = Colors.primary
export default StyleSheet.create({
    mainContainer: {
      flex:1,   
      marginTop:hp(10),
      alignItems:'center',
      alignSelf:'center',
      height:hp(80),
      width:wp(80),
    },
    searchContainerStyle: {
      width:"100%",
      height:"6%",
      flexDirection:'row',
      backgroundColor:Colors.white,
      alignItems:'center' , 
      justifyContent:'space-between',
      padding:"3%",
      shadowColor: 'black',
      shadowOpacity: 0.26,
      shadowOffset: {width: 0, height: hp(.5)},
      shadowRadius: hp(.5)+wp(.5),
      elevation: 2,
      borderRadius:  hp(.5)+wp(.5),
    },
    textStyle:{
color:Colors.black
    },
   
  });