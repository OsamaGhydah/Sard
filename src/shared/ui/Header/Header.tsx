import React, { useContext, useMemo } from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
import { NavigationContext } from '@react-navigation/native';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { createStyles } from '@/shared/ui/Header/Header.styles';
import { LanguageButton } from '@/shared/ui/Header/HeaderButtons';

// The app header, rendered by CustomLayout / MainLayout (as in GO_Telecom).
//   leftComponent  -> actions side.  Default: language switch.
//   rightComponent -> brand side.    Default: back + headerText when a title
//                     is shown, otherwise the logo.
// Screens with a detailed header (Home, product journeys) pass their own
// through the layout's `Header` prop instead.
export type PropsType = {
  headerText?: string;
  leftComponent?: any;
  rightComponent?: any;
  hideBackButton?: boolean;
  hideScreenTitle?: boolean;
  // Back button action. Default: go back when possible.
  onBack?: () => void;
  // Kept for the screens that still pass them (classic header only).
  headerContainerStyle?: Object;
  headerSectionsContainer?: Object;
  onPressRightComponent?: any;
  onPressLeftComponent?: any;
};

const Header = (props: PropsType) => {
  const Colors = useColors();
  const isRTL = useRTLDirection();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  // Context, not useNavigation(): the header is also shown outside a
  // navigator (onboarding), where useNavigation() throws.
  const navigation = useContext(NavigationContext);
  const onBack =
    props.onBack ??
    (navigation?.canGoBack() ? () => navigation.goBack() : undefined);

  const showTitle = !!props.headerText && !props.hideScreenTitle;
  const showBack = !!onBack && !props.hideBackButton;

  const brandSide =
    props.rightComponent ??
    (showTitle ? (
      <View
        style={[
          styles.titleRow,
          { flexDirection: isRTL ? 'row-reverse' : 'row' },
        ]}
      >
        {showBack && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <BrandIcon name="chevron_left" size={22} color={Colors.primary} />
          </TouchableOpacity>
        )}
        <TranslatedText style={styles.title} numberOfLines={1}>
          {props.headerText}
        </TranslatedText>
      </View>
    ) : (
      <Image
        source={require('@/assets/images/chaabi-logo.png')}
        style={styles.logo}
        resizeMode="contain"
      />
    ));

  return (
    <View
      style={[styles.header, { flexDirection: isRTL ? 'row' : 'row-reverse' }]}
    >
      <View
        style={[
          styles.actions,
          { flexDirection: isRTL ? 'row' : 'row-reverse' },
        ]}
      >
        {props.leftComponent ?? <LanguageButton />}
      </View>
      <View
        style={[
          styles.brandSide,
          { justifyContent: isRTL ? 'flex-end' : 'flex-start' },
        ]}
      >
        {brandSide}
      </View>
    </View>
  );
};

export default Header;
