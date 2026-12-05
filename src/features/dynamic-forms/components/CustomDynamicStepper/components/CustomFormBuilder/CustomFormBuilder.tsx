import { outsideMargin } from '@/shared/theme/globalStyles';
import React, { useEffect, useState } from 'react';
import { Image, ScrollView, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useDispatch, useSelector } from 'react-redux';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { PopUp } from '@/shared/ui';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import {
  SequenceActions,
  SequenceActionsDelete,
} from '@/shared/forms/store/FormBuilderActions';
import { styles } from '@/features/dynamic-forms/components/CustomDynamicStepper/CustomDynamicStepper.styles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { isBase64 } from '@/shared/utils/helpers';
import CustomerPortalFormBuilder from '@/shared/forms/CustomerPortalFormBuilder/CustomerPortalFormBuilder';
import { ExtraInformationState } from '@/shared/forms/CustomerPortalFormBuilder/CustomerPortalFormBuilder.types';

interface DynamicStepperProps {
  stepperKey: string;
  controlsFields: any;
  onSubmitPrimaryButton: any;
  formikRef?: any;
  refComponentId: number | string;
  formKey?: string;
  submitBtnLabelPrimaryButton?: string;
  StepId: string;
  currentStep: number;
  goBack: any;
  setIsLoading: any;
  hidePrimaryButton: any;
  showSecondaryButton: any;
}

