import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  ScrollView,
  ImageBackground,
  BackHandler,
  RefreshControl,
} from 'react-native';
import styles from '@/shared/layout/MainLayout/MainLayout.styles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { handleScroll } from '@/shared/layout/MainLayout/MainLayout.service';
import Slide from '@/shared/components/animations/Slide/Slide';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import GlobalStyles, { headerSize } from '@/shared/theme/globalStyles';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import {
  Header,
  PopUp,
  PrimaryButton,
  HeaderType as headerPropsType,
} from '@/shared/ui';

import { Colors } from '@/shared/theme/colors';

export type PropsType = {
  Header?: any;
  backgroundImage?: any;
  children?: any;
  screenStyle?: Object;
  screenContentStyle?: Object;
  showHeaderAfterScroll?: boolean;
  onScrollFunction?: any;
  height?: any;
  stopScrolling?: any;
  hideHeader?: any;
  hideFooter?: any;
  showBanner?: any;
  bannerImage?: any;
  scrollToTop?: boolean;
  hideBackgroundImage?: boolean;
  useRefreshControl?: any;
  refreshing?: any;
  fetchEventData?: any;
} & headerPropsType;

const MainLayout = (props: PropsType) => {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null); // Scroll ref
  useFocusEffect(
    useCallback(() => {
      // // console.log('MainLayOut.');

      scrollRef?.current?.scrollTo({ y: 0, animated: true });
      return () => {
        // navigation.pop()
      };
    }, [props.headerText]),
  );

  let headerProps: headerPropsType = props;

  const [scrollingDown, setScrollingDown] = useState(false);

  const handleScrollCB = useCallback(handleScroll, []);
  const handleScrollDown = () => {
    if (!scrollingDown) {
      setScrollingDown(true);
    }
  };
  const handleScrollUp = () => {
    if (scrollingDown) {
      setScrollingDown(false);
    }
  };

  const [canGoBack, setCanGoBack] = useState(false);
  const [showExitPopup, setShowExitPopup] = useState(false);
  const navigation = useNavigation();
  const handleBackButtonPress = (): boolean | null | undefined => {
    try {
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        setShowExitPopup(old => !old);
      }
      return true;
    } catch (err: any) {
      // // console.log('[handleBackButtonPress] Error : ', err.message);
      return true;
    }
  };
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackButtonPress,
    );

    return () => backHandler.remove(); // ✅ modern cleanup
  }, [canGoBack]);

  const ExitApp = () => {
    setShowExitPopup(false);
    BackHandler.exitApp();
  };
  const CanclePopup = () => {
    setShowExitPopup(false);
  };

  return (
    <SafeAreaView
      style={[styles.mainContainer, props.screenStyle]}
      edges={['bottom', 'top', 'left', 'right']}
    >
      <>
        {props.hideHeader ? (
          <></>
        ) : (
          <Slide
            duration={600}
            slidIn={!props.showHeaderAfterScroll || scrollingDown}
          >
            {props.Header ? (
              props.Header
            ) : (
              // The shared Header no longer adds the top inset itself (it is
              // in the flow in CustomLayout); keep MainLayout's spacing as it was.
              <View style={{ marginTop: insets.top }}>
                <Header {...headerProps}></Header>
              </View>
            )}
            {props.showBanner ? (
              <ImageBackground
                style={{
                  width: widthPercentage(100),
                  height: heightPercentage(8),
                  borderRadius: widthPercentage(0.4),
                  backgroundColor: Colors.darkYallow,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                source={
                  props.bannerImage
                    ? props.bannerImage
                    : require('@/assets/images/Mask-Group-57.jpg')
                }
              >
                <TranslatedText
                  style={{ color: Colors.black, fontSize: headerSize }}
                >
                  {props.headerText}
                </TranslatedText>
              </ImageBackground>
            ) : (
              ''
            )}
          </Slide>
        )}

        {!props.stopScrolling ? (
          props.hideBackgroundImage ? (
            props.useRefreshControl ? (
              <>
                <ScrollView
                  nestedScrollEnabled={true}
                  showsVerticalScrollIndicator={false}
                  ref={scrollRef}
                  contentContainerStyle={styles.scrollContainer}
                  refreshControl={
                    <RefreshControl
                      refreshing={props.refreshing}
                      onRefresh={props.fetchEventData}
                    />
                  }
                  style={[props.screenContentStyle]}
                  onMomentumScrollEnd={event =>
                    handleScrollCB(
                      event,
                      handleScrollUp,
                      handleScrollDown,
                      props.showHeaderAfterScroll,
                    )
                  }
                  keyboardShouldPersistTaps="handled"
                >
                  <View
                    style={{ zIndex: 100, minHeight: heightPercentage(100) }}
                  >
                    {props.children}
                  </View>
                  {/* {props.hideFooter ? (
                    ''
                  ) : (
                    <View style={{}}>
                      <Footer />
                    </View>
                  )} */}
                </ScrollView>
              </>
            ) : (
              <>
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  ref={scrollRef}
                  scrollEnabled={!props.stopScrolling}
                  style={[{ flex: 1 }, props.screenContentStyle]}
                  onMomentumScrollEnd={event =>
                    handleScrollCB(
                      event,
                      handleScrollUp,
                      handleScrollDown,
                      props.showHeaderAfterScroll,
                    )
                  }
                  keyboardShouldPersistTaps="handled"
                >
                  <View
                    style={{ zIndex: 100, minHeight: heightPercentage(100) }}
                  >
                    {props.children}
                  </View>
                  {/* {props.hideFooter ? (
                    ''
                  ) : (
                    <View style={{}}>
                      <Footer />
                    </View>
                  )} */}
                </ScrollView>
              </>
            )
          ) : (
            // <ImageBackground
            //   style={{ flexGrow: 1 }}
            //   source={
            //     props.backgroundImage
            //       ? props.backgroundImage
            //       : require('@/assets/images/Mask-Group-57.jpg')
            //   }>
            <ScrollView
              ref={scrollRef}
              scrollEnabled={!props.stopScrolling}
              style={[props.screenContentStyle]}
              onMomentumScrollEnd={event =>
                handleScrollCB(
                  event,
                  handleScrollUp,
                  handleScrollDown,
                  props.showHeaderAfterScroll,
                )
              }
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.mainView}>{props.children}</View>

              <View style={[GlobalStyles.globalBackground, styles.background]}>
                {/* <Image
                  style={[styles.backgroundDecor]}
                  source={require('@/assets/images/Mask-Group-57.jpg')}
                /> */}
                {/* 
                <Image
                  style={[styles.backgroundDecor]}
                  source={require('@/assets/images/Mask-Group-57.jpg')}
                /> */}

                {/* <Image
                  style={[styles.backgroundDecor]}
                  source={require('@/assets/images/Mask-Group-57.jpg')}
                />

                <Image
                  style={[styles.backgroundDecor]}
                  source={require('@/assets/images/Mask-Group-57.jpg')}
                /> */}
              </View>
              {/* {props.hideFooter ? null : (
                <View style={{}}>
                  <Footer />
                </View>
              )} */}
            </ScrollView>
          )
        ) : // </ImageBackground>

        props.hideBackgroundImage ? (
          <View style={[{ flex: 1 }, props.screenContentStyle]}>
            <View style={{ flex: 1 }}>{props.children}</View>
            {/* {!props.hideFooter && (
              <View style={{}}>
                <Footer />
              </View>
            )} */}
          </View>
        ) : (
          <ImageBackground
            style={[{ flex: 1 }, props.screenContentStyle]}
            source={
              props.backgroundImage
                ? props.backgroundImage
                : require('@/assets/images/Mask-Group-57.jpg')
            }
          >
            <View style={{ zIndex: 100, minHeight: heightPercentage(100) }}>
              {props.children}
            </View>
          </ImageBackground>
        )}

        <PopUp
          modalContent={{ width: widthPercentage(90) }}
          title={'Are you sure you want to exit?'}
          show={showExitPopup}
          setShow={setShowExitPopup}
          mainView={
            <View
              style={{ flexDirection: 'row', justifyContent: 'space-between' }}
            >
              <PrimaryButton
                style={{
                  backgroundColor: Colors.secondary,
                  justifyContent: 'center',
                  alignItems: 'center',
                  width: widthPercentage(30),
                  borderColor: Colors.primary,
                }}
                onPress={CanclePopup}
                name="Cancel"
              />

              <PrimaryButton
                style={{
                  backgroundColor: Colors.primary,
                  justifyContent: 'center',
                  alignItems: 'center',
                  width: widthPercentage(30),
                  borderColor: Colors.primary,
                }}
                textStyle={{ color: Colors.white }}
                onPress={ExitApp}
                name="Exit"
              />
            </View>
          }
        />
      </>
    </SafeAreaView>
  );
};

export default MainLayout;
