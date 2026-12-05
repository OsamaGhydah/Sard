import React, { useCallback } from 'react';
import {
  StyleSheet,
} from 'react-native';
import { heightPercentage } from '@/shared/utils/dimensions';
import { mainpadding } from '@/shared/theme/globalStyles';
import { CustomScrollView } from '@/shared/ui';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import FaildPayment from '@/features/payment/components/FailedPayment/FailedPayment';
import { Navigators } from '@/shared/navigation/routes';
import { CommonActions, useFocusEffect } from '@react-navigation/native';

const FailedPaymentScreen = ({ route, navigation }: any) => {

  function onPress() {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: Navigators.HomeStackkNavigator }],
      }),
    );
  }

  // Ensure "back" never returns to the purchase journey.
  useFocusEffect(
    useCallback(() => {
      const sub = navigation.addListener('beforeRemove', (e: any) => {
        if (e.data?.action?.type === 'RESET') return; // allow reset
        e.preventDefault();
        onPress();
      });
      return sub;
    }, [navigation]),
  );

  return (
    <CustomLayout
      // stopScrolling={isLoading}
      showHeaderAfterScroll={false}
      hideBackgroundImage={true}
      headerText={''}
      screenContentStyle={styles.container}
      hideBackButton={true}
    >
      <CustomScrollView
        style={{
        }}>

        <FaildPayment
          onBtnPress={onPress}
          failMessage='Payment Faild'
          textButton='Back To Home'
          subFailMessage='An error occurred in the payment process, please contact your administrator.'
        />


      </CustomScrollView>
    </CustomLayout>
  );
};

const styles = StyleSheet.create({
  pageTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: heightPercentage(2),
    padding: mainpadding,
  },
  container: {
    flex: 1,
  },
  labelStyle: {
    color: 'red',
    fontSize: 20
  }
});

export default FailedPaymentScreen;
