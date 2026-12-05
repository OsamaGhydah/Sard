import { View } from 'react-native';
import React, { useMemo } from 'react';
import GlobalStyles, { insideMargin } from '@/shared/theme/globalStyles';
import { createStyles } from '@/features/payment/components/FailedPayment/FailedPayment.styles';
import { FunctionType } from '@/shared/types/common';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import CircleXmark from '@/assets/SVGs/CircleXmark';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Card, SecondaryButton } from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';

type Props = {
  textButton: string;
  failMessage: string;
  subFailMessage: string;
  onBtnPress?: FunctionType;
};

const FaildPayment = (props: Props) => {
  const handlePress = () => {
    props?.onBtnPress && props?.onBtnPress();
  };



  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);
  return (
    <View style={[GlobalStyles.flexColumnCenter, { flex: 1 }]}>
      <View style={styles.formContainer}>
        <Card style={styles.CardContainer}>
          <View style={styles.iconContainer}>
            <CircleXmark size={hp(6) + wp(6)} color={Colors.danger} />
          </View>
          <View style={styles.textContainer}>
            <TranslatedText style={styles.text}>
              {/* Account password has been changed successfully! */}
              {props.failMessage}
            </TranslatedText>
          </View>
          <View style={{paddingHorizontal:insideMargin}}>
            <TranslatedText  style={{ fontSize: wp(1.2) + hp(1.2) }}>
              {/* Password changed */}
              {props.subFailMessage}
            </TranslatedText>
          </View>
          <View style={styles.buttonContainer}>
            <SecondaryButton
              textStyle={{ color: Colors.secondary }}
              btnContainerStyle={{
                borderRadius: 0,
                borderWidth: 0,
                width: '100%',
              }}
              text={props.textButton}
              onPress={handlePress}
            ></SecondaryButton>
          </View>
        </Card>
      </View>
    </View>
  );
};

export default FaildPayment;
