import {StyleSheet} from 'react-native';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';
import { headerSize, insideMargin, mainpadding, outsideMargin, textSize } from '@/shared/theme/globalStyles';

export default StyleSheet.create({
  container: {
    flex:1,
    // marginBottom:outsideMargin*5
    },noItem:{
    marginTop:hp(10),
    minHeight:hp(100),
    alignSelf:'center',
    fontSize:hp(2)+wp(2)
  },


headerTable:{
flexDirection:'row',
borderColor:Colors.secondary,
backgroundColor:Colors.white
  },
  textHeaderTable:{
fontSize:textSize*1.05,
color:Colors.secondary,
  },itemHeaderTableView:{
    flex:0.4,
    marginHorizontal:outsideMargin,
    flexDirection:'row',
    marginVertical:insideMargin
  }
,
textTableText:{
  fontSize:textSize,
  color:Colors.black,
}
  
  
  
  
  ,





title:{
  flexDirection:'row',
  marginVertical:outsideMargin,
  marginHorizontal:outsideMargin,
  alignItems:'center',
  
},
titlebox:{
height:hp(4),
width:wp(2),
backgroundColor:Colors.primary
},
titleText:{
fontSize:headerSize*1.3,
color:Colors.black,
marginHorizontal:insideMargin
},



lableContainer:{
  alignItems:'center',
marginRight:insideMargin
},
itemContainer:{
  alignItems:'flex-start',
  flex:1,
  marginVertical:insideMargin,
  
},lableText:{
  fontSize:textSize*1.05,
  color:Colors.secondary,
  },textStyle:{
    fontSize:textSize,
    color:Colors.black,
  },




  
header:{
  flexDirection:'row',
  justifyContent:'space-between',
  alignItems:'center',
  borderBottomWidth:hp(0.1),
  borderColor:Colors.secondary,
  backgroundColor:Colors.white
  
    },textHeaderView:{
  flex:0.50,
  justifyContent:'center',
  marginHorizontal:outsideMargin,
    }
  ,
  itemText:{
    fontSize:textSize,
    color:Colors.black,
  }




  ,mainHeaderContainer:{
    flex:1,
    marginVertical:outsideMargin
  },
  TopHeaderContainer:{
    flexDirection:'row',
    alignItems:'center',
    borderBottomWidth:hp(0.1),
    borderColor:Colors.ternary,
    padding:mainpadding,
    borderStyle:'dashed',
  },
  textTopHeader:{
    fontSize:headerSize,
    color:Colors.black,
  },





  Table:{
    borderBottomWidth:hp(0.1),
    borderColor:Colors.secondary,
    backgroundColor:Colors.white,

  },
titleTable:{
flexDirection:'row',
alignItems:'center',
flex:1,
borderColor:Colors.secondary,
padding:mainpadding*0.7,
justifyContent:'center'

},
itemTable:{
flex:0.5,
justifyContent:'center',
alignItems:'center'
},
infoTable:{
  flexDirection:'row',
  alignItems:'center',
  flex:1,
borderColor:Colors.secondary,
padding:mainpadding*0.7,
justifyContent:'center',
backgroundColor:Colors.yallow,


}

,textInfoTable:{
  fontSize:textSize,
    color:Colors.ternary,
    
},

  // Payment status screen – professional layout
  scrollContent: {
    paddingBottom: mainpadding * 5,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: mainpadding,
    paddingHorizontal: outsideMargin,
  },
  backButton: {
    marginRight: outsideMargin,
  },
  titleHeader: {
    flex: 1,
    fontSize: headerSize * 1.15,
    color: Colors.secondary,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  titleHeaderCenter: {
    fontSize: headerSize * 1.15,
    color: Colors.secondary,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  bannerPending: {
    backgroundColor: '#FFF9E6',
    paddingVertical: mainpadding,
    paddingHorizontal: mainpadding * 1.2,
    borderRadius: wp(2),
    marginHorizontal: outsideMargin,
    marginBottom: mainpadding,
    borderLeftWidth: 4,
    borderLeftColor: Colors.yallow,
  },
  bannerPendingContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerSpinner: {
    marginRight: insideMargin,
  },
  bannerSuccess: {
    backgroundColor: '#E8F5E9',
    paddingVertical: mainpadding,
    paddingHorizontal: mainpadding * 1.2,
    borderRadius: wp(2),
    marginHorizontal: outsideMargin,
    marginBottom: mainpadding,
    borderLeftWidth: 4,
    borderLeftColor: Colors.green,
  },
  bannerTextPending: {
    flex: 1,
    fontSize: textSize * 1.05,
    color: Colors.black,
    lineHeight: 20,
  },
  bannerTextSuccess: {
    fontSize: textSize * 1.05,
    color: Colors.green,
    fontWeight: '600',
  },
  card: {
    marginHorizontal: outsideMargin,
    marginBottom: mainpadding * 2,
    backgroundColor: Colors.white,
    borderRadius: wp(2.5),
    padding: mainpadding * 1.5,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardSection: {
    marginBottom: mainpadding,
  },
  sectionLabel: {
    fontSize: textSize * 0.95,
    color: Colors.secondary,
    fontWeight: '600',
    marginBottom: insideMargin * 0.5,
    letterSpacing: 0.3,
  },
  detailRow: {
    marginVertical: insideMargin * 1.2,
    paddingVertical: insideMargin * 0.5,
    borderBottomWidth: 1,
    borderBottomColor: Colors.ternary,
  },
  detailRowLast: {
    marginVertical: insideMargin * 1.2,
    paddingVertical: insideMargin * 0.5,
    borderBottomWidth: 0,
  },
  detailLabel: {
    fontSize: textSize * 0.95,
    color: Colors.primary,
    marginBottom: 4,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: textSize * 1.05,
    color: Colors.black,
    fontWeight: '500',
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: insideMargin,
    paddingVertical: insideMargin,
    borderBottomWidth: 1,
    borderBottomColor: Colors.ternary,
  },
  productName: {
    flex: 1,
    fontSize: textSize * 1.05,
    color: Colors.black,
    fontWeight: '500',
  },
  quantityColumn: {
    alignItems: 'flex-end',
  },
  quantityLabel: {
    fontSize: textSize * 0.9,
    color: Colors.primary,
    fontWeight: '600',
  },
  quantityValue: {
    fontSize: textSize,
    color: Colors.black,
  },
  segmentCodeRow: {
    marginTop: insideMargin,
    paddingTop: mainpadding,
    borderTopWidth: 1,
    borderTopColor: Colors.ternary,
  },
  policyIdRow: {
    marginTop: insideMargin,
    paddingTop: mainpadding,
    borderTopWidth: 1,
    borderTopColor: Colors.ternary,
    backgroundColor: Colors.lightTernary,
    marginHorizontal: -mainpadding * 1.5,
    marginBottom: -mainpadding * 1.5,
    paddingHorizontal: mainpadding * 1.5,
    paddingBottom: mainpadding * 1.5,
    borderBottomLeftRadius: wp(2.5),
    borderBottomRightRadius: wp(2.5),
  },
  backToHomeContainer: {
    marginHorizontal: outsideMargin,
    marginTop: mainpadding,
    marginBottom: mainpadding * 2,
  },
});