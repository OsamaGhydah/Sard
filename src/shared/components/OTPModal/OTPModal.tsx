import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { headerSize, textSize } from '@/shared/theme/globalStyles';
import {
  heightPercentage,
  heightPercentage as hp,
  widthPercentage as wp,
} from '@/shared/utils/dimensions';
import { openSnackBar } from '@/shared/utils/helpers';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import SendCodeStep from '@/shared/components/SendCodeStep/SendCodeStep';
import VerifyCodeStep from '@/shared/components/VerifyCodeStep/VerifyCodeStep';
import { FunctionWithParamsType } from '@/shared/types/common';
import { CustomRowView } from '@/shared/ui';
import XIcon from '@/assets/SVGs/XIcon';
import { sendCode, verifyCode } from '@/shared/api/account.api';
import { useDispatch } from 'react-redux';
import { devLog } from '@/shared/utils/logger';
import {
  setSendingOff,
  setSendingOn,
  setVerifyingOff,
  setVerifyingOn,
} from '@/shared/store/actions/AuthActions';

export type OtpModalProps = {
  visible: boolean;
  title?: string;
  initialValues?: {
    username: string;
    email: string;
    phoneNumber: string;
  }; // expect encodedEmail / encodedPhoneNumber if using default API
  initialProviderType?: any;
  onVerify: (payload: {
    values: any;
    providerType: any;
    code: string;
  }) => void | Promise<void>;
  onCancel: FunctionWithParamsType;

  // Optional API overrides
  onSendCode?: (providerType: any, values: any) => Promise<void> | void;
  onResendCode?: (providerType: any, values: any) => Promise<void> | void;

  autoCloseOnVerify?: boolean; // default true

  porpuse: string;
  hideEmail?: boolean;
  hidePhoneNumber?: boolean;

  // Two-factor login: verifies with this instead of Account/VerifyCode.
  twoFactorAuthenticationFunction?: (payload: {
    Code: string;
    Username: string;
    Purpose: string;
    Provider: any;
  }) => Promise<void> | void;
  // Passed to SendCode so the backend checks the user exists.
  validateUser?: boolean;
};

