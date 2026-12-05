import React, { useEffect, useMemo, useState } from 'react';
import { createStyles } from '@/shared/components/SendCodeStep/SendCodeStep.styles';
import {
  FunctionWithParamsType,
  FunctionType,
} from '@/shared/types/common';
import { useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { View } from 'react-native';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { CustomColumnView, PrimaryButton } from '@/shared/ui';
import VerificationCard from '@/shared/components/VerificationCard/VerificationCard';
import { IconRoutes } from '@/assets/SVGs/IconMapper';
import useColors from '@/shared/hooks/useColors';
import { devLog } from '@/shared/utils/logger';

type Props = {
  onSubmit: FunctionWithParamsType;
  stepBack: FunctionType;
  userInfo: any;
  form?: any;
  showSecondaryButtonForForm?: boolean;
  formContainerStyle?: any;
  stopScrolling?: any;
  setHeaderName?: any;
  mainContainerStyle?: any;
  hideTitle?: boolean;
  hideEmail?: boolean;
  hidePhoneNumber?: boolean;
};

const SendCodeStep = (props: Props) => {
  // #Global Loader For Send Code
  const isSending = useSelector(
    (state: SystemReducerStatesType) => state.Auth.isSendingOTP,
  );

  const obscurePhone = (phoneNumber: any) => {
    if (!!phoneNumber && phoneNumber.length > 0) {
      return `${new Array(phoneNumber.length - 1).join('*')}${
        phoneNumber[phoneNumber.length - 2]
      }${phoneNumber[phoneNumber.length - 1]}`;
    }
    return '';
  };

  const obscureEmail = (email: string) => {
    devLog(email, 'Email obscure!');

    if (!!email && email.length > 0) {
      const [name, domain] = email.split('@');
      // // console.log(name , 'OBSC');

      if (name.length === 1) {
        return `*@${domain}`;
      } else if (name.length === 2) {
        return `${name[0]}*@${domain}`;
      }
      return `${name[0]}${new Array(name.length - 1).join('*')}${
        name[name.length - 1]
      }@${domain}`;
    }
    return '';
  };

  function onSubmitForm() {
    props.onSubmit(verificationMethodObj[verificationMethod].key);
  }

  useEffect(() => {
    props.setHeaderName && props.setHeaderName('headerConfg3');
  }, []);

  const [verificationMethod, setVerificationMethod] = useState<any>(0);

  let verificationMethodObj: any = {
    2: {
      key: 2,
      value: props.userInfo?.encodedEmail,
      preValueText: 'Email',
      customValueLabel: obscureEmail(props.userInfo?.encodedEmail),
    },
    1: {
      key: 1,
      preValueText: 'Mobile Number',
      value: props.userInfo?.encodedPhoneNumber,
      customValueLabel: obscurePhone(props.userInfo?.encodedPhoneNumber),
    },
  };

  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <View style={[styles.mainContainer, props.mainContainerStyle]}>
      {!props.hideTitle && (
        <CustomColumnView style={styles.headerContainer}>
          <TranslatedText style={styles.mainHeaderText}>
            OTP Verification
          </TranslatedText>
          <TranslatedText style={styles.headerText}>
            Please selected your preferred Verification method
          </TranslatedText>
        </CustomColumnView>
      )}

      <CustomColumnView style={styles.formContainer}>
        {!props.hidePhoneNumber && (
          <VerificationCard
            select={
              verificationMethodObj[1].key ===
              verificationMethodObj[verificationMethod]?.key
            }
            icon={IconRoutes.PhoneIcon}
            text={verificationMethodObj[1].customValueLabel}
            onPress={() => {
              setVerificationMethod(1);
              devLog(verificationMethodObj[1], '@@@@@@@@@@@@@@@');
            }}
            header={verificationMethodObj[1].preValueText}
          />
        )}

        {!props.hideEmail && (
          <VerificationCard
            select={
              verificationMethodObj[2].key ===
              verificationMethodObj[verificationMethod]?.key
            }
            icon={IconRoutes.EmailIcon}
            text={verificationMethodObj[2].customValueLabel}
            onPress={() => {
              setVerificationMethod(2);
              devLog(verificationMethodObj[2], '@@@@@@@@@@@@@@@');
            }}
            header={verificationMethodObj[2].preValueText}
          />
        )}
      </CustomColumnView>

      <CustomColumnView style={styles.buttonContainer}>
        <PrimaryButton
          onPress={onSubmitForm}
          name={'Continue'}
          style={styles.button}
          disabled={verificationMethod === 0}
          loading={isSending}
        />
      </CustomColumnView>
    </View>
  );
};

export default SendCodeStep;
