// import PaymentSuccessfulScreen from '../screens/AppScreens/PaymentSuccessfulScreen';
// import ProductDetailsScreen from '../screens/AppScreens/ProductDetailsScreen';
import { Linking } from 'react-native';
import { storeDispatch, useAppNavigation } from '@/shared/store/root';
import { GetProductDetails } from '@/shared/store/shop/actions/ProductDetailsActions';
import { GetOrderDetails } from '@/shared/store/actions/UserAccountActions';
import { android_URL_Schema, ios_URL_Schema } from '@/shared/config/env';
import { navigate } from '@/shared/navigation/navigationRef';
import { devLog } from '@/shared/utils/logger';
import { Routes } from '@/shared/navigation/routes';

const navigation = useAppNavigation;

export const handleDeepLink = (event: any) => {
  let isUnivirsalLinking = false;
  // // console.log('Received deep link:', event.url);
  const { url } = event;
  if (url) {
    if (url.startsWith(android_URL_Schema) || url.startsWith(ios_URL_Schema)) {
      isUnivirsalLinking = true;
    }
    const route = url.replace(/.*?:\/\//g, '');
    const routeName = route.split('/')[0];
    // ----
    if (routeName.includes('aghati:OrderTrackingScreen')) {
      navigate('OrderTrackingScreen');
    } else if (routeName.includes('Product')) {
      const deepLink: any = url;
      const productId = deepLink.match(/\d+$/)[0];
      // navigate(ProductDetailsScreen.name);
      navigation;
      storeDispatch(GetProductDetails({ item: { id: productId, slug: null } }));
      // setShowSaerchPopUp(false);
    } else if (isUnivirsalLinking) {
      if (url.split('/')[3].includes('order-receipt')) {
        const orderId = url.split('?orderId=')[1];
        storeDispatch(GetOrderDetails(decodeURIComponent(orderId)));
        // navigate(PaymentSuccessfulScreen.name, {
        //   params: {orderId: orderId},
        // });
      }

      if (url.split('/')[3] == 'Product') {
        // // console.log(navigate, 'Navigate .. ?????');

        const productId = url.split('/')[4];
        const slugName = url.split('/')[5];
        // navigate(ProductDetailsScreen.name, {
        //   item: {
        //     item: {
        //       slug: slugName,
        //     },
        //   },
        // });
        storeDispatch(
          GetProductDetails({ item: { id: productId, slug: slugName } }),
        );
      }

      if (url.split('/')[3]?.split('?')[0] === 'InspectionResult') {
        const cartId = url.split('?cartId=')[1];
        navigate(Routes.NewKYC, { cartId });
      }
    } else if (routeName.includes('PaymentSuccessfulScreen')) {
      const parts = url.split('?');
      const queryString = parts[1];
      const orderId = queryString?.split('=')[1];
      // Do something with orderId
    } else {
      openUrlSafely(url);
    }
  }
};

export const openUrlSafely = async (url: string) => {
  try {
    // Check if the URL starts with http:// or https://
    const safeUrl =
      url.startsWith('http://') || url.startsWith('https://')
        ? url
        : `https://${url}`;

    const supported = await Linking.canOpenURL(safeUrl);

    await Linking.openURL(safeUrl);
    // if (supported) {
    // } else {
    //   console.log("Can't handle URL:", safeUrl);
    // }
  } catch (err) {
    devLog('Error opening URL:', err);
  }
};
