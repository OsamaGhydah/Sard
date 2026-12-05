import {
  Modal,
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import VerifyCodeStep from '@/shared/components/VerifyCodeStep/VerifyCodeStep';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { Colors } from '@/shared/theme/colors';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { outsideMargin } from '@/shared/theme/globalStyles';
import ShieldCheckIcon from '@/assets/SVGs/ShieldCheckIcon';
import { createStyles } from '@/shared/components/FullScreenOTPModal/FullScreenOTPModal.styles';
import { openSnackBar } from '@/shared/utils/helpers';
import {
  setSendingOff,
  setSendingOn,
  setVerifyingOff,
  setVerifyingOn,
} from '@/shared/store/actions/AuthActions';
import { sendCode, verifyCode } from '@/shared/api/account.api';
import { useDispatch } from 'react-redux';

interface OtpProps {
  visible: boolean;
  onCancel: () => void;
  onSubmit: () => void;
  otpMethod: 'mobile' | 'email';
  phoneNumber: string;
  email: string;
  username: string;
  purpose: string;
  autoCloseOnVerify?: boolean;
  initialProviderType: string | number;
}

const FullScreenOTPModal = (props: OtpProps) => {
  const styles = useMemo(() => createStyles(Colors), []);

  const dispatch: any = useDispatch();

  let lastTowDigitsMobileNo = '';
  let middleDigitsMobileNo = '';
  let encodedEmail = '';

  if (props.phoneNumber) {
    lastTowDigitsMobileNo = props.phoneNumber.slice(-2);
    middleDigitsMobileNo = props.phoneNumber.slice(0, -2).replace(/\d/g, '*');
  }

  if (props.email) {
    const array = props.email.split('@');
    const middleDigits = array[0].slice(1, -1).replace(/./g, '*');
    const lastDigit = array[0].slice(-1);
    const firstDigit = array[0][0];
    const last = array[1];

    encodedEmail = firstDigit + middleDigits + lastDigit + '@' + last;
  }

  const [providerType, setProviderType] = useState<any>(
    props.initialProviderType,
  );

  const handleSendCode = useCallback(
    async (pType: any) => {
      try {
        setProviderType(pType);
        dispatch(setSendingOn());

        const userInfo = {
          mobileNo: props.phoneNumber,
          userName: props.username,
          email: props.email,
        };

        await sendCode(
          pType,
          userInfo,
          props?.username || 'username_not_sent!!',
          props?.purpose || 'Purpose not sent!!',
        );

        dispatch(setSendingOff());
      } catch (err) {
        dispatch(setSendingOff());
        openSnackBar('Something went wrong while sending the code', false);
      }
    },
    [props.email, props.phoneNumber],
  );

  const handleResend = useCallback(async () => {
    try {
      const userInfo = {
        mobileNo: props?.phoneNumber,
        userName: props?.username,
        email: props?.email,
      };

      dispatch(setSendingOn());

      await sendCode(
        providerType,
        userInfo,
        props?.username || 'username_not_sent!!',
        props?.purpose || 'Purpose not sent!!',
      );

      dispatch(setSendingOff());
    } catch {
      dispatch(setSendingOff());
      openSnackBar('Could not resend the code', false);
    }
  }, [providerType, props.email, props.phoneNumber]);

  const handleVerify = useCallback(
    async (code: string) => {
      try {
        dispatch(setVerifyingOn());

        await verifyCode({
          Code: code,
          Username: props?.username || 'username_not_sent!!',
          Purpose: props?.purpose || 'Purpose not sent!!',
          Provider: providerType,
        });

        dispatch(setVerifyingOff());

        await props.onSubmit();

        if (props.autoCloseOnVerify) {
          props.onCancel();
        }
      } catch (err) {
        dispatch(setVerifyingOff());
        openSnackBar('Invalid or expired code. Please try again.', false);
      }
    },
    [
      props.onSubmit,
      props.autoCloseOnVerify,
      props.onCancel,
      providerType,
    ],
  );

  useEffect(() => {
    handleSendCode(props.initialProviderType);
  }, []);

  return (
    <Modal visible={props.visible} animationType="fade" transparent>
      
      {/* Overlay */}
      <View style={styles.overlay}>

        <View style={styles.fullScreen}>
          <KeyboardAvoidingView
            behavior={Platform.select({ ios: 'padding', android: undefined })}
            style={styles.centerWrap}
          >
            <View style={styles.iconContainer}>
              <ShieldCheckIcon size={widthPercentage(10)} color="#029BC5" />
            </View>

            <View style={styles.card}>
              <View style={styles.otpTextContainer}>
                <TranslatedText style={styles.title}>
                  Verify OTP
                </TranslatedText>

                <TranslatedText style={styles.sendText}>
                  We've sent a 6-digit code to
                </TranslatedText>

                <Text style={styles.methodValue}>
                  {props.otpMethod === 'mobile'
                    ? middleDigitsMobileNo + lastTowDigitsMobileNo
                    : encodedEmail}
                </Text>

                <TranslatedText style={styles.enterVerification}>
                  Enter Verification Code
                </TranslatedText>
              </View>

              <View style={styles.body}>
                <VerifyCodeStep
                  formContainerStyle={{
                    marginTop: 0,
                  }}
                  inputContainerStyle={{
                    marginBottom: -(outsideMargin * 4),
                  }}
                  resendContainerStyle={{
                    width: widthPercentage(100),
                  }}
                  resendTextStyle={{
                    color: '#000',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  buttonsContainerStyle={{
                    flexDirection: 'column',
                    flex: 0,
                    gap: heightPercentage(3),
                    marginTop: -outsideMargin,
                  }}
                  buttonStyle={{
                    width: widthPercentage(80),
                  }}
                  onSubmit={handleVerify}
                  resendCode={handleResend}
                  stepBack={props.onCancel}
                  resendChildren={true}
                />
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>

      </View>

    </Modal>
  );
};

export default FullScreenOTPModal;