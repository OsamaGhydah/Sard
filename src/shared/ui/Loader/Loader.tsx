import { View, ActivityIndicator } from 'react-native';
import React, { useCallback, useEffect, useMemo } from 'react';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/ui/Loader/Loader.styles';
import { devLog } from '@/shared/utils/logger';
type Props = {
  loading: boolean;
  color?: string;
  height?: number;
  opacity?: number;
};
const RAIDUS = widthPercentage(100) * 0.5;

const Loader = (props: Props) => {
  // const translateY = useSharedValue(heightPercentage(0));
  // const rotateValue = useSharedValue(2.5);
  const opacityValue = useSharedValue(1); // البداية ظاهر

  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors, props.height), [Colors]);

  // const loadingView = useAnimatedStyle(() => {
  //   return {
  //     transform: [{
  //       translateY: translateY.value
  //     }]
  //   }
  // }, [])

  // useEffect(() => {
  //   translateY.value = withRepeat(withTiming(20, { duration: 500 }), -1, true)

  // }, [props.loading])

  // useEffect(() => {
  //   if (props.loading) {
  //     rotateValue.value = withRepeat(
  //       withTiming(1, {
  //         duration: 3000, // مدة كل لفة
  //       }),
  //       -1, // عدد غير محدود
  //       true // نعكس الاتجاه كل مرة
  //     );
  //   } else {
  //     rotateValue.value = 0;
  //   }
  // }, [props.loading]);

  // const fadeStyle = useAnimatedStyle(() => {
  //   return {
  //     transform: [
  //       {
  //         rotate: `${rotateValue.value * 360}deg`,
  //       }
  //     ],
  //   };
  // });

  useEffect(() => {
    if (props.loading) {
      opacityValue.value = withRepeat(
        withTiming(0, { duration: 1000 }),
        -1,
        true,
      );
    } else {
      opacityValue.value = withTiming(1, { duration: 300 });
    }
  }, [props.loading]);
  devLog(props.opacity, 'Opacity ..');

  const fadeStyle = useAnimatedStyle(() => {
    return {
      opacity: opacityValue.value,
    };
  });

  const renderLoaderCB = useCallback(() => {
    if (props.loading) {
      return (
        <View style={[styles.container]}>
          <ActivityIndicator
            size={heightPercentage(5) + widthPercentage(10)}
            color={props.color || Colors.primary}
          />

          {/* <Animated.View style={[styles.AghatiLogoContainer, fadeStyle]}>
            <Image
              style={[styles.AghatiLogoContainer, fadeStyle]}
              source={require('@/assets/images/CPT_Icon.png')}
            />
          </Animated.View> */}

          <View
            style={[
              !!props.opacity && { opacity: props.opacity },
              {
                backgroundColor: Colors.ternary,
                height: '100%',
                width: '100%',
                position: 'absolute',
              },
            ]}
          ></View>
        </View>
      );
    } else {
      return <></>;
    }
  }, [props.loading]);

  return <>{renderLoaderCB()}</>;
};

export default Loader;
