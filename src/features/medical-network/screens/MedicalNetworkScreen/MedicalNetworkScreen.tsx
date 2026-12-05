import { Navigators } from '@/shared/navigation/routes';
import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { useDispatch, useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { UseAuthNavigator } from '@/shared/store/actions/AuthActions';
import { CustomFlippedView, CustomRowView } from '@/shared/ui';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import useColors from '@/shared/hooks/useColors';
import MedicalNetwork from '@/features/medical-network/components/MedicalNetwork/MedicalNetwork';
import ArrowLeft from '@/assets/SVGs/ArrowLeft';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import GlobalStyles, { insideMargin, headerSize } from '@/shared/theme/globalStyles';

export default function MedicalNetworkScreen({ navigation, route }: any) {
  const dispatch = useDispatch();
  const UserInfo = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo,
  );
  const isGuestUser = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo?.isGuestUser,
  );
  const isLoggedIn = !isGuestUser;
  const handleNavigate = () => {
    if (isLoggedIn) {
      navigation.navigate(Navigators.ProfileStackkNavigator);
    } else {
      dispatch(UseAuthNavigator(true));
    }
  };
  const Colors = useColors()





  const headerConfg3: any = {
    hideBackButton: true,
    headerSectionsContainer: {
      backgroundColor: Colors.white,
      borderBottomWidth: widthPercentage(.5),
      borderColor: Colors.primary,
    },
    hideScreenTitle: true,
    hideBackgroundImage: true,
    headerText: "Login",
    leftComponent: (
      <View
        style={{ justifyContent: 'center', width: '100%', height: '100%' }}
      >
        <TouchableOpacity
          onPress={() =>navigation.goBack()}
          style={[
            GlobalStyles.flexRowCenter,
            { justifyContent: 'flex-start'},
          ]}
        >
          <CustomRowView>
            <CustomFlippedView>
              <ArrowLeft
                size={heightPercentage(2.3) + widthPercentage(2.3)}
                color={Colors.primary}
              />
            </CustomFlippedView>
            <TranslatedText style={{ color: Colors.primary, fontSize: headerSize * 1.2, marginHorizontal: insideMargin }}>Back</TranslatedText>
          </CustomRowView>
        </TouchableOpacity>
      </View>
    ),

    rightComponent: (
      <CustomRowView style={{
        alignItems: 'center',
        width: '100%',
        height: '100%',
        justifyContent: 'flex-end',
        // flex: 1,
      }}>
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
    )
  }


  return (
    <CustomLayout
      {...headerConfg3}
    >


      <MedicalNetwork />
    </CustomLayout>
  );
}

const styles = StyleSheet.create({


  container: {
    flex: 1,
    minHeight: heightPercentage(100),
  },
  iconContainer: {
    alignItems: 'center',
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
    // flex: 1,
  }
});
