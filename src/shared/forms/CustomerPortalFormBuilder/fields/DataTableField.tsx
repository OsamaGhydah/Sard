import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';
import { createStyles } from '@/shared/forms/CustomerPortalFormBuilder/CustomerPortalFormBuilder.styles';
import { applyRoles, updateDataTableValues, updateInitFieldsValue } from '@/shared/forms/store/CustomerPortalFormBuilderActions';
import { useDispatch, useSelector } from 'react-redux';
import { apiMethods } from '@/shared/api/apiInvokerController';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { initApiMethods } from '@/shared/store/actions/ApiInvokerControllerActions';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { AppDispatch } from '@/shared/store/root';
import { CustomRowView } from '@/shared/ui';
import { useApiParams } from '@/shared/hooks/useApiParams';
import DataTable from '@/shared/forms/components/DataTable/DataTable';
import useColors from '@/shared/hooks/useColors';
import { devLog } from '@/shared/utils/logger';

interface DataTableFieldProps {
  item: any;
  value: string;
  error: string;
  touched: boolean;
  setFieldValue: (field: string, value: any) => void;
  fieldName: string;
  cultureId: number;
  refSetter: any;
  inputRefs?: React.MutableRefObject<{ [key: string]: any }>;
  event: any;
  fieldState: any;
  key: any;
  formKey: any;
  refComponentId: any;
  Attributes: any;
}

const DataTableField = ({
  item,
  value,
  error,
  touched,
  setFieldValue,
  fieldName,
  inputRefs,
  fieldState,
  key,
  formKey,
  refComponentId,
  Attributes
}: DataTableFieldProps) => {


  const inputRef = useRef<TextInput>(null);
  const dispatch = useDispatch<AppDispatch>();

  const cachedApiResults: any = useSelector(
    (state: SystemReducerStatesType) => state.ApiInvokerController.CachedApiResults,
  );


  const forceFetchList: any = useSelector(
    (state: SystemReducerStatesType) => state.ApiInvokerController.ForceFetchList,
  );


  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const rawParams = useApiParams(item.apiParams);
  const apiParams = useMemo(() => rawParams, [JSON.stringify(rawParams)]);

  const [loading, setLoading] = useState(false);
  const [firstLoade, setfirstLoade] = useState(true);
  const formValue: any = useSelector(
    (state: SystemReducerStatesType) => state.CustomerPortalFormBuilder[formKey].formValue,
  );

  useEffect(() => {
    const loadOptions = async () => {
      try {
        setLoading(true);
        if (item.sourceType === 'api') {
          const apiFunc = await apiMethods[item.dataSource];
          if (!apiFunc) throw new Error('API method not found!');

          let fetchedItems;
          const currentDataSource = item.dataSource;
          const cachedData = cachedApiResults[currentDataSource];
          const isAlwaysFetch = forceFetchList.includes(currentDataSource);
          if (isAlwaysFetch) {
            fetchedItems = await apiFunc({
              ...apiParams,
              stepFormValues: [{
                refCompId: refComponentId,
                formValue: formValue,
              }]
            });
          } else if (cachedData) {
            fetchedItems = cachedData;
          } else {
            fetchedItems = await apiFunc({
              ...apiParams,
              stepFormValues: [{
                refCompId: refComponentId,
                formValue: formValue,
              }]
            });
            dispatch(initApiMethods({
              dataSource: currentDataSource,
              value: fetchedItems,
            }));
          }
          dispatch(updateDataTableValues(
            formKey,
            fieldName,
            fetchedItems
          ))
          dispatch(updateInitFieldsValue(
            formKey,
            fieldName,
            fetchedItems,
            firstLoade
          ))
        } else {
          dispatch(updateDataTableValues(
            formKey,
            fieldName,
            item.listItems
          ))
        }
      } catch (e) {
        devLog('Dropdown load error', e);
        dispatch(updateDataTableValues(
          formKey,
          fieldName,
          []
        ))
      } finally {
        setLoading(false);
        setfirstLoade(false)

      }
    };

    loadOptions();

  }, [item.sourceType, item.dataSource, apiParams, item.listValue]);




  useEffect(() => {
    if (item.roles?.length) {
      dispatch(applyRoles({
        listKey: 'key',
        formKey,
        roles: item.roles,
        triggerValue: value,
        allValues: value,
        inputRefs,
        setFieldValue,
        controlName: item.fieldName,
      }) as any);
    }
  }, [value])


  useEffect(() => {
    Attributes.updateExtraInformationState('TableName', fieldState?.field?.extraInformation.editComponentId);
  }, [])




  return (
    <View key={key} style={[styles.inputContainer, Attributes.mainContainer, item?.mainContainer]}>
      {loading ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) :
        <DataTable
          Attributes={Attributes}
          formKey={formKey}
          refComponentId={refComponentId}
          fieldState={fieldState} rowTableData={fieldState?.listItems} colsTableData={item} />
      }
      {error && touched && (
        <CustomRowView style={styles.alertView}>
          <TranslatedText AutoDirection={true} style={styles.alertTextForText}>
            {error}
          </TranslatedText>
        </CustomRowView>
      )}
    </View>
  );
};



export default DataTableField;
