import React, { useEffect } from 'react';
import { View } from 'react-native';
import { PrimaryButton } from '@/shared/ui';
import { mainpadding, outsideMargin } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import OTPRadioButton from '@/shared/ui/OTPRadioButton/OTPRadioButton';
import FullScreenOTPModal from '@/shared/components/FullScreenOTPModal/FullScreenOTPModal';
import DynamicFormBuilder from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder';
import { OtpPurpose } from '@/shared/constants/OtpPurposeEnum';
import { MedicalStepProps } from '@/features/medical-mednet/types';
import { useMedicalContactInformationStep } from '@/features/medical-mednet/steps/contact-information/useContactInformationStep';
import { sharedStyles } from '@/features/medical-mednet/shared.styles';

export default function ContactInformationStep(props: MedicalStepProps) {
  const {
    formKey,
    formikRef,
    formControls,
    onSubmit,
    onFormSubmit,
    showOTPModal,
    setShowOTPModal,
    completeEditing,
    otpMethod,
    setOtpMethod,
    countryCode,
    extraFunctions,
  } = useMedicalContactInformationStep({ props });

  useEffect(() => {
    props.setStepDesciption?.(
      'Enter your details to receive your insurance quote and OTP verification',
    );
  }, [props.setStepDesciption]);

  return (
    <View style={{ flex: 1, ...sharedStyles.mainBottomPadding }}>
      {showOTPModal && (
        <FullScreenOTPModal
          visible={showOTPModal}
          onCancel={() => setShowOTPModal(false)}
          onSubmit={completeEditing}
          otpMethod={otpMethod === 1 ? 'mobile' : 'email'}
          phoneNumber={
            formikRef.current?.values?.mobileNumber?.phoneValue ||
            formikRef.current?.values?.mobileNumber?.value ||
            ''
          }
          email={formikRef.current?.values?.email || ''}
          username={formikRef.current?.values?.fullName || 'User'}
          purpose={OtpPurpose.Medical_Mednet}
          initialProviderType={otpMethod}
        />
      )}

      <DynamicFormBuilder
        formikRef={formikRef}
        controlsFields={formControls}
        onSubmitPrimaryButton={onSubmit}
        submitBtnLabelPrimaryButton="Submit"
        showSecondaryButton={false}
        stylePrimaryButton={{ display: 'none' }}
        formKey={formKey}
        allInputContainerStyle={{ marginBottom: outsideMargin }}
        useHalfScreenModalForPhoneNumber={true}
        extraFunctions={extraFunctions}
      />

      <OTPRadioButton
        otpMethod={'mobile'}
        title="Mobile SMS"
        desc="Receive code via SMS"
        selected={otpMethod === 1}
        onPress={() => setOtpMethod(1)}
        disabled={countryCode !== 'JO'}
        disabledMsg="Only available for Jordanian Numbers"
      />

      <OTPRadioButton
        otpMethod={'email'}
        title="Email"
        desc="Receive code via email"
        selected={otpMethod === 2}
        onPress={() => setOtpMethod(2)}
      />

      <View
        style={{
          marginTop: outsideMargin,
          marginBottom: outsideMargin * 2,
          justifyContent: 'center',
          gap: heightPercentage(2),
        }}
      >
        <PrimaryButton
          name="Send OTP"
          style={{
            width: '100%',
            paddingHorizontal: mainpadding,
            backgroundColor: '#1CB3F7',
            elevation: 0,
            shadowOpacity: 0,
          }}
          onPress={onFormSubmit}
        />
        <PrimaryButton
          name="Back"
          textStyle={{ color: 'black' }}
          style={{
            backgroundColor: 'white',
            width: '100%',
            paddingHorizontal: mainpadding,
            borderWidth: widthPercentage(0.5),
            borderColor: '#E5E7EB',
            elevation: 0,
          }}
          onPress={props.backFunc}
        />
      </View>
    </View>
  );
}
