import React, {useContext, useEffect, useMemo, useRef} from 'react';
import {BottomTabBarHeightContext} from '@react-navigation/bottom-tabs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {
  Animated,
  Easing,
  PermissionsAndroid,
  Platform,
  TouchableOpacity,
} from 'react-native';
import {Colors} from '@/shared/theme/colors';
import useRTLDirection from '@/shared/hooks/useRTL';
import AiChatIcon from '@/assets/SVGs/AiChatIcon';
import {heightPercentage} from '@/shared/utils/dimensions';
import {navigate} from '@/shared/navigation/navigationRef';
import {Routes} from '@/shared/navigation/routes';
import {bubbleSize, createStyles} from '@/features/chat/components/ChatWidget/ChatWidget.styles';
import { devLog } from '@/shared/utils/logger';

type PropsType = {
  bottomOffset?: number;
  /** Slides the bubble out of view, e.g. while the user scrolls down. */
  hidden?: boolean;
};

const ChatWidget = ({bottomOffset = 0, hidden = false}: PropsType) => {
  const isRTL = useRTLDirection();
  const insets = useSafeAreaInsets();
  // Undefined outside a tab navigator. With a tab bar the screen already ends
  // above the device's bottom inset; without one the bubble must clear it.
  const tabBarHeight = useContext(BottomTabBarHeightContext);
  const safeBottom = tabBarHeight ? 0 : insets.bottom;
  const bottom = bottomOffset + safeBottom + heightPercentage(2);
  const styles = useMemo(
    () => createStyles(Colors, isRTL, bottom),
    [isRTL, bottom],
  );

  const hideProgress = useRef(new Animated.Value(0)).current;
  const bounceY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(hideProgress, {
      toValue: hidden ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [hidden, hideProgress]);

  useEffect(() => {
    const bounceLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceY, {
          toValue: -10,
          duration: 260,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(bounceY, {
          toValue: 0,
          duration: 260,
          easing: Easing.bounce,
          useNativeDriver: true,
        }),
        Animated.timing(bounceY, {
          toValue: -6,
          duration: 180,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(bounceY, {
          toValue: 0,
          duration: 180,
          easing: Easing.bounce,
          useNativeDriver: true,
        }),
        Animated.delay(1400),
      ]),
    );

    bounceLoop.start();
    return () => bounceLoop.stop();
  }, [bounceY]);

  const hideStyle = {
    opacity: hideProgress.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 0],
    }),
    transform: [
      {
        translateY: hideProgress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, bubbleSize + bottom],
        }),
      },
    ],
  };

  const bounceStyle = {
    transform: [{translateY: bounceY}],
  };

  const openChat = async () => {
    if (Platform.OS === 'android') {
      try {
        const permission = PermissionsAndroid.PERMISSIONS.RECORD_AUDIO;
        const isGranted = await PermissionsAndroid.check(permission);

        if (!isGranted) {
          await PermissionsAndroid.request(permission, {
            title: 'Microphone Permission',
            message: 'Microphone access is required to send voice messages.',
            buttonPositive: 'Allow',
            buttonNegative: 'Cancel',
          });
        }
      } catch (error) {
        devLog('Failed to request microphone permission:', error);
      }
    }

    navigate(Routes.Chatbot);
  };

  return (
    <Animated.View
      style={[styles.container, hideStyle]}
      pointerEvents={hidden ? 'none' : 'box-none'}>
      <Animated.View style={bounceStyle}>
        <TouchableOpacity
          style={styles.button}
          onPress={openChat}
          accessibilityRole="button"
          accessibilityLabel="Open AI chat"
          activeOpacity={0.85}>
          <AiChatIcon
            size={bubbleSize * 0.62}
            color={Colors.white}
            cutoutColor={Colors.primary}
          />
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
};

export default ChatWidget;
