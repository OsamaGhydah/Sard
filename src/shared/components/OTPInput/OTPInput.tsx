import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import {
  edgeRadious,
  insideMargin,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import {
  widthPercentage as wp,
  heightPercentage as hp,
} from '@/shared/utils/dimensions';
import { openSnackBar } from '@/shared/utils/helpers';
import { useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { FunctionWithParamsType } from '@/shared/types/common';
import { CustomColumnView, CustomRowView, PrimaryButton } from '@/shared/ui';
import { Colors } from '@/shared/theme/colors';
import { devLog } from '@/shared/utils/logger';

export enum KeyBoardTypes {
  default = 'default',
  email = 'email-address',
  numeric = 'numeric',
  phone = 'phone-pad',
  url = 'url',
  number = 'number-pad',
  unset = 'unset',
}

type PropsType = {
  // setOTPValue?: FunctionWithParamsType;
  onVerify: FunctionWithParamsType; // For Handle Calling API
  onBack?: FunctionWithParamsType; //  Handle back login if exist
  hideBackBtn?: boolean;
  verifyBtnStyle?: any;
  backBtnStyle?: any;
  isVerify?: boolean;
  buttonsContainerStyle?: any;
  inputContainerStyle?: any;
  buttonStyle?: any;
  resendChildren?: any;
  // Number of Digits << Not Completed yet ,
};

export const OTPInput = ({
  onVerify,
  onBack,
  hideBackBtn,
  buttonsContainerStyle = {},
  buttonStyle = {},
  inputContainerStyle = {},
  resendChildren,
}: PropsType) => {
  const isRTLStore: any = useSelector(
    (state: SystemReducerStatesType) => state.Language.isRTL,
  );

  const isVerify = useSelector(
    (state: SystemReducerStatesType) => state.Auth.isVerifying,
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 300); // Small delay to wait for layout
    return () => clearTimeout(timeout);
  }, []);

  const [otp, setOtp] = useState<string[]>(Array(6).fill(''));
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const handleChange = (value: string, index: number) => {
    const newOtp = [...otp];

    // If the pasted value length is more than one, handle the paste
    if (value.length > 1) {
      const pastedValues = value.slice(0, 6).split('');
      for (let i = 0; i < pastedValues.length; i++) {
        if (index + i < 6) {
          newOtp[index + i] = pastedValues[i];
        }
      }
      setOtp(newOtp);
      // setOTPValue(newOtp);
      inputRefs.current[index]?.blur();
      //    --- --- Paste Case 1233
      return;
    }
    newOtp[index] = value.slice(-1); // Take only the last character
    setOtp(newOtp);
    // setOTPValue(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    } else if (index === 5) {
      // Optionally dismiss keyboard when last input is filled
      inputRefs.current[index]?.blur();
    }
  };

  // const handleChange = (value: string, index: number) => {
  //   const cleanValue = value.replace(/\D/g, ''); // keep only digits

  //   if (cleanValue.length === 6) {
  //     // Auto-filled or pasted full OTP
  //     autoFillOTP(cleanValue);
  //     return;
  //   }

  //   const newOtp = [...otp];
  //   newOtp[index] = cleanValue.slice(-1);
  //   setOtp(newOtp);
  //   setOTPValue(newOtp);

  //   if (cleanValue && index < 5) {
  //     inputRefs.current[index + 1]?.focus();
  //   } else if (index === 5) {
  //     inputRefs.current[index]?.blur();
  //   }
  // };

  const autoFillOTP = (code: string) => {
    if (code.length === 6) {
      const chars = code.split('');
      setOtp(chars);
      // setOTPValue(chars);
      inputRefs.current.forEach(input => input?.blur());
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && otp[index] === '') {
      if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.nativeEvent.key === 'Backspace') {
      const newOtp = [...otp];
      newOtp[index] = '';
      setOtp(newOtp);
      // setOTPValue(newOtp);
    }
  };

  const handleFocus = (index: number) => {
    const newOtp = [...otp];
    newOtp[index] = ''; // Clear the value on focus
    setOtp(newOtp);
    // setOTPValue(newOtp);
  };

  const validateAndVerify = () => {
    if (!otp?.length) return;
    const insertedValue = otp.filter((el: any) => el != '');
    if (insertedValue?.length == 6) {
      // Send To Parent .
      const otpCode = insertedValue.join('');
      onVerify(otpCode);
      return;
    }
    openSnackBar('OTP CODE REQUIRED ', false, true);
    devLog('entered otp is :', otp);
  };
  return (
    <>
      {/* <Text style={styles.titleStyle}>
        Please Enter the code we sent to your mobile
      </Text> */}
      <CustomColumnView>
        <View style={[styles.containerStyle, inputContainerStyle]}>
          {Array.from({ length: 6 }).map((_, i) => (
            <TextInput
              key={i}
              ref={(el: any) => (inputRefs.current[i] = el)}
              style={styles.textInputStyle}
              keyboardType={KeyBoardTypes.number}
              maxLength={6} // Set to 6 to handle paste of entire OTP
              value={otp[i]}
              onChangeText={value => handleChange(value, i)}
              onKeyPress={e => handleKeyPress(e, i)}
              onFocus={() => handleFocus(i)}
              textContentType={i === 0 ? 'oneTimeCode' : 'none'}
              autoComplete={i === 0 ? 'sms-otp' : 'off'}
              importantForAutofill={i === 0 ? 'yes' : 'no'}
            />
          ))}
        </View>

        {resendChildren}

        {/* Action Contaier */}
        <CustomRowView
          isRTL={!isRTLStore}
          style={[{ ...styles.buttonContainer, ...buttonsContainerStyle }]}
        >
          <View style={styles.primaryButton}>
            <PrimaryButton
              style={[styles.button, buttonStyle]}
              onPress={validateAndVerify}
              textStyle={[styles.buttonText]}
              name={'verify_otp'}
              loading={isVerify}
            >
              {/* <LinearGradient
                colors={primaryGradient} // White to transparent gradient
                start={{x: 0.5, y: 0}}
                end={{x: 0.5, y: 1}}
                style={[
                  styles.button,
                  {
                    position: 'absolute',
                  },
                ]}
              /> */}
            </PrimaryButton>
          </View>

          {!hideBackBtn && onBack && (
            <View style={styles.primaryButton}>
              <PrimaryButton
                style={[
                  styles.button,
                  styles.backBtnStyle,
                  buttonStyle,
                  {
                    backgroundColor: Colors.white,
                    borderWidth: wp(0.3),
                    borderColor: Colors.primary,
                  },
                ]}
                onPress={() => {
                  onBack();
                }}
                textStyle={[styles.backBtnText, { color: Colors.darkPrimary }]}
                name={'back_otp'}
              ></PrimaryButton>
            </View>
          )}

          {/*  */}
        </CustomRowView>
        {/* Action Container */}
      </CustomColumnView>
    </>
  );
};

