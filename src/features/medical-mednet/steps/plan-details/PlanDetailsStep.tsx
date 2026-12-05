import React, { useEffect } from 'react';
import { View } from 'react-native';
import { PrimaryButton } from '@/shared/ui';
import { outsideMargin } from '@/shared/theme/globalStyles';
import { heightPercentage } from '@/shared/utils/dimensions';
import DynamicFormBuilder from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder';
import { Colors } from '@/shared/theme/colors';
import { PlanDetailsStepProps } from '@/features/medical-mednet/steps/plan-details/PlanDetailsStep.types';
import { usePlanDetailsStep } from '@/features/medical-mednet/steps/plan-details/usePlanDetailsStep';
import { createStyles } from '@/features/medical-mednet/steps/plan-details/PlanDetailsStep.styles';
import { sharedStyles } from '@/features/medical-mednet/shared.styles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';

export default function PlanDetailsStep(props: PlanDetailsStepProps) {
  const {
    formKey,
    formikRef,
    formControls,
    extraComponent,
    extraFunctions,
    onFormSubmit,
    onSubmit,
  } = usePlanDetailsStep({ props });
  const styles = createStyles(Colors);

  useEffect(() => {
    props.setStepDesciption?.(
      'Fill in your plan details to start your issuance journey.',
    );
  }, [props.setStepDesciption]);

  return (
    <View style={[{flex: 1} , sharedStyles.mainBottomPadding]}>
      <View style={styles.coverageTitleContainer}>
        <TranslatedText style={styles.coverageTitle}>Coverage Type</TranslatedText>
      </View>

      <DynamicFormBuilder
        formikRef={formikRef}
        controlsFields={formControls}
        onSubmitPrimaryButton={onSubmit}
        submitBtnLabelPrimaryButton="Submit"
        showSecondaryButton={false}
        hidePrimaryButton={true}
        formKey={formKey}
        extraComponent={extraComponent}
        extraFunctions={extraFunctions}
        allInputContainerStyle={{ marginBottom: outsideMargin }}
      />

      <View style={{ marginTop: outsideMargin, gap: heightPercentage(2) }}>
        <PrimaryButton
          name="Continue"
          style={sharedStyles.primaryNextBtn}
          onPress={onFormSubmit}
        />
        <PrimaryButton
          name="Back"
          textStyle={sharedStyles.secondaryTxtStyle}
          style={sharedStyles.secondaryBtn}
          onPress={props.backFunc}
        />
      </View>
    </View>
  );
}
