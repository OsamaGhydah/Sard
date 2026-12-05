import React, { useEffect } from 'react';
import { View } from 'react-native';
import { PrimaryButton } from '@/shared/ui';
import { mainpadding, outsideMargin } from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import DynamicFormBuilder from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder';
import { usePersonalInfoFormStep } from '@/features/medical-mednet/steps/personal-info/PersonalInfoFormStep/usePersonalInfoFormStep';
import { PersonalInfoFormStepProps } from '@/features/medical-mednet/steps/personal-info/PersonalInfoFormStep/PersonalInfoFormStep.types';
import { sharedStyles } from '@/features/medical-mednet/shared.styles';

export default function PersonalInfoFormStep(props: PersonalInfoFormStepProps) {
  const { formKey, formikRef, formControls, onSubmit, isLoading } =
    usePersonalInfoFormStep({ props });

  useEffect(() => {
    props.setStepDesciption?.(
      'Please ensure the information extracted matches your ID.',
    );
  }, [props.setStepDesciption]);

  return (
    <View style={{ flex: 1 }}>
      <DynamicFormBuilder
        formikRef={formikRef}
        controlsFields={formControls}
        onSubmitPrimaryButton={onSubmit}
        submitBtnLabelPrimaryButton="Submit"
        showSecondaryButton={false}
        stylePrimaryButton={{ display: 'none' }}
        formKey={formKey}
        allInputContainerStyle={{ marginBottom: outsideMargin }}
      />

      <View style={{ marginTop: outsideMargin, gap: heightPercentage(2) }}>
        <PrimaryButton
          name="Continue"
          style={sharedStyles.primaryNextBtn}
          // loading={isLoading}
          disabled={isLoading}
          onPress={() => {
            if (isLoading) return;
            formikRef.current?.submitForm?.();
          }}
        />
        <PrimaryButton
          name="Back"
          disabled={isLoading}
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
