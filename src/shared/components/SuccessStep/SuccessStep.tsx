import { View } from 'react-native';
import React, { useEffect, useMemo } from 'react';
import { createStyles } from '@/shared/components/SuccessStep/SuccessStep.styles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { PrimaryButton } from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';
import CircleCheckmarkIcon from '@/assets/SVGs/CircleCheckmarkIcon';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { widthPercentage as wp, heightPercentage as hp } from '@/shared/utils/dimensions';

const SuccessStep = (props:any) => {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  /** Animation values */
  const opacity = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    props?.setHeaderName?.('headerConfg4');

    // Fade-in
    opacity.value = withTiming(1, { duration: 300 });

    // Infinite bounce loop
    scale.value = withRepeat(
      withSequence(
        withTiming(1.15, { duration: 600 }),  // enlarge
        withTiming(0.9, { duration: 400 }),   // shrink
        withTiming(1, { duration: 400 })      // back to normal
      ),
      -1, // infinite loop
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const goToLogin = () => props?.stepBack();

  return (
    <View style={styles.mainContainer}>
      <View style={styles.formContainer}>
        <Animated.View style={[styles.iconContainer, animatedStyle]}>
          <CircleCheckmarkIcon size={hp(20) + wp(20)} color={'green'} />
        </Animated.View>

        <View style={styles.textContainer}>
          <TranslatedText style={styles.text}>
            {props.successMessage}
          </TranslatedText>
        </View>

        <View>
          <TranslatedText style={{ fontSize: wp(1.2) + hp(1.2) }}>
            {props.subSuccessMessage}
          </TranslatedText>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <PrimaryButton
          onPress={goToLogin}
          name={props.textButton}
          style={styles.button}
        />
      </View>
    </View>
  );
};

export default SuccessStep;
