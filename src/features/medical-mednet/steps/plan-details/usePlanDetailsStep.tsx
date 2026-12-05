import { useRef, useState } from 'react';
import { ControlsFields } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.types';
import { MedicalPlanDetails } from '@/features/medical-mednet/types';
import {
  UsePlanDetailsStepArgs,
  UsePlanDetailsStepReturn,
} from '@/features/medical-mednet/steps/plan-details/PlanDetailsStep.types';
import { openSnackBar } from '@/shared/utils/helpers';
import { maritalStatus, numberOfChildrenOptions } from '@/features/medical-mednet/constants';
import { InvokeDataSource } from '@/shared/store/actions/IntegrationActions';
import { DataSourcesIds } from '@/shared/config/env';
import { MedicalCoverageTypeSelector as MedicalCoverageTypeSlector } from '@/features/medical';
import { useDispatch } from 'react-redux';
import {
  updateFieldsDisabledState,
  updateFieldsValues,
} from '@/shared/forms/store/DynamicFormBuilderActions';
import { insertPolicyMember, updatePolicyMember } from '@/features/medical-mednet/api/mednet.api';
import { MednetMedicalFormKeys } from '@/features/medical-mednet/formKeys';
import { ActionTypes } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilderEnum';
import { devLog } from '@/shared/utils/logger';

const DUMMY_PLAN: MedicalPlanDetails = {
  coverageType: 'myself_and_family',
  class: '',
  agent: '',
  maritalStatus: '2',
  numberOfChildren: 1,
  planType: '',
  planDescription: '',
};

