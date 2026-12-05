import React, { useMemo, useRef } from 'react';
import { CustomScrollView } from '@/shared/ui';
import { useDispatch } from 'react-redux';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/features/medical-network/components/MedicalNetwork/MedicalNetwork.styles';
import { useNavigation } from '@react-navigation/native';
import { ControlsFields } from '@/shared/forms/FormBuilder/FormBuilder.types';
import FormBuilder from '@/shared/forms/FormBuilder/FormBuilder';
import { ActionTypes } from '@/shared/forms/FormBuilder/FormFieldEnum';
import { outsideMargin } from '@/shared/theme/globalStyles';
import { Routes } from '@/shared/navigation/routes';
import { SetSearchProviderFormValues } from '@/shared/store/actions/IntegrationActions';

const MedicalNetwork = () => {
  const dispatch = useDispatch();
  const navigate: any = useNavigation();
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  let formControls: ControlsFields[] = [
    {
      controlName: 'ProviderType',
      type: 'select',
      defaultValue: '',
      validationType: 'string',
      validations: [{ type: 'required', params: ['Provider Type is Required'] }],
      placeHolder: 'Provider Type',
      label: 'Provider Type',
      listKey: 'key',
      listValue: 'value',
      listItems: [],
      sourceType: 'api',
      dataSource: 4,
      extraInformation: {
        loadAfter: true,
      },
    },
    {
      controlName: 'ProviderSpecialty',
      type: 'select',
      defaultValue: '',
      validationType: 'string',
      validations: [],
      placeHolder: 'Specialists',
      label: 'Specialists',
      listKey: 'key',
      listValue: 'value',
      listItems: [],
      sourceType: 'api',
      dataSource: 5,
      extraInformation: {
        loadAfter: true,
      },
    },
    {
      controlName: 'CityCode',
      type: 'select',
      defaultValue: '',
      validationType: 'string',
      validations: [],
      placeHolder: 'City',
      label: 'City',
      listKey: 'key',
      listValue: 'value',
      listItems: [],
      apiParams: [
        {
          value: 'JO',
          target: 'CRG_CNT_CODE',
          type: 'parameter',
        },
      ],
      sourceType: 'api',
      dataSource: 6,
      dependencies: [
        {
          dependentField: 'AreaCode',
          targetKey: 'AreaCode',
          type: 'select',
          dependencyActionType: ActionTypes.ChangeListValue,
          selectProps: {
            sourceType: 'api',
            dataSource: 7,
            apiParams: [
              {
                value: 'JO',
                target: 'CRG_CNT_CODE',
                type: 'parameter',
              },
              {
                type: 'formValues',
                target: 'CRG_CTY_CODE',
                targetKey: 'CityCode',
              },
            ],
          },
        },
      ],
      dependencyType: 'always',
      extraInformation: {
        loadAfter: true,
      },
    },
    {
      controlName: 'AreaCode',
      type: 'select',
      defaultValue: '',
      validationType: 'string',
      validations: [],
      placeHolder: 'Area Of city',
      label: 'Area Of city',
      listKey: 'key',
      listValue: 'value',
      listItems: [],
      sourceType: 'dependency',
      dataSource: 7,
      extraInformation: {
        loadAfter: true,
      },
    },
    {
      controlName: 'ProviderName',
      type: 'text',
      defaultValue: '',
      validationType: 'string',
      validations: [],
      placeHolder: 'Provider Name',
      label: 'Provider Name',
    },
  ];

  const MedicalNetworkFormRef = useRef<any>(null);

  const onSubmit = async (values: any, isValid: any) => {
    // let A = {
    //   AreaCode: values?.AreaCode,
    //   CityCode: values?.CityCode,
    //   lang: 7,
    //   ProviderName: values?.ProviderName,
    //   ProviderSpecialty: values?.ProviderSpecialty,
    //   ProviderType: values?.ProviderType,
    //   PageNumber: 1,
    //   PageSize: 10,
    // }

    let payload = {
      ProviderType: values?.ProviderType || null,
      ProviderName: values?.ProviderName || '',
      Specialty: values?.ProviderSpecialty,
      CityCode: values?.CityCode,
      AreaCode: values?.AreaCode,
      lang: '2',
    };

    // dtSearchProviderByNetwork(A)
    dispatch(SetSearchProviderFormValues(payload));
    navigate.navigate(Routes.SearchProvider);
  };

  return (
    <CustomScrollView
      style={{
        marginVertical: outsideMargin,
      }}
    >
      <FormBuilder
        formikRef={MedicalNetworkFormRef}
        controlsFields={formControls}
        onSubmitPrimaryButton={onSubmit}
        submitBtnLabelPrimaryButton={'submit'}
        showSecondaryButton={false}
        stylePrimaryButton={styles.btn}
        useHalfScreenModalForPhoneNumber={true}
        formKey={'MedicalNetworkForm'}
      />
    </CustomScrollView>
  );
};
export default MedicalNetwork;