const OtpModal: React.FC<OtpModalProps> = ({
  visible,
  title = 'Verify your identity',
  initialValues,
  initialProviderType,
  onVerify,
  onCancel,
  onSendCode,
  onResendCode,
  autoCloseOnVerify = true,
  porpuse,
  hideEmail = false,
  hidePhoneNumber = false,
  twoFactorAuthenticationFunction,
  validateUser = false,
}) => {
  const dispatch = useDispatch();
  const [step, setStep] = useState<1 | 2>(1);
  const [providerType, setProviderType] = useState<any>(initialProviderType);
  const [values, setValues] = useState<any>(initialValues);

  // Reset state when closing
  useEffect(() => {
    if (!visible) {
      setStep(1);
      setProviderType(initialProviderType);
    }
    setValues(initialValues);
    devLog(initialValues, 'Initial ... ? ');
  }, [visible, initialProviderType, initialValues]);

  // Android back button -> close modal
  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      devLog('Hardware Subsc...');
      onCancel();
      return true;
    });
    return () => sub.remove();
  }, [visible, onCancel]);

  const handleSendCode = useCallback(
    async (pType: any, vls: any) => {
      // setStep(2);
      // return;
      // console.log(vls, 'Values');
      // #S
      devLog(porpuse, 'Porpose of send ! ....');

      try {
        setProviderType(pType);
        if (onSendCode) {
          //   await onSendCode(pType, vls);
          devLog('OnSend Called');
        } else {
          devLog('Else On send');
          dispatch(setSendingOn());

          const userInfo = {
            mobileNo: initialValues?.phoneNumber,
            userName: initialValues?.username,
            email: initialValues?.email,
          };
          await sendCode(
            pType,
            userInfo,
            initialValues?.username || 'username_not_sent!!',
            porpuse || 'Porpuse not send!!',
            validateUser,
          );
        }
        dispatch(setSendingOff());
        setStep(2);
      } catch (err) {
        dispatch(setSendingOff());

        devLog(err, 'Err Send code');
        openSnackBar('Something went wrong while sending the code', false);
      }
      // #E
    },
    [onSendCode, initialValues, porpuse, validateUser],
  );

  const handleResend = useCallback(async () => {
    try {
      if (onResendCode) {
        await onResendCode(providerType, values);
      } else {
        const userInfo = {
          mobileNo: initialValues?.phoneNumber,
          userName: initialValues?.username,
          email: initialValues?.email,
        };
        dispatch(setSendingOn());
        await sendCode(
          providerType,
          userInfo,
          initialValues?.username || 'username_not_sent!!',
          porpuse || 'Porpuse not sent!!',
        );
      }
      dispatch(setSendingOff());
      // openSnackBar('Code resent', true);
    } catch {
      dispatch(setSendingOff());
      openSnackBar('Could not resend the code', false);
    }
  }, [onResendCode, providerType, values]);

  const handleVerify = useCallback(
    async (code: string) => {
      // await onVerify({ values, providerType, code });
      devLog(code);

      // #S
      try {
        dispatch(setVerifyingOn());
        const verifyPayload = {
          Code: code,
          Username: initialValues?.username || 'username_not_sent!!',
          Purpose: porpuse || 'Porpuse not sent!!',
          Provider: providerType,
        };
        if (twoFactorAuthenticationFunction) {
          await twoFactorAuthenticationFunction(verifyPayload);
        } else {
          await verifyCode(verifyPayload);
        }
        dispatch(setVerifyingOff());
        await onVerify({ values, providerType, code });
        if (autoCloseOnVerify) {
          devLog('Auto Verify');
          onCancel(true);
        }
      } catch (err) {
        dispatch(setVerifyingOff());
        devLog(err, 'Err Message ? ... Verify OTP');
        openSnackBar('Invalid or expired code. Please try again.', false);
      }
      // #
    },
    [
      onVerify,
      autoCloseOnVerify,
      onCancel,
      values,
      providerType,
      initialValues?.username,
      porpuse,
      twoFactorAuthenticationFunction,
    ],
  );

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={() => {
        devLog('On Request Close ....');
        onCancel();
      }}
    >
      {/* Backdrop */}
      <Pressable
        style={styles.backdrop}
        onPress={() => {
          devLog('Back drop pressed');
        }}
      />

      {/* Centered card; KeyboardAvoiding so inputs stay visible */}
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={styles.centerWrap}
      >
        <View style={styles.card}>
          <CustomRowView style={{ justifyContent: 'space-between' }}>
            <TranslatedText style={styles.title}>{title}</TranslatedText>
            <TouchableOpacity onPress={onCancel}>
              <XIcon size={textSize * 1.5} color={Colors.primary} />
            </TouchableOpacity>
          </CustomRowView>

          <View style={styles.body}>
            {step === 1 ? (
              <SendCodeStep
                hideTitle
                mainContainerStyle={{
                  minHeight: heightPercentage(50),
                }}
                showSecondaryButtonForForm
                stepBack={() => {
                  // console.log('Back');
                  devLog('Step Back ');
                  onCancel();
                }}
                stopScrolling
                onSubmit={handleSendCode}
                userInfo={{
                  ...values,
                  encodedEmail: values?.email,
                  encodedPhoneNumber: values?.phoneNumber,
                }}
                hideEmail={hideEmail}
                hidePhoneNumber={hidePhoneNumber}
              />
            ) : (
              <VerifyCodeStep
                formContainerStyle={{
                  marginTop: heightPercentage(5),
                }}
                onSubmit={handleVerify}
                stepBack={() => setStep(1)}
                resendCode={handleResend}
              />
            )}
          </View>

          {/* <CustomRowView style={styles.footer}>
            <PrimaryButton
              onPress={onCancel}
              name="Close"
              style={styles.closeBtn}
              textStyle={{ fontSize: textSize * 0.8, color: Colors.white }}
            />
          </CustomRowView> */}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  centerWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: wp(4),
    paddingVertical: hp(2),
  },
  card: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: Colors.white,
    borderRadius: 16,
    paddingTop: hp(2),
    paddingHorizontal: wp(4),
    // Shadow (iOS)
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    // Shadow (Android)
    elevation: 8,
  },
  title: {
    fontSize: headerSize,
    fontWeight: '700',
    color: Colors.black,
    // marginBottom: hp(1.5),
    width: '50%',
  },
  body: {
    // adaptive height so the modal never overflows on small screens
    minHeight: hp(36),
    maxHeight: hp(45),
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: hp(2),
    paddingTop: hp(1.2),
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.08)',
  },
  closeBtn: {
    backgroundColor: Colors.secondary,
    height: hp(5),
    paddingHorizontal: wp(4),
    alignSelf: 'flex-end',
    borderRadius: 10,
  },
});

export default OtpModal;
