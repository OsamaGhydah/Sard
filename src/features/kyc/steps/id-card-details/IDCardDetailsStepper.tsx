import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BaseStepProps } from '@/features/kyc/types';
import IDCardDetailsStep1 from '@/features/kyc/steps/id-card-details/IDCardDetailsStep1/IDCardDetailsStep1';
import IDCardDetailsStep2 from '@/features/kyc/steps/id-card-details/IDCardDetailsStep2/IDCardDetailsStep2';

interface StepProps extends BaseStepProps {
  backFunc: () => void;
  continueFunc: () => void;
  setStepDesciption?: (text: string) => void;
  setIsLoading: (isLoading: boolean) => void;
  fromMotor?: boolean;
}

export default function IDCardDetailsStepper(props: StepProps) {
  const [activeStep, setActiveStep] = useState(1);
  const [userData, setUserData] = useState<any>({});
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
          <IDCardDetailsStep1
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
          <IDCardDetailsStep2
            getDataMethod={getDataMethod}
            userData={userData}
            setUserData={setUserData}
            additionalDetails={props.additionalDetails}
            setAdditionalDetails={props.setAdditionalDetails}
            setIsLoading={props.setIsLoading}
            continueFunc={() => props.continueFunc()}
            backFunc={backFunc}
            setStepDesciption={props.setStepDesciption}
            fromMotor={props.fromMotor}
          />
        );

      // case 3:
      // return (
      //   <IDCardDetailsStep3
      //     getDataMethod={getDataMethod}
      //     userData={userData}
      //     setUserData={setUserData}
      //     additionalDetails={props.additionalDetails}
      //     setAdditionalDetails={props.setAdditionalDetails}
      //     setIsLoading={props.setIsLoading}
      //     continueFunc={() => {
      //       props.continueFunc();
      //     }}
      //     backFunc={backFunc}
      //     setStepDesciption={props.setStepDesciption}
      //     editVehicleDetails={() => setActiveStep(2)}
      //   />
      // );
      default:
        return null;
    }
  };

  return <View style={styles.container}>{renderStep()}</View>;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
