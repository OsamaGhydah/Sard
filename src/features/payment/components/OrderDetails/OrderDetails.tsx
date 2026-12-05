import React, { useCallback, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import {
  useNavigation,
  useFocusEffect,
  CommonActions,
} from '@react-navigation/native';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { CustomScrollView } from '@/shared/ui';
import { GetOrderHistory } from '@/shared/store/actions/UserAccountActions';
import { GET_ORDER_DETAILS } from '@/shared/store/actions/UserAccountActions';
import { useOrderDetailsPolling } from '@/features/payment/components/OrderDetails/useOrderDetailsPolling';
import type { OrderDetailsScreenParams } from '@/features/payment/components/OrderDetails/OrderDetails.types';
import { OrderDetailsSkeleton } from '@/features/payment/components/OrderDetails/components/OrderDetailsSkeleton/OrderDetailsSkeleton';
import { heightPercentage } from '@/shared/utils/dimensions';
import { SecondaryButton } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { Routes, Navigators } from '@/shared/navigation/routes';
import OrderInformation from '@/features/payment/components/OrderInformation/OrderInformation';

const PAYMENT_SUCCESS_STATUS = 30;
type PropsType = {
  orderId: string;
  desc1: string;
  desc2: string;
  detailsList: any[];
  onPress: () => void;
};
const OrderDetails = (props: PropsType) => {
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();

  const isGuestUser: any = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo?.isGuestUser,
  );

  const { orderId } = (props ?? {}) as OrderDetailsScreenParams;

  const { orderDetails, isLoading, isMaxAttemptsReached } =
    useOrderDetailsPolling({ orderId });

  useEffect(() => {
    if (orderDetails?.orderStatus === PAYMENT_SUCCESS_STATUS) {
      dispatch({ type: GET_ORDER_DETAILS, payload: orderDetails });
      dispatch(GetOrderHistory(orderId));
    }
  }, [orderDetails, orderId, dispatch]);

  useEffect(() => {
    navigation.setOptions({
      headerBackVisible: false,
      gestureEnabled: false,
    });
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      const sub = navigation.addListener('beforeRemove', (e: any) => {
        if (e.data?.action?.type === 'RESET') return; // allow reset
        e.preventDefault(); // block normal back
      });

      return sub;
    }, [navigation]),
  );

  const showTimeoutMessage =
    !isLoading &&
    isMaxAttemptsReached &&
    orderDetails?.orderStatus !== PAYMENT_SUCCESS_STATUS;
  const showOrderDetails = orderDetails != null;

  const handleBack = () => navigation.goBack();
  const handleBackToHome = () => {
    if (isGuestUser) {
      // GuestStack HAS Routes.Home
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: Routes.Home }],
        }),
      );
      return;
    }

    // Logged in: Home is inside tabs, so reset to tabs
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: Navigators.MainTabs }],
      }),
    );
  };

  if (isLoading && !orderDetails) {
    return (
      <CustomLayout
        showHeaderAfterScroll={false}
        hideBackgroundImage
        headerText=""
        screenContentStyle={styles.container}
        hideBackButton={true}
      >
        <OrderDetailsSkeleton />
      </CustomLayout>
    );
  }

  if (showTimeoutMessage) {
    return (
      <CustomLayout
        hideBackgroundImage
        headerText=""
        screenContentStyle={styles.container}
        hideBackButton={true}
      >
        <CustomScrollView contentContainerStyle={styles.timeoutContainer}>
          <TranslatedText style={styles.timeoutText}>
            Order is being processed. if you have any issue please contact
            support.
          </TranslatedText>
          <SecondaryButton text="Back To Home" onPress={handleBackToHome} />
        </CustomScrollView>
      </CustomLayout>
    );
  }

  if (showOrderDetails) {
    const isCheckingStatus =
      orderDetails?.orderStatus !== PAYMENT_SUCCESS_STATUS &&
      !isMaxAttemptsReached;
    return (
      <CustomLayout
        showHeaderAfterScroll={false}
        hideBackgroundImage
        headerText=""
        screenContentStyle={styles.container}
        hideBackButton={true}
      >
        <OrderInformation
          orderDetails={orderDetails}
          onBack={handleBack}
          onBackToHome={handleBackToHome}
          isCheckingStatus={isCheckingStatus}
        />
      </CustomLayout>
    );
  }

  return (
    <CustomLayout
      showHeaderAfterScroll={false}
      hideBackgroundImage
      headerText=""
      screenContentStyle={styles.container}
      hideBackButton={false}
    >
      <OrderDetailsSkeleton />
    </CustomLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  timeoutContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: heightPercentage(4),
  },
  timeoutText: {
    textAlign: 'center',
    marginBottom: 24,
  },
});

export default OrderDetails;
