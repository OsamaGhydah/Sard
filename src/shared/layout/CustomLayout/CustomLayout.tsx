import React, { useContext, useEffect, useRef, useState } from 'react';
import { View, ImageBackground, BackHandler, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContext } from '@react-navigation/native';
import styles from '@/shared/layout/CustomLayout/CustomLayout.styles';
import { widthPercentage } from '@/shared/utils/dimensions';
import { headerSize } from '@/shared/theme/globalStyles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import {
  Header,
  PopUp,
  PrimaryButton,
  HeaderType as headerPropsType,
} from '@/shared/ui';
import { Colors } from '@/shared/theme/colors';
import BrandBackground, {
  BrandBackgroundTone,
  brandBackgroundColor,
} from '@/shared/layout/BrandBackground/BrandBackground';

// Ported from GO_Telecom's CustomLayout: one path, the layout knows nothing
// about how a screen's header looks.
//   - Simple screens use the default <Header> (shared/ui) through the usual
//     props: leftComponent, rightComponent, headerText, hideScreenTitle,
//     hideBackButton.
//   - Screens with a detailed header (Home, product journeys) pass their own
//     through `Header`.
// Added on top of GO_Telecom: `onBack` (step flows) and NavigationContext
// (the layout is also used outside a navigator, e.g. onboarding).
export type PropsType = {
  Header?: any;
  backgroundImage?: any;
  children?: any;
  screenStyle?: Object;
  screenContentStyle?: Object;
  showHeaderAfterScroll?: boolean;
  onScrollFunction?: any;
  height?: any;
  hideHeader?: any;
  hideFooter?: any;
  showBanner?: any;
  bannerImage?: any;
  scrollToTop?: boolean;
  // Hides the lace motif (the background colour stays).
  hideBackgroundImage?: boolean;
  useRefreshControl?: any;
  refreshing?: any;
  fetchEventData?: any;
  // White (default) or tinted (app screens such as Home).
  background?: BrandBackgroundTone;
  // Back action: default header back button and the Android back button.
  // Without it: go back if possible, otherwise ask to exit the app.
  onBack?: () => void;
  // Status bar icons; dark by default (light backgrounds).
  statusBarStyle?: 'default' | 'light-content' | 'dark-content';
} & Partial<headerPropsType>;

const CustomLayout = (props: PropsType) => {
  const [showExitPopup, setShowExitPopup] = useState(false);

  // Context instead of useNavigation(): useNavigation() throws outside a
  // navigator (onboarding is rendered before any navigator).
  const navigation = useContext(NavigationContext);

  // Latest onBack without re-registering the listener on every render.
  const onBackRef = useRef(props.onBack);
  onBackRef.current = props.onBack;

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      try {
        if (onBackRef.current) {
          onBackRef.current();
        } else if (navigation?.canGoBack()) {
          navigation.goBack();
        } else {
          setShowExitPopup(old => !old);
        }
      } catch {
        // Back must never crash the screen.
      }
      return true;
    });
    return () => sub.remove();
  }, [navigation]);

  const exitApp = () => {
    setShowExitPopup(false);
    BackHandler.exitApp();
  };

  const headerBack =
    props.onBack ??
    (navigation?.canGoBack() ? () => navigation.goBack() : undefined);

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: brandBackgroundColor(props.background) },
      ]}
    >
      <BrandBackground
        tone={props.background}
        hideLace={props.hideBackgroundImage}
      />
      <SafeAreaView
        style={[styles.mainContainer, props.screenStyle]}
        edges={['top', 'left', 'right']}
      >
        {/* RN 0.87 draws edge-to-edge (no translucent / backgroundColor on
            StatusBar): the SafeAreaView top inset is the only top spacing. */}
        <StatusBar barStyle={props.statusBarStyle ?? 'dark-content'} />

        {!props.hideHeader && (
          <>
            {props.Header ?? (
              <Header {...(props as headerPropsType)} onBack={headerBack} />
            )}
            {props.showBanner && (
              <ImageBackground
                style={styles.banner}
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
            )}
          </>
        )}

        {/* The header is in the normal flow, so nothing to clear here. */}
        <View style={[styles.content, props.screenContentStyle]}>
          {props.children}
        </View>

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
                onPress={() => setShowExitPopup(false)}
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
                onPress={exitApp}
                name="Exit"
              />
            </View>
          }
        />
      </SafeAreaView>
    </View>
  );
};

export default CustomLayout;
