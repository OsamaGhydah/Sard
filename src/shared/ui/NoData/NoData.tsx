import {View, Image, StyleSheet} from 'react-native';
import React, {useCallback} from 'react';
import GlobalStyles, {
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import { Colors } from '@/shared/theme/colors';
import {heightPercentage, widthPercentage} from '@/shared/utils/dimensions';
import {TranslatedText} from '@/shared/i18n/TranslatedText/TranslatedText';
import {useNavigation} from '@react-navigation/native';
import { Routes } from '@/shared/navigation/routes';
import { PrimaryButton } from '@/shared/ui';

type Props = {
  isFetchingData: boolean;
  dataCount: number;
  showBACKTOSHOPButton?: boolean;
  mainContainerStyle?:any
};

const NoData = (props: Props) => {
  const navigate: any = useNavigation();

  function BackHomeFunction() {
    // navigate.navigate(Navigators.ShopStack,{screen:ShopScreen.name})

    navigate.popToTop(); // Go to the first screen in the current stack
    navigate.navigate(Routes.Dashboard);
  }

  const renderNoData = useCallback(() => {
    return (
      !props.isFetchingData &&
      props.dataCount === 0 && (
        <View
          style={[
            GlobalStyles.flexColumnCenter,
            {flex: 1, marginTop: heightPercentage(10),alignItems:'center'},
            props.mainContainerStyle
          ]}>
          <Image
            style={{
              width: widthPercentage(40),
              height: heightPercentage(15),
            }}
            source={require('@/assets/images/no-data-icn.png')}
          />
          <TranslatedText
            style={[
              GlobalStyles.h2,
              {color: Colors.primary, marginTop: heightPercentage(1)},
            ]}>
            No Items Found
          </TranslatedText>

          {props.showBACKTOSHOPButton ? (
            <PrimaryButton
              textStyle={styles.textStyle}
              name={'BACK TO SHOP'}
              style={styles.primeryButton}
              onPress={BackHomeFunction}
            />
          ) : (
            <></>
          )}
        </View>
      )
    );
  }, [props.isFetchingData]);
  return <>{renderNoData()}</>;
};

const styles = StyleSheet.create({
  textStyle: {
    fontSize: textSize,
    color: Colors.white,
  },
  primeryButton: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    width: widthPercentage(30),
    height: heightPercentage(5),
    borderRadius: widthPercentage(0.5) + heightPercentage(0.5),
    marginVertical: outsideMargin,
  },
});

export default NoData;
