import { View, TouchableOpacity, Text } from 'react-native';
import React, { useEffect, useState } from 'react';
import styles from '@/shared/components/VerifyCodeStep/VerifyCodeStep.styles';
import { Colors } from '@/shared/theme/colors';
import {
  FunctionType,
  FunctionWithParamsType,
} from '@/shared/types/common';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { widthPercentage as wp } from '@/shared/utils/dimensions';
import { Countdown, CustomRowView } from '@/shared/ui';
import { OTPInput } from '@/shared/components/OTPInput/OTPInput';
import { useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';

type Props = {
  onSubmit: FunctionWithParamsType;
  stepBack?: FunctionType;
  resendCode: FunctionWithParamsType;
  submitDisabled?: boolean;
  form?: any;
  userInfo?: any;
  formContainerStyle?: any;
  resendContainerStyle?: any;
  resendTextStyle?: any;
  buttonsContainerStyle?: any;
  buttonStyle?: any;
  inputContainerStyle?: any;
  setHeaderName?: any;
  resendChildren?: boolean;
};

const VerifyCodeStep = (props: Props) => {
  const isVerify = useSelector(
    (state: SystemReducerStatesType) => state.Auth.isVerifying,
  );

  useEffect(() => {
    props.setHeaderName && props.setHeaderName('headerConfg3');
  }, []);

  const [showResendBtn, setShowResendBtn] = useState(false);

  const handleTimeOut = () => {
    setShowResendBtn(true);
  };

  const [time, setTime] = useState(120);

  const resetTimer = () => {
    setTime(120);
    setShowResendBtn(false);
  };

  const handleResend = () => {
    props.resendCode(props.form, props.userInfo);
    resetTimer();
  };

  function onSubmitForm(data: any) {
    props.onSubmit(data, props.form);
  }

  const goBack = () => {
    props?.stepBack && props?.stepBack();
  };

  const resendChild = () => (
    <View style={[styles.bottomContainer, props.resendContainerStyle]}>
      {!showResendBtn ? (
        <CustomRowView
          style={[
            styles.timerContainer,
            { alignItems: 'center', justifyContent: 'center' },
          ]}
        >
          <TranslatedText
            style={[{ color: Colors.primary, ...props.resendTextStyle }]}
          >
            Didnt receive your code?
          </TranslatedText>

          {/* simple spacing */}
          <Text style={{ width: wp(3) }} />

          <TranslatedText
            style={[{ color: Colors.primary, ...props.resendTextStyle }]}
          >
            You can resend after:
          </TranslatedText>

          <Text style={{ width: wp(1.5) }} />

          <Countdown
            initialValueinSeconds={time}
            onFinish={handleTimeOut}
            textStyle={{ color: Colors.primary }}
          />
        </CustomRowView>
      ) : (
        <TouchableOpacity onPress={handleResend} disabled={isVerify}>
          <TranslatedText style={[styles.ResendText, { textAlign: 'center' }]}>
            Didnt receive your code? Resend Code
          </TranslatedText>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={[styles.mainContainer, props.formContainerStyle]}>
      <OTPInput
        onVerify={onSubmitForm}
        onBack={goBack}
        hideBackBtn={props.stepBack ? false : true}
        buttonsContainerStyle={props.buttonsContainerStyle}
        buttonStyle={props.buttonStyle}
        inputContainerStyle={props.inputContainerStyle}
        resendChildren={props.resendChildren ? resendChild() : null}
      />
      {!props.resendChildren && resendChild()}
    </View>
  );
};

export default VerifyCodeStep;
