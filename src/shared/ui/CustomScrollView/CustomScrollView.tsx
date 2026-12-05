import React, { ReactNode, useContext, useMemo } from 'react';
import { ScrollViewProps } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import { heightPercentage } from '@/shared/utils/dimensions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useKeyboardStatus from '@/shared/hooks/useKeyboardStatus';


interface CustomScrollViewProps extends ScrollViewProps {
 children: ReactNode;
 headerHeight?: number; // optional, if the screen renders its own header
 showsVerticalScrollIndicator?: boolean;
 /** Forwarded to the scroll view, e.g. to scroll back to the top. */
 ref?: React.Ref<any>;
}


const CustomScrollView = ({
 children,
 headerHeight,
 contentContainerStyle,
 showsVerticalScrollIndicator = false,
 ...rest
}: CustomScrollViewProps) => {
 const insets = useSafeAreaInsets();


 const isKeyboardShown = useKeyboardStatus();


 // Undefined outside a tab navigator, so non-tab screens are unaffected.
 const tabBarHeight = useContext(BottomTabBarHeightContext);


 const keyboardOffset = useMemo(() => {
   return (isKeyboardShown && headerHeight) || heightPercentage(10);
 }, [insets?.top, isKeyboardShown, headerHeight]);


 // Only as much room as the last row actually needs to stay reachable.
 // This project's tab bar is a flex sibling of the screen (no `position:
 // absolute` in TabsNavigator's tabBarStyle), so the navigator has already
 // shrunk the scene by its height — reserving it again is pure dead space at
 // the end of every tab screen. Outside a tab navigator nothing sits below the
 // content, so the home indicator / gesture bar is all there is to clear.
 const bottomInset = useMemo(() => {
   const barClearance = tabBarHeight ? 0 : insets.bottom;
   const keyboardClearance =
     isKeyboardShown && headerHeight ? headerHeight : 0;


   return Math.max(barClearance, keyboardClearance) + heightPercentage(2);
 }, [tabBarHeight, insets.bottom, isKeyboardShown, headerHeight]);


 return (
   <KeyboardAwareScrollView
     enableOnAndroid={true}
     extraScrollHeight={keyboardOffset}
     keyboardShouldPersistTaps="handled"
     contentContainerStyle={[
       { paddingBottom: bottomInset },
       contentContainerStyle,
     ]}
     showsVerticalScrollIndicator={showsVerticalScrollIndicator}
     enableAutomaticScroll={true}
     {...rest}
   >
     {children}
   </KeyboardAwareScrollView>
 );
};


export default CustomScrollView;



