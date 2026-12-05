// components/formFields/TextInputField.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { apiMethods } from '@/shared/api/apiInvokerController';
import { applyDependencies, applyRoles, updateInitFieldsValue, updateSelectListValues } from '@/shared/forms/store/FormBuilderActions';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { AppDispatch } from '@/shared/store/root';
import { initApiMethods } from '@/shared/store/actions/ApiInvokerControllerActions';
import RadioButtonGroup from '@/shared/ui/RadioButtonGroup/RadioButtonGroup';
import { useApiParams } from '@/shared/hooks/useApiParams';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/CustomerPortalFormBuilder/CustomerPortalFormBuilder.styles';

interface TextInputFieldProps {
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

const RadioField = ({
  item,
  value,
  error,
  touched,
  setFieldValue,
  fieldName,
  formKey,
  refSetter,
  inputRefs,
  event,
  fieldState,
  key,
  refComponentId,
  Attributes
}: TextInputFieldProps) => {



  const inputRef = useRef<TextInput>(null);

  const dispatch = useDispatch<AppDispatch>();


  const cachedApiResults: any = useSelector(
    (state: SystemReducerStatesType) => state.ApiInvokerController.CachedApiResults,
  );


  const forceFetchList: any = useSelector(
    (state: SystemReducerStatesType) => state.ApiInvokerController.ForceFetchList,
  );


  const formValue: any = useSelector(
    (state: SystemReducerStatesType) => state.CustomerPortalFormBuilder[formKey].formValue,
  );



  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);




  const rawParams = useApiParams(item.apiParams);
  const apiParams = useMemo(() => rawParams, [JSON.stringify(rawParams)]);

  const [loading, setLoading] = useState(false);
  const [firstLoade, setfirstLoade] = useState(true);


  useEffect(() => {
    const loadOptions = async () => {
      try {
        setLoading(true);
        // if (item.sourceType === 'api' && item?.extraInformation?.beforeLoad) {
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
          // setOptions(mapList(fetchedItems));

          if (firstLoade) {
            dispatch(updateInitFieldsValue(
              formKey,
              fieldName,
              fetchedItems,
              firstLoade
            ))
          } else {
            dispatch(updateSelectListValues(
              formKey,
              fieldName,
              fetchedItems
            ))
          }


        } else {
          // setOptions(mapList(item.listItems));
          dispatch(updateSelectListValues(
            formKey,
            fieldName,
            item?.listItems
          ))
        }
      } catch (e) {
        // setOptions([]);
        dispatch(updateSelectListValues(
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
    if (item.dependencies?.length) {
      dispatch(
        applyDependencies({
          listKey: item.listKey,
          dependencies: item.dependencies,
          triggerValue: value,
          allValues: value,
          formKey,
          inputRefs,
          setFieldValue,
          dependencyType: item.dependencyType
        } as any)
      );

    }
    if (item.roles?.length) {
      dispatch(applyRoles({
        listKey: 'key',
        formKey,
        roles: item.roles,
        triggerValue: value,
        allValues: value,
        inputRefs,
        setFieldValue,
        controlName: item.controlName,
      }) as any);

    }

  }, [value])


  function onChangeFunction(onChangeValue: any) {
    if (Attributes?.extraFunctions?.onChange?.[item.controlName]) {
      Attributes?.extraFunctions?.onChange?.[item.controlName](onChangeValue)
    }
  }

  return (
    <>
      {
        loading ? (
          <View style={styles.loadingOverlay} >
            <ActivityIndicator color={Colors.primary} />
          </View >
        ) : (
          <>
            <RadioButtonGroup
              horizontal={false}
              key={fieldName}
              activeColor={
                item.radioButtonActiveColor
                  ? item.radioButtonActiveColor
                  : Colors.primary
              }
              tintColor={
                item.radioButtonTintColor
                  ? item.radioButtonTintColor
                  : Colors.ternary
              }
              buttons={item?.listItems}
              formErrors={error}
              formTouched={touched}
              setFieldValue={
                async (val: any) => {
                  if (value === val[item.listKey]) return;
                  setFieldValue(fieldName, val[item.listKey]);
                  Attributes?.extraFunctions?.onChange?.[item.controlName] && onChangeFunction(val)

                }
              }
              formValue={value}
              label={item?.label}
              inputName={fieldName}
              useCircleButton
              TouchableOpacityStyle={item.touchableOpacityStyle}
              mainContainerStyle={item.mainContainer}
              textColer={item.textColer}
              labelStyle={item.labelStyle ? item.labelStyle : styles.lable}
              listKey={item.listKey}
              listValue={item.listValue}
            />
          </>

        )}
    </>
  );

};



export default RadioField;
