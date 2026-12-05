import React from 'react';
import { View, Pressable } from 'react-native';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import styles from '@/shared/ui/Button/Button.styles';
import { increases } from '@/shared/ui/Button/Button.service';
import { decreases } from '@/shared/ui/Button/Button.service';
import PlusIcon from '@/assets/SVGs/PlusIcon';
import MinusIcon from '@/assets/SVGs/MinusIcon';
import { Colors } from '@/shared/theme/colors';
import CustomText from '@/shared/ui/CustomText/CustomText';

export type PropsType = {
  onPress?: any;
  currentValue: number;
  buttonContainerWidth?: object;
  onClick?: any;
  buttonContainerHeight?: any;
  textColor?: any;
  RbuttonContainerStyle?: any;
  inputContainerStyle?: any;
  LbuttonContainerStyle?: any;
  RbuttonTextColor?: any;
  LbuttonTextColor?: any;
};

const Button = ({
  onPress,
  currentValue,
  buttonContainerWidth,
  onClick,
  buttonContainerHeight,
  textColor,
  RbuttonContainerStyle,
  inputContainerStyle,
  LbuttonContainerStyle,
  RbuttonTextColor,
  LbuttonTextColor,
}: PropsType) => {
  return (
    <>
      <View style={[styles.buttonContainer, buttonContainerWidth]}>
        <Pressable
          onPress={() => decreases(currentValue, onPress, onClick)}
          style={[
            styles.buttonRight,
            buttonContainerHeight,
            RbuttonContainerStyle,
          ]}>
          <MinusIcon
            size={wp(1.7) + hp(1.7)}
            color={LbuttonTextColor ? LbuttonTextColor : Colors.ternary}
            style={styles.text}
          />
        </Pressable>

        <View
          style={[styles.input, buttonContainerHeight, inputContainerStyle]}>
          <CustomText style={[styles.textInput, { color: textColor }]}>
            {(currentValue * 1).toString()}
          </CustomText>
        </View>

        <Pressable
          onPress={() => {
            increases(currentValue, onPress, onClick);
          }}
          style={[
            styles.buttonLeft,
            buttonContainerHeight,
            LbuttonContainerStyle,
          ]}>
          <PlusIcon
            size={wp(1.7) + hp(1.7)}
            color={RbuttonTextColor ? RbuttonTextColor : Colors.ternary}
            style={styles.text}
          />
        </Pressable>
      </View>
    </>
  );
};

export default Button;