const CustomFormBuilder = ({
  setIsLoading,
  stepperKey,
  controlsFields,
  onSubmitPrimaryButton,
  formikRef,
  refComponentId,
  formKey,
  submitBtnLabelPrimaryButton,
  StepId,
  currentStep,
  goBack,
  hidePrimaryButton,
  showSecondaryButton,
}: DynamicStepperProps) => {
  const dispatch = useDispatch();

  const initialExtraInformationState: ExtraInformationState = {
    refComponentId: '',
    dataKey: '',
    sequenceId: '',
    controlName: '',
    showFormBuilderPopup: false,
    isUpdat: false,
    controls: [],
    TableName: '',
    documentRes: null,
  };

  const [extraInformationState, setExtraInformationState] =
    useState<ExtraInformationState>(initialExtraInformationState);
  const [showFormBuilderPopup, setShowFormBuilderPopup] = useState(
    initialExtraInformationState.showFormBuilderPopup,
  );

  const updateExtraInformationState = <K extends keyof ExtraInformationState>(
    key: K,
    value: ExtraInformationState[K],
  ) => {
    setExtraInformationState(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  useEffect(() => {
    setShowFormBuilderPopup(extraInformationState.showFormBuilderPopup);
    // updateExtraInformationState('showFormBuilderPopup', showFormBuilderPopup);
  }, [extraInformationState.showFormBuilderPopup]);

  const Form: any = useSelector(
    (state: SystemReducerStatesType) => state.FormBuilder[stepperKey],
  );

  const PopUpForm: any = useSelector(
    (state: SystemReducerStatesType) =>
      state.FormBuilder[initialExtraInformationState.refComponentId],
  );

  const UserPropertiesId: any = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.userPropertiesId,
  );

  async function onSubmitPopUpFunction(params: any, isValid: any) {
    setIsLoading(true);
    if (!extraInformationState.isUpdat) {
      let sequenceId =
        Form.fields[extraInformationState.controlName]?.field?.extraInformation
          ?.integrationId;
      let refCompId = refComponentId;
      let formValue = {
        ...Form.formValue,
        [extraInformationState.controlName]: PopUpForm.formValue,
      };

      let payload: any = {
        userPropertiesId: UserPropertiesId,
        sequenceId: sequenceId,
        stepFormValues: [
          {
            refCompId: refCompId,
            formValue: formValue,
          },
        ],
        documentTypeId: 0,
        files: [],
      };
      let payloadAction = {
        formKey: stepperKey,
        refComponentId: refComponentId,
        payload: payload,
      };
      await dispatch(SequenceActions(payloadAction));
      updateExtraInformationState('showFormBuilderPopup', false);
      setIsLoading(false);
    } else {
      let formValue = await { ...PopUpForm.formValue };
      let payload = await {
        dataKey: extraInformationState.dataKey,
        stepFormValues: [
          {
            refCompId: extraInformationState.refComponentId,
            formValue: formValue,
          },
        ],
        sequenceId: extraInformationState.sequenceId,
        userPropertiesId: UserPropertiesId * 1,
      };
      let payloadAction = await {
        formKey: formKey,
        refComponentId: extraInformationState.refComponentId,
        payload: payload,
      };
      await dispatch(SequenceActionsDelete(payloadAction));
      await dispatch(SequenceActions(payloadAction));
      updateExtraInformationState('showFormBuilderPopup', false);
      setIsLoading(false);
    }
  }

  
  // The API returns a raw base64 string with no data-URI prefix. Detect the
  // type from its signature so we can build a valid uri for Image / WebView.
  const rawData = extraInformationState?.documentRes;

  const getMimeFromBase64 = (b64?: string) => {
    if (!b64) return null;
    if (b64.startsWith('/9j/')) return 'image/jpeg';
    if (b64.startsWith('iVBORw0KG')) return 'image/png';
    if (b64.startsWith('JVBERi0')) return 'application/pdf';
    return null;
  };

  const mime = getMimeFromBase64(rawData);
  const isImage = mime === 'image/jpeg' || mime === 'image/png';
  const isPdf = mime === 'application/pdf';
  const documentUri =
    rawData && isBase64(rawData) && mime
      ? `data:${mime};base64,${rawData}`
      : rawData;
  return (
    <View style={styles.mainFormContainer}>
      <View style={styles.formContainer}>
        <CustomerPortalFormBuilder
          useRowForm={true}
          StepId={StepId}
          updateExtraInformationState={updateExtraInformationState}
          controlsFields={controlsFields}
          onSubmitPrimaryButton={onSubmitPrimaryButton}
          formKey={stepperKey}
          mainContainer={{ width: widthPercentage(90) }}
          formikRef={formikRef}
          submitBtnLabelPrimaryButton={submitBtnLabelPrimaryButton}
          refComponentId={refComponentId}
          showSecondaryButton={showSecondaryButton}
          hidePrimaryButton={hidePrimaryButton}
          onSubmitSecondaryButton={goBack}
          stopHandleSubmitForSecondaryButton={true}
          submitBtnLabelSecondaryButton="Back"
          hideDocumentPrimaryBtn={false}
          hideDocumentSecondaryBtn={false}
          closeDocumentModalAfterAdd={true}
          primaryButtonTextForDocument={'Add Attchement'}
          SecondaryButtonTextForDocument={'Add'}
          titleForDocument={'Upload attchement'}
          enableTakePhotos={true}
          enableGallaryAccess={true}
          stepperKey={stepperKey}
        />
      </View>

      <View>
        <PopUp
          modalContent={{
            width: widthPercentage(90),
            marginVertical: outsideMargin,
          }}
          title={`${extraInformationState.TableName} ${extraInformationState.isUpdat ? 'Update' : 'Add'}`}
          show={showFormBuilderPopup}
          // setShow={setShowFormBuilderPopup}
          onCloseModal={() => {
            updateExtraInformationState('showFormBuilderPopup', false);
          }}
          mainView={
            <ScrollView
              style={styles.popupFormContainer}
              showsVerticalScrollIndicator={false}
            >
              <CustomerPortalFormBuilder
                useRowForm={false}
                refComponentId={refComponentId}
                StepId={StepId}
                updateExtraInformationState={updateExtraInformationState}
                controlsFields={extraInformationState.controls}
                onSubmitPrimaryButton={onSubmitPopUpFunction}
                formKey={initialExtraInformationState.refComponentId}
                mainContainer={{ width: widthPercentage(79) }}
                formikRef={formikRef}
                submitBtnLabelPrimaryButton={
                  extraInformationState.isUpdat ? 'Update' : 'Add'
                }
              />

              {rawData && (
                <View
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: heightPercentage(50),
                  }}
                >
                  {isImage ? (
                    <Image
                      source={{ uri: documentUri }}
                      style={{ width: '100%', height: heightPercentage(50) }}
                      resizeMode="contain"
                    />
                  ) : isPdf ? (
                    <WebView
                      originWhitelist={['*']}
                      source={{ uri: documentUri }}
                      style={{
                        width: widthPercentage(75),
                        height: heightPercentage(60),
                      }}
                    />
                  ) : (
                    <TranslatedText>{documentUri}</TranslatedText>
                  )}
                </View>
              )}
            </ScrollView>
          }
        />
      </View>
    </View>
  );
};

export default CustomFormBuilder;
