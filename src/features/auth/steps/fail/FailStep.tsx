import { View } from 'react-native';
import React, { useEffect, useMemo } from 'react';
import { FunctionType } from '@/shared/types/common';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';
import { PrimaryButton } from '@/shared/ui';
import { createStyles } from '@/features/auth/steps/fail/FailStep.styles';
import CircleXmark from '@/assets/SVGs/CircleXmark';


type Props = {
  textButton: string;
  failMessage: string;
  subFailMessage: string;
  onBtnPress?: FunctionType;
  setHeaderName?: any;
};

const FailStep = (props: Props) => {
  const handlePress = () => {
    props?.onBtnPress && props?.onBtnPress();
  };



  useEffect(() => {
    props.setHeaderName && props.setHeaderName('headerConfg4')
  }, [])


  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <View style={styles.mainContainer}>
      <View style={styles.formContainer}>
        <View style={styles.iconContainer}>
          <CircleXmark size={hp(6) + wp(6)} color={Colors.danger} />
        </View>
        <View style={styles.textContainer}>
          <TranslatedText style={styles.text}>
            {/* Account password has been changed successfully! */}
            {props.failMessage}
          </TranslatedText>
        </View>
        <View>
          <TranslatedText style={{ fontSize: wp(1.2) + hp(1.2) }}>
            {/* Password changed */}
            {props.subFailMessage}
          </TranslatedText>
        </View>
      </View>




      <View style={styles.buttonContainer}>
        <PrimaryButton
          onPress={handlePress}
          name={props.textButton}
          style={styles.button}
        />
      </View>
    </View>
  );
};

export default FailStep;
