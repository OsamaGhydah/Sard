import React from 'react';
import { StyleSheet, View } from 'react-native';
import { CustomRowView, PrimaryButton } from '@/shared/ui';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import DynamicFormBuilder from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder';
import { openSnackBar } from '@/shared/utils/helpers';
import {
  mainpadding,
  outsideMargin,
} from '@/shared/theme/globalStyles';
import { StepProps } from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep2/VehicleDetailsStep2.types';
import { useVehicleDetails2 } from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep2/useVehicleDetailsStep2';

export default function VehicleDetailsStep2(props: StepProps) {
  const {
    formKey,
    formRef,
    formControls,
    extraFunctions,
    extraComponent,
    onSubmit,
    onFormSubmit
  } = useVehicleDetails2({ props });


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
        extraFunctions={extraFunctions}
        extraComponent={extraComponent}
        // Fields start right under the step description instead of being
        // centred vertically in the step.
        formContainerStyle={styles.formTop}
        mainContainerStyle={styles.formTop}
        allInputContainerStyle={styles.formTop}
      />
      {/* Keeps the buttons at the bottom of the step. */}
      <View style={styles.container} />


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
          props.setIsLoading(true);
          try {
            onFormSubmit();
          } catch (error) {
            openSnackBar('Something went wrong!', false, true);
          } finally {
            props.setIsLoading(false);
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
  formTop: { flex: 0, justifyContent: 'flex-start' },
});
