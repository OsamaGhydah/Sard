import {
  getRulesByComponentId,
  getControlsContainersStep,
  executeCompound,
  uploadTransaction,
  LoadDocumentAttachmentsById,
} from '@/shared/api/apiInvokerController';
import { CompanyId } from '@/shared/config/env';
import { transformControlsFromServer } from '@/shared/utils/helpers';
import store from '@/shared/store/root';
import { Platform } from 'react-native';
import { storeDispatch } from '@/shared/store/root';
import { executeSequanceTransaction } from '@/shared/forms/store/FormBuilderActions';
export interface payload {
  formKey?: any;
  controlName?: string | number;
  refComponentId?: string | number;
  targetComponentId?: any;
  integrationId?: any;
  Attributes?: any;
  userPropertiesId?: number;
  isUpdat?: boolean;
  loadSequenceId?: number;
  dataKey?: number;
  item?: any;
  files?: any;
  setFieldValue?: any;
  formValue?: any;
  Ref?: any;
  affectedControlKeys?: any;
  attachmentId?: any;
}

export const actionHandlers: any = {
  0: async (payload: payload) => {
    if (payload?.formKey) {
      storeDispatch(
        executeSequanceTransaction({
          formKey: payload?.formKey,
          controlName: payload?.controlName,
          refComponentId: payload?.refComponentId,
          executeDataSourceObject: false,
          showMassage: true,
          setFieldValue: payload.setFieldValue,
        }),
      );
    }
  },
  1: async (payload: payload) => {
    storeDispatch(
      executeSequanceTransaction({
        formKey: payload?.formKey,
        controlName: payload?.controlName,
        refComponentId: payload?.refComponentId,
        executeDataSourceObject: true,
        showMassage: false,
        setFieldValue: payload.setFieldValue,
      }),
    );
  },
  2: async (payload: payload) => {
    if (!payload?.isUpdat) {
      let arrayOfControls = await getControls(
        payload?.Attributes.StepId,
        payload?.targetComponentId,
      );
      payload?.Attributes.updateExtraInformationState(
        'refComponentId',
        payload?.targetComponentId,
      );
      payload?.Attributes.updateExtraInformationState(
        'controls',
        arrayOfControls,
      );
      payload?.Attributes.updateExtraInformationState(
        'showFormBuilderPopup',
        true,
      );
      payload?.Attributes.updateExtraInformationState(
        'isUpdat',
        payload?.isUpdat,
      );
    } else {
      let arrayOfControls = await getControls(
        payload?.Attributes.StepId,
        payload?.targetComponentId,
        payload?.isUpdat,
        payload?.loadSequenceId,
        payload?.dataKey,
        payload?.userPropertiesId,
      );
      payload?.Attributes.updateExtraInformationState(
        'refComponentId',
        payload?.targetComponentId,
      );
      payload?.Attributes.updateExtraInformationState(
        'controls',
        arrayOfControls,
      );
      payload?.Attributes.updateExtraInformationState('isUpdat', true);
      payload?.Attributes.updateExtraInformationState(
        'showFormBuilderPopup',
        true,
      );
      payload?.Attributes.updateExtraInformationState(
        'dataKey',
        payload?.dataKey,
      );
      payload?.Attributes.updateExtraInformationState(
        'sequenceId',
        payload?.integrationId,
      );
    }
  },
  3: async (payload: payload) => {
    storeDispatch(
      executeSequanceTransaction({
        formKey: payload?.formKey,
        controlName: payload?.controlName,
        refComponentId: payload?.refComponentId,
        executeDataSourceObject: false,
        showMassage: true,
        setFieldValue: payload.setFieldValue,
      }),
    );
  },
  4: async (payload: payload) => {
    executeCompound({
      stepFormValues: [],
      sequenceId: payload?.item.extraInformation.deleteintegrationId,
      userPropertiesId: payload?.userPropertiesId,
    });
  },
  5: async (payload: payload) => {
    const formData = new FormData();
    formData.append('sequenceId', payload?.item.extraInformation.integrationId);
    formData.append('userPropertiesId', payload?.userPropertiesId);
    formData.append(
      'documentType',
      payload?.item.extraInformation.documentTypeId,
    );

    const modfiedKey: any = payload.controlName?.toString();
    let formValue = {
      ...payload.formValue,
      [modfiedKey]: payload?.files?.fileName || payload?.files?.name,
    };

    // formData.append(
    //   'stepFormValues',
    //   JSON.stringify([
    //     {
    //       refCompId: payload?.refComponentId,
    //       formValue: formValue,
    //     },
    //   ]),
    // );

    formData.append(
      'stepFormValues',
      JSON.stringify([
        {
          refCompId: payload?.refComponentId,
          formValue: {
            control1: '',
            control2: '',
            control3: '',
            control5: '',
            control4: payload?.files?.fileName || payload?.files?.name,
            controlToken: null,
          },
        },
      ]),
    );
    formData.append('files', {
      uri:
        Platform.OS === 'ios'
          ? payload?.files?.uri.replace('file://', '')
          : payload?.files?.uri,
      type: payload?.files?.type || 'application/octet-stream',
      name: payload?.files?.fileName || payload?.files?.name || `file.jpg`,
    } as any);

    await uploadTransaction(formData);
  },
  6: async (payload: payload) => {
    storeDispatch(
      executeSequanceTransaction({
        formKey: payload?.formKey,
        controlName: payload?.controlName,
        refComponentId: payload?.refComponentId,
        executeDataSourceObject: false,
        showMassage: false,
        setFieldValue: payload.setFieldValue,
        affectedControlKeys: payload.affectedControlKeys,
      }),
    );
  },

  7: async (payload: payload) => {
    let documentRes: any = await LoadDocumentAttachmentsById({
      attachmentId: payload.attachmentId,
    });
    payload?.Attributes.updateExtraInformationState(
      'showFormBuilderPopup',
      true,
    );
    payload?.Attributes.updateExtraInformationState(
      'documentRes',
      documentRes,
    );
  },
  // add more handlers
};

export async function getControls(
  StepId: any,
  targetComponentId: any,
  isUpdat: boolean = false,
  loadSequenceId?: number,
  dataKey?: number,
  userPropertiesId?: number,
) {
  const dispatch = store.dispatch;

  let stepsRes: any = await getControlsContainersStep({
    ComponentId: targetComponentId,
  });

  let rulesRes: any = await getRulesByComponentId({
    currentStepID: StepId,
    CompanyId: CompanyId,
    refComId: targetComponentId,
  });

  let arrayOfStepLoadRes: any = [];
  if (isUpdat) {
    let payload = {
      dataKey: dataKey,
      stepFormValues: [],
      sequenceId: loadSequenceId,
      userPropertiesId: userPropertiesId,
    };

    let stepLoadRes: any = await executeCompound(payload);
    arrayOfStepLoadRes = stepLoadRes.data.stepFormValue.formValue;
  }

  const memoizedControls = transformControlsFromServer(
    stepsRes.data,
    arrayOfStepLoadRes,
    rulesRes.data,
    'SSt',
  );
  return memoizedControls;
}
