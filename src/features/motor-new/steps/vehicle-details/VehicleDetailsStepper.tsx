import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BaseStepProps } from '@/features/motor-new/types';
import VehicleDetailsStep1 from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep1/VehicleDetailsStep1';
import VehicleDetailsStep2 from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep2/VehicleDetailsStep2';
import VehicleDetailsStep3 from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep3/VehicleDetailsStep3';

interface StepProps extends BaseStepProps {
  backFunc: () => void;
  continueFunc: () => void;
  setStepDesciption?: (text: string) => void;
  setIsLoading: (isLoading: boolean) => void;
}

export default function VehicleDetailsStepper(props: StepProps) {
  const [activeStep, setActiveStep] = useState(1);
  // Starts from the last submitted vehicle, so Back from Quick Pricing
  // (which remounts this stepper) keeps the entered values.
  const [userData, setUserData] = useState<any>(
    () => (props.additionalDetails as any)?.enteredVehicle ?? {},
  );
  const [getDataMethod, setGetDataMethod] = useState(1);

  const continueFunc = useCallback(() => {
    setActiveStep(prev => prev + 1);
  }, []);

  const backFunc = useCallback(() => {
    setActiveStep(1);
  }, []);

  const renderStep = () => {
    switch (activeStep) {
      case 1:
        return (
          <VehicleDetailsStep1
            continueFunc={continueFunc}
            backFunc={() => {
              props.backFunc();
            }}
            setStepDesciption={props.setStepDesciption}
            getDataMethod={getDataMethod}
            setGetDataMethod={setGetDataMethod}
            setIsLoading={props.setIsLoading}
            additionalDetails={props.additionalDetails}
            setAdditionalDetails={props.setAdditionalDetails}
            userData={userData}
            setUserData={setUserData}
          />
        );
      case 2:
        return (
          <VehicleDetailsStep2
            getDataMethod={getDataMethod}
            userData={userData}
            setUserData={setUserData}
            additionalDetails={props.additionalDetails}
            setAdditionalDetails={props.setAdditionalDetails}
            setIsLoading={props.setIsLoading}
            continueFunc={continueFunc}
            backFunc={backFunc}
            setStepDesciption={props.setStepDesciption}
          />
        );

      case 3:
        return (
          <VehicleDetailsStep3
            getDataMethod={getDataMethod}
            userData={userData}
            setUserData={setUserData}
            additionalDetails={props.additionalDetails}
            setAdditionalDetails={props.setAdditionalDetails}
            setIsLoading={props.setIsLoading}
            continueFunc={() => {
              props.continueFunc();
            }}
            backFunc={backFunc}
            setStepDesciption={props.setStepDesciption}
            editVehicleDetails={() => setActiveStep(2)}
            ProductId={props.ProductId}
          />
        );
      default:
        return null;
    }
  };

  return <View style={styles.container}>{renderStep()}</View>;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
