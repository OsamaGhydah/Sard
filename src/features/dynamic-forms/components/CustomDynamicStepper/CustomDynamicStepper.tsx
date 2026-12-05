import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import {
  GetControlsAndRules,
  SetCurrentStep,
  SetStepRes,
} from '@/shared/store/actions/DynamicStepperActions';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { stepSubmit } from '@/shared/api/apiInvokerController';
import CustomFormBuilder from '@/features/dynamic-forms/components/CustomDynamicStepper/components/CustomFormBuilder/CustomFormBuilder';
import { StepLoad } from '@/shared/forms/store/CustomerPortalFormBuilderActions';
import { ControlsFields } from '@/shared/forms/CustomerPortalFormBuilder/CustomerPortalFormBuilder.types';
import { ProductStepLoad } from '@/shared/constants/DynamicFormEnums';
import { openSnackBar } from '@/shared/utils/helpers';
import { useNavigation } from '@react-navigation/native';
import { Routes } from '@/shared/navigation/routes';
import StepsBar from '@/shared/components/StepsBar/StepsBar';
import { styles } from '@/features/dynamic-forms/components/CustomDynamicStepper/CustomDynamicStepper.styles';
import { PayFortSDK } from '@/features/payment';
import SuccessStep from '@/shared/components/SuccessStep/SuccessStep';
import { devLog } from '@/shared/utils/logger';

interface DynamicStepperProps {
  stepperKey: string;
  setIsLoading?: any;
  isLoading?: any;
  retrievedQuotes?: any;
}

