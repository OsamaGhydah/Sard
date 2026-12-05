import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { MedicalStepProps } from '@/features/medical-mednet/types';
import MethodSelectionStep from '@/features/medical-mednet/steps/personal-info/MethodSelectionStep/MethodSelectionStep';
import PersonalInfoFormStep from '@/features/medical-mednet/steps/personal-info/PersonalInfoFormStep/PersonalInfoFormStep';
import { heightPercentage } from '@/shared/utils/dimensions';

export default function PersonalInfoStepper(props: MedicalStepProps) {
  const [activeStep, setActiveStep] = useState(1);
  const [getDataMethod, setGetDataMethod] = useState(1);
  const [userData, setUserData] = useState<Record<string, any>>({});

  const innerContinue = useCallback(() => setActiveStep(prev => prev + 1), []);
  const innerBack = useCallback(() => setActiveStep(prev => prev - 1), []);

  const renderStep = () => {
    switch (activeStep) {
      case 1:
        return (
          <MethodSelectionStep
            {...props}
            getDataMethod={getDataMethod}
            setGetDataMethod={setGetDataMethod}
            userData={userData}
            setUserData={setUserData}
            goToFormStep={innerContinue}
            backFunc={props.backFunc}
          />
        );
      case 2:
        return (
          <PersonalInfoFormStep
            {...props}
            userData={userData}
            setUserData={setUserData}
            continueFunc={props.continueFunc}
            backFunc={innerBack}
          />
        );
      default:
        return null;
    }
  };

  return <View style={styles.container}>{renderStep()}</View>;
}

const styles = StyleSheet.create({
  container: { flex: 1 , 
    paddingBottom:heightPercentage(10)
  },
});