const styles = StyleSheet.create({
  textInputStyle: {
    height: hp(5),
    width: wp(10),
    borderColor: Colors.primary,
    borderWidth: 0.5,
    borderRadius: edgeRadious,
    fontSize: textSize,
    textAlign: 'center',
    margin: insideMargin,
    // elevation: 2, // Add a subtle shadow
    // backgroundColor: Colors.white,
  },
  containerStyle: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: outsideMargin,
    padding: mainpadding,
    // backgroundColor: '#F8F8F8',
    borderRadius: hp(0.5) + wp(0.5),
    // shadowColor: '#000',
    // shadowOffset: {width: 0, height: 2},
    // shadowOpacity: 0.1,
    // shadowRadius: 8,
    width: '100%',
  },
  buttonContainer: {
    height: hp(10),
    justifyContent: 'space-evenly',
    alignItems: 'center',
    width: '100%',
    flex: 0.3,
    marginVertical: insideMargin,
    marginTop: outsideMargin,
  },
  primaryButton: {
    flex: 0.4,
    width: wp(100),
  },
  button: {
    marginHorizontal: mainpadding,
    width: wp(37),
    height: hp(5),
    borderRadius: hp(0.5) + wp(0.5),
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: Colors.white,
    fontSize: textSize,
  },
  backBtnStyle: {
    borderWidth: wp(0.4),
    borderColor: Colors.lightSecondary,
    backgroundColor: Colors.white,
  },
  backBtnText: {
    color: Colors.lightSecondary,
  },
});
