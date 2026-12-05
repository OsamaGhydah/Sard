import React from 'react';
import { View, Pressable } from 'react-native';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import PlusIcon from '@/assets/SVGs/PlusIcon';
import MinusIcon from '@/assets/SVGs/MinusIcon';
import CustomText from '@/shared/ui/CustomText/CustomText';
import { Colors } from '@/shared/theme/colors';
import styles from '@/shared/ui/Counter/Counter.styles';
import ArrowLeft from '@/assets/SVGs/ArrowLeft';
import ArrowRight from '@/assets/SVGs/ArrowRight';

export type CounterProps = {
  values: (string | number)[]; // any array of displayable values
  currentIndex: number;
  onChange: (index: number) => void; // returns new index
  buttonContainerWidth?: object;
  buttonContainerHeight?: object;
  textColor?: string;
  RbuttonContainerStyle?: object;
  LbuttonContainerStyle?: object;
  inputContainerStyle?: object;
  RbuttonTextColor?: string;
  LbuttonTextColor?: string;
  useArrowIcons?: boolean; // optional prop to use arrow icons instead of plus/minus
};

const Counter = ({
  values,
  currentIndex,
  onChange,
  buttonContainerWidth,
  buttonContainerHeight,
  textColor,
  RbuttonContainerStyle,
  LbuttonContainerStyle,
  RbuttonTextColor,
  LbuttonTextColor,
  inputContainerStyle,
  useArrowIcons = false,
}: CounterProps) => {
  const handleIncrease = () => {
    if (currentIndex < values.length - 1) {
      onChange(currentIndex + 1);
    }
  };

  const handleDecrease = () => {
    if (currentIndex > 0) {
      onChange(currentIndex - 1);
    }
  };



  return (
    <View style={[styles.buttonContainer, buttonContainerWidth]}>
      <Pressable
        onPress={handleDecrease}
        style={[
          styles.buttonRight,
          buttonContainerHeight,
          RbuttonContainerStyle,
        ]}
      >
        {useArrowIcons ? (
          <ArrowLeft
            size={wp(1.7) + hp(1.7)}
            color={LbuttonTextColor ? LbuttonTextColor : Colors.ternary}
            style={styles.text}
          />
        ) : (
          <MinusIcon
            size={wp(1.7) + hp(1.7)}
            color={LbuttonTextColor ? LbuttonTextColor : Colors.ternary}
            style={styles.text}
          />
        )}
      </Pressable>

      <View style={[styles.input, buttonContainerHeight, inputContainerStyle]}>
        <CustomText style={[styles.textInput, { color: textColor }]}>
          {values[currentIndex]?.toString() ?? ''}
        </CustomText>
      </View>

      <Pressable
        onPress={handleIncrease}
        style={[
          styles.buttonLeft,
          buttonContainerHeight,
          LbuttonContainerStyle,
        ]}
      >
        {useArrowIcons ? (
          <ArrowRight
            size={wp(1.7) + hp(1.7)}
            color={RbuttonTextColor ? RbuttonTextColor : Colors.ternary}
            style={styles.text}
          />
        ) : (
          <PlusIcon
            size={wp(1.7) + hp(1.7)}
            color={RbuttonTextColor ? RbuttonTextColor : Colors.ternary}
            style={styles.text}
          />
        )}
      </Pressable>
    </View>
  );
};

export default Counter;