export function usePlanDetailsStep({
  props,
}: UsePlanDetailsStepArgs): UsePlanDetailsStepReturn {
  const dispatch: any = useDispatch();
  const formKey = MednetMedicalFormKeys.planDetails;
  const formikRef = useRef<any>(null);
  const didRestorePreviousClassRef = useRef(false);
  const isCoverageTypeLocked = !!props.additionalDetails?.insertPolicyRes;

  const [apiClasses, setAPIClasses] = useState<any>([]);
  const [apiPlans, setAPIPlans] = useState<any>([]);

  const DIRECT_SALES_ID = 45739;

  const formControls: ControlsFields[] = [
    {
      controlName: 'coverageType',
      type: 'component',
      defaultValue:
        props.additionalDetails?.planDetails?.coverageType ||
        'myself_and_family',
      disabled: isCoverageTypeLocked,
      validationType: 'string',
      validations: [{ type: 'required', params: ['Coverage Type Required'] }],
      placeHolder: '',
      label: 'Coverage Type',
    },
    {
      controlName: 'maritalStatus',
      type: 'select',
      defaultValue:
        props.additionalDetails?.planDetails?.maritalStatus ??
        DUMMY_PLAN.maritalStatus ??
        '',
      validationType: 'string',
      validations: [
        { type: 'required', params: ['Marital Status is Required'] },
      ],
      disabled: false,
      placeHolder: 'Select',
      label: 'Marital Status',
      listKey: 'id',
      listValue: 'name',
      listItems: maritalStatus,
      sourceType: 'static',
    },
    {
      controlName: 'numberOfChildren',
      type: 'select',
      defaultValue: String(
        props.additionalDetails?.planDetails?.numberOfChildren ??
          DUMMY_PLAN.numberOfChildren ??
          0,
      ),
      validationType: 'string',
      validations: [],
      placeHolder: 'Select',
      label: 'Number Of Children',
      listKey: 'value',
      listValue: 'label',
      listItems: numberOfChildrenOptions,
      sourceType: 'static',
      notRemovable: true,
    },
    {
      controlName: 'planType',
      type: 'select',
      defaultValue: '',
      validationType: 'string',
      validations: [{ type: 'required', params: ['Plan Type is Required'] }],
      placeHolder: 'Select',
      label: 'Plan Type',
      listKey: 'PlanID',
      listValue: 'Name',
      listItems: [],
      sourceType: 'api',
      dependencies: [
        {
          selectProps: {
            sourceType: 'api',
          },
          dependentField: 'class',
          type: 'select',
          conditions: [],
          actions: [{ type: ActionTypes.ChangeListValue, targetKey: 'class' }],
        },
      ],
    },
    {
      controlName: 'class',
      type: 'select',
      defaultValue: props.additionalDetails?.planDetails?.class || '',
      validationType: 'string',
      validations: [{ type: 'required', params: ['Class is Required'] }],
      placeHolder: 'Select',
      label: 'Class',
      listKey: 'ClassID',
      listValue: 'Name',
      listItems: [],
      sourceType: 'dependency',
    },

    {
      controlName: 'agent',
      type: 'select',
      defaultValue: '',
      validationType: 'string',
      validations: [{ type: 'required', params: ['Agent is Required'] }],
      placeHolder: 'Select',
      label: 'Agent',
      listKey: 'Id',
      listValue: 'SegmentCodeName',
      listItems: [],
      sourceType: 'api',
      searchable: true,
      searchLabel: 'SegmentCodeName',
    },

    {
      controlName: 'planDescription',
      type: 'textArrya',
      defaultValue:
        props.additionalDetails?.planDetails?.planDescription ??
        DUMMY_PLAN.planDescription ??
        '',
      validationType: 'string',
      validations: [],
      placeHolder: '',
      label: 'Plan Description',
      disabled: true,
    },
  ];

  const onFormSubmit = async (_values: any) => {
    await formikRef?.current?.submitForm();
  };

  const onSubmit = async (values: any) => {
    try {
      props.setIsLoading(true);

      const maritalItem = maritalStatus.find(
        m => String(m.id) === String(values.maritalStatus),
      );
      const planItem = apiPlans.find(
        (p: any) => String(p?.PlanID) === String(values.planType),
      );
      const classItem = apiClasses.find(
        (c: any) => String(c?.ClassID) === String(values.class),
      );
      const maritalStatusLabel = maritalItem?.name ?? '';
      const planTypeLabel = planItem?.Name ?? '';
      const classLabel = classItem?.Name ?? '';

      const previousRow = props.additionalDetails?.insertMemberRes?.oMember;
      const policyData = props.additionalDetails.insertPolicyRes;

      const personalDetails = props.additionalDetails?.personalDetails;

      const planDetails: MedicalPlanDetails = {
        coverageType: values.coverageType,
        coverageTypeLabel:
          values?.coverageType === 'myself' ? 'Myself' : 'Myself and Family',
        class: values.class,
        classLabel,
        maritalStatus: values.maritalStatus,
        maritalStatusLabel,
        numberOfChildren: parseInt(values.numberOfChildren, 10) || 0,
        planType: values.planType,
        planTypeLabel,
        planDescription:
          values.planDescription || planTypeLabel || values.planType,
        agent: values.agent,
      };

      const isUpdate = !!props.additionalDetails?.insertPolicyRes;

      if (isUpdate) {
        const updateMemberRes = await updatePolicyMember({
          fullName: personalDetails?.fullName || '',
          nationalId: personalDetails?.nationalId || '',
          gender: personalDetails?.gender || '',
          dateOfBirth: personalDetails?.dateOfBirth || '',
          maritalStatus: planDetails.maritalStatus ?? '',
          classId: planDetails.class ?? '',
          policyId: policyData?.PolicyID ?? '',
          previousRow,
          mobileNo:
            '+' +
            (props.additionalDetails?.personalDetails?.mobileNumber
              ?.phoneValue || ''),
          email: props.additionalDetails?.personalDetails?.email || '',
        });

        const res = await checkCommission(values?.agent, policyData?.PolicyID);

        props.setAdditionalDetails({
          ...props.additionalDetails,
          planDetails,
          insertMemberRes: updateMemberRes,
          insertCommissionRes: res,
        });

        devLog(updateMemberRes, 'Update Response ..');
      } else {
        const today = new Date();
        const expiryDate = new Date(today);
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);
        expiryDate.setDate(expiryDate.getDate() - 1);

        const policyPayload = {
          CreatedBy: 'ONLINE',
          ModifiedBy: 'ONLINE',
          DocumentType: '4',
          PolicyType: '2',
          POLICY_HOLDER_TYPE: '1',
          PaymentMethod: '1',
          UWYear: String(today.getFullYear()),
          EndorsementID: '14',
          PROMOTION_CODE: '0',
          CreationDate: today,
          ModificationDate: today,
          ReferenceDate: today,
          IssueDate: today,
          EffectiveDate: today,
          ReceviedDate: today,
          ExpiryDate: expiryDate,
          BusinessType: 1,
          CRM_LED_ID: '', // 
          CalculationType: '1',
          FamilyClassFlag: '2',
          CoverageType: '494',
          APPLICANT_NAME: personalDetails?.fullName,
          QuotationType: '2', //  old 2 
          Exrate: '1',
          APPLICANT_TYPE: '3',
          APPROVAL_STATUS: '4',
          PaymentID: '1',
          PlanID: planDetails.planType,
          CurrencyCode: 'JOD',
          CompanyID: 1,
          BranchID: 9,
          ReferenceNo: null,
          TpaType: '1',
          AccountedFor: '1',
          DURATION: '365',
          DURATION_UNIT: '1',
          MPD_APP_ID: null,
          ProductID: 2,
        };

        let response: any = await InvokeDataSource(
          DataSourcesIds.InsertPolicy,
          policyPayload,
        );
        response = response.oPolicy ? response?.oPolicy : null;

        if (!response) {
          openSnackBar('Failed to create policy', false, true);
          return;
        }

        const insertMember: any = await insertPolicyMember({
          fullName: personalDetails?.fullName || '',
          nationalId: personalDetails?.nationalId || '',
          gender: personalDetails?.gender || '',
          dateOfBirth: personalDetails?.dateOfBirth || '',
          relation: '1',
          maritalStatus: planDetails.maritalStatus ?? '',
          classId: planDetails.class ?? '',
          policyId: response?.PolicyID ?? '',
          height: personalDetails?.height || '',
          weight: personalDetails?.weight || '',
          CreationDate: today,
          ModificationDate: today,
          ReferenceDate: today,
          IssueDate: today,
          EffectiveDate: today,
          ReceviedDate: today,
          ExpiryDate: expiryDate,
          mobileNo:
            '+' +
            (props.additionalDetails?.personalDetails?.mobileNumber
              ?.phoneValue || ''),
          email: props.additionalDetails?.personalDetails?.email || '',
        });

        devLog(insertMember, 'Insert Member ..');

        if (insertMember?.Status?.StatusCode === 0) {
          const message =
            insertMember?.Status?.Reason ||
            'Something went wrong while member insert';
          openSnackBar(message, false, true);
          return;
        }

        const res = await checkCommission(values?.agent, response?.PolicyID);

        props.setAdditionalDetails({
          ...props.additionalDetails,
          planDetails,
          insertMemberRes: insertMember,
          insertPolicyRes: response,
          PolicyID: response.PolicyID,
          documentId: response.PolicyID,
          insertCommissionRes: res,
        });
      }

      props.continueFunc();
    } catch (err) {
      devLog(err, 'Catch Error');
      openSnackBar('Something went wrong', false, true);
    } finally {
      props.setIsLoading(false);
    }
  };

  /** Ensures agent commission exists for the policy; re-calls insert when the selected agent changes. */
  const checkCommission = async (agentId: any, policyId: any): Promise<any> => {
    const now = new Date().toISOString().slice(0, 19);
    const commissionPayload = {
      CreatedBy: 'CP-Online',
      ModifiedBy: 'CP-Online',
      CreationDate: now,
      ModificationDate: now,
      RoleType: '31',
      'Commision%': '0',
      CommisionAmount: '0',
      Amount: '0',
      PolicyID: policyId || '',
      CustomerID: agentId,
      OFFICE_NAME: null,
      PLC_SHARE_ID: '0',
      Notes: null,
    };

    const existingCommission = props.additionalDetails.insertCommissionRes;

    if (!existingCommission) {
      return InvokeDataSource(
        DataSourcesIds.insertAgentCommission,
        commissionPayload,
      );
    }

    const storedAgentId = existingCommission?.oPolicyShares?.CustomerID;
    if (String(storedAgentId) === String(agentId)) {
      return existingCommission;
    }

    return InvokeDataSource(
      DataSourcesIds.insertAgentCommission,
      commissionPayload,
    );
  };

  const onPlanChange = (val: any) => {
    devLog(val, 'Value ....');

    dispatch(
      updateFieldsValues({
        values: { planDescription: val?.Notes },
        formKey: formKey,
        formikRef: formikRef,
      }),
    );
  };
  const onCoverageChnage = (value: string) => {
    if (value === 'myself') {
      dispatch(
        updateFieldsValues({
          values: { maritalStatus: '1', numberOfChildren: '' },
          formKey: formKey,
          formikRef: formikRef,
        }),
      );
      dispatch(
        updateFieldsDisabledState({
          formKey: formKey,
          values: { numberOfChildren: true, maritalStatus: false },
        }),
      );
    } else {
      dispatch(
        updateFieldsValues({
          values: { maritalStatus: '2', numberOfChildren: '1' },
          formKey: formKey,
          formikRef: formikRef,
        }),
      );
      dispatch(
        updateFieldsDisabledState({
          formKey: formKey,
          values: { numberOfChildren: false, maritalStatus: true },
        }),
      );
    }
  };

  const getPlanType = async () => {
    const res: any = await InvokeDataSource(
      DataSourcesIds.LoadCPPlansMednet,
      {},
    );
    const previousPlanType =
      props.additionalDetails.planDetails?.planType || null;
    const previousPlayDesc =
      props.additionalDetails.planDetails?.planDescription || null;

    setAPIPlans(res);

    dispatch(
      updateFieldsValues({
        values: {
          planType: previousPlanType || res[0]?.PlanID,
          planDescription: previousPlayDesc || res[0]?.Notes,
        },
        formikRef: formikRef,
        formKey: formKey,
      }),
    );
    return res;
  };

  const getClasses = async () => {
    const planType = formikRef?.current?.values?.planType;
    if (!planType) return [];

    const previousClass = props.additionalDetails.planDetails?.class || null;

    const res: any = await InvokeDataSource(DataSourcesIds.LoadPlanClasses, {
      PlanID: planType,
    });

    setAPIClasses(res);

    // Defer so the ChangeListValue dependency handler finishes its
    // post-fetch reset (which clears `class` to '') before we set the value.
    const shouldRestorePreviousClass =
      !didRestorePreviousClassRef.current &&
      previousClass &&
      res?.some((item: any) => String(item?.ClassID) === String(previousClass));
    const selectedClass = shouldRestorePreviousClass
      ? previousClass
      : res[0]?.ClassID;

    setTimeout(() => {
      didRestorePreviousClassRef.current = true;

      dispatch(
        updateFieldsValues({
          values: {
            class: selectedClass,
          },
          formikRef: formikRef,
          formKey: formKey,
        }),
      );
    }, 0);

    return res;
  };

  const getAgents = async () => {
    const previousAgent =
      props.additionalDetails.planDetails?.agent || DIRECT_SALES_ID;

    const res: any = await InvokeDataSource(DataSourcesIds.GetAgents, {
      CompanyId: 1,
    });

    if (previousAgent) {
      dispatch(
        updateFieldsValues({
          values: {
            agent: previousAgent,
          },
          formikRef: formikRef,
          formKey: formKey,
        }),
      );
    }
    // setAPIClasses(res);

    return res?.Agents?.length ? res?.Agents : [];
  };

  const extraComponent = {
    coverageType: {
      component: MedicalCoverageTypeSlector,
    },
  };

  const extraFunctions = {
    onChange: {
      coverageType: onCoverageChnage,
      planType: onPlanChange,
    },
    fetchFunction: {
      planType: getPlanType,
      class: getClasses,
      agent: getAgents,
    },
  };

  return {
    formKey,
    formikRef,
    extraComponent,
    extraFunctions,
    formControls,
    onFormSubmit,
    onSubmit,
  };
}
