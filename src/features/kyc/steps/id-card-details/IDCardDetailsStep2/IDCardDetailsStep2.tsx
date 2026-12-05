import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { CustomRowView, PrimaryButton } from '@/shared/ui';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { Colors } from '@/shared/theme/colors';
import { createStyles } from '@/features/kyc/steps/id-card-details/IDCardDetailsStep2/IDCardDetailsStep2.styles';
import DynamicFormBuilder from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder';
import { openSnackBar } from '@/shared/utils/helpers';
import {
  mainpadding,
  outsideMargin,
} from '@/shared/theme/globalStyles';
import { StepProps } from '@/features/kyc/steps/id-card-details/IDCardDetailsStep2/IDCardDetailsStep2.types';
import { useIDCardDetails2 } from '@/features/kyc/steps/id-card-details/IDCardDetailsStep2/useIDCardDetailsStep2';

export default function IDCardDetailsStep2(props: StepProps) {
  const {
    formKey,
    formRef,
    formControls,
    onSubmit,
    onFormSubmit,
    extraFunctions,
    extraComponent
  } = useIDCardDetails2({ props });
  const styles = useMemo(() => createStyles(Colors), [Colors]);


  return (
    <CustomRowView
      style={{
        minHeight: heightPercentage(70),
        flexDirection: 'column',
        paddingBottom: outsideMargin * 2,
      }}
    >

      <DynamicFormBuilder
        formikRef={formRef}
        controlsFields={formControls}
        onSubmitPrimaryButton={onSubmit}
        submitBtnLabelPrimaryButton={'submit'}
        showSecondaryButton={false}
        stylePrimaryButton={{ display: 'none' }}
        formKey={formKey}
        useRowForm={true}
        extraFunctions={extraFunctions}
        extraComponent={extraComponent}
        mainContainer={styles.fieldMainContainer}

      />





      <PrimaryButton
        name="Continue"
        style={{
          width: '100%',
          paddingInline: mainpadding,
          marginVertical: outsideMargin,
          backgroundColor: '#1CB3F7',
          elevation: 0,
          shadowOpacity: 0,
          boxShadow: '0px 3px 10px 1px rgba(30, 159, 218, 0.58)',
        }}
        onPress={async () => {
          try {
            await onFormSubmit();
          } catch (error) {
            openSnackBar('Something went wrong!', false, true);
          }
        }}
      />


      <PrimaryButton
        name="Back"
        textStyle={{ color: 'black' }}
        style={{
          backgroundColor: 'white',
          width: '100%',
          paddingInline: mainpadding,
          borderWidth: widthPercentage(0.5),
          borderColor: '#E5E7EB',
          elevation: 0,
          shadowOpacity: 0,
        }}
        onPress={() => {
          props.setUserData({});
          props.backFunc();
        }}
      />


    </CustomRowView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