const CustomDynamicStepperComponent = ({
  stepperKey,
  setIsLoading,
  isLoading,
  retrievedQuotes,
}: DynamicStepperProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [refComponentId, setRefComponentId] = useState(0);
  const dispatch = useDispatch();
  const navigation: any = useNavigation();

  const Steps: any = useSelector(
    (state: SystemReducerStatesType) =>
      state.DynamicStepper[stepperKey]?.arrayOfSteps,
  );

  const currentStepr: any = useSelector(
    (state: SystemReducerStatesType) =>
      state.DynamicStepper[stepperKey]?.currentStep,
  );

  const StepperSteps: any = useSelector(
    (state: SystemReducerStatesType) => state.DynamicStepper[stepperKey]?.Steps,
  );

  const UserPropertiesId: any = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.userPropertiesId,
  );

  const submitStepRes: any = useSelector(
    (state: SystemReducerStatesType) =>
      state.DynamicStepper[stepperKey]?.submitStepRes,
  );

  const goNext = () => {
    if (currentStep < Steps?.length - 1) {
      const nextIndex = currentStep + 1;
      setCurrentStep(nextIndex);
      dispatch(
        SetCurrentStep(
          {
            ...Steps[nextIndex],
            key: Steps[nextIndex]?.key,
            title: Steps[nextIndex]?.title,
          },
          stepperKey,
        ),
      );
    }
  };

  const goBack = () => {
    if (currentStep > 0) {
      const prevIndex = currentStep - 1;
      setCurrentStep(prevIndex);
      dispatch(
        SetCurrentStep(
          {
            ...Steps[prevIndex],
            key: Steps[prevIndex]?.key,
            title: Steps[prevIndex]?.title,
          },
          stepperKey,
        ),
      );
    }
  };

  useLayoutEffect(() => {
    if (Steps?.length > 0 && !retrievedQuotes) {
      dispatch(
        SetCurrentStep(
          {
            ...Steps[0],
            key: Steps[0]?.key,
            title: Steps[0]?.title,
          },
          stepperKey,
        ),
      );
    } else {
      let find = Steps?.find((element: any, i: number) => {
        setCurrentStep(i);
        return element?.key == retrievedQuotes.STEPID;
      });
      dispatch(
        SetCurrentStep(
          {
            ...find,
            key: find?.key,
            title: find?.title,
          },
          stepperKey,
        ),
      );
    }
  }, []);

  async function getControls() {
    setIsLoading(true);
    currentStepr?.refComponentId &&
      setRefComponentId(currentStepr.refComponentId);
    const activeStep = currentStepr
      ? StepperSteps?.[currentStepr.key]
      : StepperSteps?.[Steps[currentStep]?.key];

    if (activeStep?.formControls?.length > 0) {
      setControls(activeStep.formControls);
    }

    setIsLoading(false);
    dispatch(
      StepLoad({
        stepId: currentStepr.key,
        userPropertiesId: UserPropertiesId,
        formKey: stepperKey,
        formikRef: formikRef,
      }),
    );

    if (
      currentStepr?.formControls?.length == 0 &&
      currentStepr.load != ProductStepLoad.Payment
    ) {
      // if (currentStepr?.formControls?.length == 0 && currentStepr.load) {
      let payload = {
        stepId: currentStepr.key,
        stepperKey: stepperKey,
      };
      dispatch(GetControlsAndRules(payload));
    }

    // else if (StepperSteps[Steps[currentStep + 1].key].formControls?.length === 0 && currentStepr.load != ProductStepLoad.Payment) {
    else if (
      StepperSteps[Steps[currentStep + 1].key].formControls?.length === 0
    ) {
      let payload = {
        stepId: Steps[currentStep + 1].key,
        stepperKey: stepperKey,
      };
      dispatch(GetControlsAndRules(payload));
    }
  }

  useEffect(() => {
    getControls();
  }, [currentStepr.key, JSON.stringify(currentStepr)]);

  function parsePaymentData(jsonString: any) {
    try {
      const obj = JSON.parse(jsonString);
      return obj;
    } catch (error: any) {
      devLog('JSON Somthing went wrong:', error.message);
      return null;
    }
  }

  async function nextStepFunctino(values: any, isValid: boolean) {
    try {
      if (!isValid) return;
      setIsLoading(true);
      let payload = {
        userPropertiesId: UserPropertiesId,
        currentStepId: currentStepr.key,
        stepFormValues: [
          {
            refCompId: refComponentId,
            formValue: values,
          },
        ],
      };
      let submitRes: any = await stepSubmit(payload);

      if (submitRes.status != 0) {
        dispatch(SetStepRes(stepperKey, submitRes));
        goNext();
      } else {
        const innerArray = JSON.parse(submitRes.errors[0]);
        const messages = innerArray.map((item: any) => item.message);
        openSnackBar(messages, false);
        setIsLoading(false);
      }
    } catch (error) {
      setIsLoading(false);
    }
  }

  const formikRef = useRef<any>(null);

  const [controls, setControls] = useState<ControlsFields[]>([]);
  const [hideButtons, setHideButtons] = useState<boolean>(false);

  function successTransactionFunction(_encryptedOrderId?: any) {
    const orderId = parsePaymentData(submitStepRes?.data)?.orderId;
    if (orderId) {
      navigation.navigate(Routes.OrderDetailsScreen, { orderId });
    }
    setIsLoading(false);
  }

  function failedTransactionFunction(e: any) {
    devLog(e, 'Err ???... Failed');

    navigation.navigate(Routes.FailedPaymentScreen);
  }

  function cancelTransactionFunction() {
    navigation.goBack();
  }

  //# show back/secondary button?
  const stepsLen = Steps?.length ?? 0;
  const isLastIndex = stepsLen > 0 && currentStep === stepsLen - 1;
  const prevStep = currentStep > 0 ? Steps?.[currentStep - 1] : null;
  const prevIsPayment = prevStep?.load == ProductStepLoad.Payment;

  const showSecondaryButton =
    currentStep > 0 && !(isLastIndex && prevIsPayment);
  // #End
  devLog(showSecondaryButton, 'Show Secondary ??');

  return (
    <View style={styles.mainStepperContainer}>
      {currentStepr.load != ProductStepLoad.SucssesPage ? (
        <>
          <StepsBar steps={Steps} activeIndex={currentStep} />
          <TranslatedText style={styles.stepperText}>
            {Steps[currentStep]?.title}
          </TranslatedText>

          <View style={styles.stepperContainer}>
            {controls?.length > 0 &&
              (currentStepr.load != ProductStepLoad.Payment ? (
                <CustomFormBuilder
                  setIsLoading={setIsLoading}
                  StepId={currentStepr.key}
                  controlsFields={controls}
                  onSubmitPrimaryButton={(values: any, isValid: boolean) => {
                    if (!isValid) return;
                    nextStepFunctino(values, isValid);
                  }}
                  submitBtnLabelPrimaryButton="إرسال"
                  stepperKey={stepperKey}
                  formKey={stepperKey}
                  formikRef={formikRef}
                  refComponentId={refComponentId}
                  currentStep={currentStep}
                  goBack={goBack}
                  hidePrimaryButton={
                    currentStepr?.order === Steps[Steps?.length - 1]?.order
                  }
                  showSecondaryButton={showSecondaryButton}
                //     showSecondaryButton={
                //     (currentStep > 0 ? true : false) ||
                //     currentStepr?.order === Steps[Steps?.length - 1]?.order
                //   }
                />
              ) : (
                <PayFortSDK
                  requestObject={parsePaymentData(submitStepRes?.data)}
                  successTransactionFunction={successTransactionFunction}
                  failedTransactionFunction={failedTransactionFunction}
                  cancelTransactionFunction={cancelTransactionFunction}
                />
              ))}
          </View>
        </>
      ) : (
        <View>
          <SuccessStep
            stepBack={cancelTransactionFunction}
            textButton="Back To Home"
          />
        </View>
      )}
    </View>
  );
};

const CustomDynamicStepper = React.memo(CustomDynamicStepperComponent);

export default CustomDynamicStepper;


