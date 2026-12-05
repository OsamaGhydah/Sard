import { Navigators } from '@/shared/navigation/routes';
import ArrowLeft from '@/assets/SVGs/ArrowLeft';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Colors } from '@/shared/theme/colors';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import GlobalStyles, {
  headerSize,
  insideMargin,
} from '@/shared/theme/globalStyles';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  CustomFlippedView,
  CustomRowView,
} from '@/shared/ui';
import React from 'react';
import {
  View,
  Image,
  TouchableOpacity,
} from 'react-native';
import OrderDetails from '@/features/payment/components/OrderDetails/OrderDetails';
type Props = NativeStackScreenProps<any>;

const OrderDetailsScreen = ({ navigation, route }: Props) => {


  const headerConfg: any = {
    hideBackButton: true,
    headerSectionsContainer: {
      backgroundColor: Colors.white,
    },
    hideScreenTitle: true,
    hideBackgroundImage: true,
    headerText: 'New Travel',
    leftComponent: (
      <View style={{ justifyContent: 'center', width: '100%', height: '100%' }}>
        <TouchableOpacity
          onPress={() => navigation.navigate(Navigators.HomeStackkNavigator)}
          style={[GlobalStyles.flexRowCenter, { justifyContent: 'flex-start' }]}
        >
          <CustomRowView>
            <CustomFlippedView>
              <ArrowLeft
                size={heightPercentage(2.3) + widthPercentage(2.3)}
                color={Colors.primary}
              />
            </CustomFlippedView>
            <TranslatedText
              style={{
                color: Colors.primary,
                fontSize: headerSize * 1.2,
                marginHorizontal: insideMargin,
              }}
            >
              New Travel
            </TranslatedText>
          </CustomRowView>
        </TouchableOpacity>
      </View>
    ),

    rightComponent: (
      <CustomRowView
        style={{
          alignItems: 'center',
          width: '100%',
          height: '100%',
          justifyContent: 'flex-end',
          // flex: 1,
        }}
      >
        <Image
          source={require('@/assets/images/979e423affbbb904f71bae53dfb9adebf14104ee(1).png')}
          style={{
            width: widthPercentage(25),
            height: widthPercentage(20),
            resizeMode: 'contain',
            // marginEnd: insideMargin,
          }}
        />
      </CustomRowView>
    ),
  };

  return (
    <CustomLayout {...headerConfg}>
      <OrderDetails
        orderId={route?.params?.orderId}
        desc1={route?.params?.desc1}
        desc2={route?.params?.desc2}
        detailsList={route?.params?.detailsList}
        onPress={route?.params?.onPress}
      />
    </CustomLayout>
  );
};

export default OrderDetailsScreen;
