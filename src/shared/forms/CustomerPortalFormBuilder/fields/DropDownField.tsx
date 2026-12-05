import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import Fonts from '@/shared/theme/typography';
import { useDispatch, useSelector } from 'react-redux';
import { apiMethods } from '@/shared/api/apiInvokerController';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { applyAffectedControls, applyDependencies, applyRoles, updateInitFieldsValue, updateSelectListValues } from '@/shared/forms/store/CustomerPortalFormBuilderActions';
import { AppDispatch } from '@/shared/store/root';
import { initApiMethods } from '@/shared/store/actions/ApiInvokerControllerActions';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { CustomRowView, DropDown } from '@/shared/ui';
import { useApiParams } from '@/shared/hooks/useApiParams';
import { globalIconColor, globalPlaceholderColor } from '@/shared/theme/globalStyles';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/CustomerPortalFormBuilder/CustomerPortalFormBuilder.styles';

interface DropDownFieldProps {
  item: any;
  value: any;
  error: string;
  touched: boolean;
  setFieldValue: (field: string, value: any) => void;
  fieldName: string;
  cultureId: number;
  refSetter: any;
  inputRefs?: React.MutableRefObject<{ [key: string]: any }>;
  disabled: any;
  fieldState: any;
  formKey: string;
  refComponentId: string | number;
  setFieldTouched: any;
  Attributes: any;
}

const DropDownField = ({
  item,
  value,
  error,
  touched,
  setFieldValue,
  fieldName,
  cultureId,
  inputRefs,
  disabled,
  formKey,
  fieldState,
  refComponentId,
  setFieldTouched,
  Attributes,
}: DropDownFieldProps) => {
  const dispatch = useDispatch<AppDispatch>();

  const cachedApiResults: any = useSelector(
    (state: SystemReducerStatesType) =>
      state.ApiInvokerController.CachedApiResults,
  );

  const forceFetchList: any = useSelector(
    (state: SystemReducerStatesType) =>
      state.ApiInvokerController.ForceFetchList,
  );

  const formValue: any = useSelector(
    (state: SystemReducerStatesType) => state.CustomerPortalFormBuilder[formKey]?.formValue,
  );

  const initialFormValue: any = useSelector(
    (state: SystemReducerStatesType) =>
      state.CustomerPortalFormBuilder[formKey]?.initialFormValue,
  );

  const rawParams = useApiParams(item.apiParams);
  const apiParams = useMemo(() => rawParams, [JSON.stringify(rawParams)]);

  const [loading, setLoading] = useState(false);
  const [firstLoade, setfirstLoade] = useState(true);

  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  useEffect(() => {
    const loadOptions = async () => {
      try {
        setLoading(true);
        if (
          item.sourceType === 'api' &&
          item?.extraInformation?.loadBefore &&
          firstLoade
        ) {
          // if (item.sourceType === 'api') {
          const apiFunc = await apiMethods[item.dataSource];
          if (!apiFunc) throw new Error('API method not found!');

          let fetchedItems;
          const currentDataSource = item.dataSource;
          const cachedData = cachedApiResults[currentDataSource];
          const isAlwaysFetch = forceFetchList.includes(currentDataSource);

          if (isAlwaysFetch) {
            fetchedItems = await apiFunc({
              ...apiParams,
              stepFormValues: [
                {
                  refCompId: refComponentId,
                  formValue: initialFormValue,
                },
              ],
            });
          } else if (cachedData) {
            fetchedItems = cachedData;
          } else {
            fetchedItems = await apiFunc({
              ...apiParams,
              stepFormValues: [
                {
                  refCompId: refComponentId,
                  formValue: formValue,
                },
              ],
            });
            dispatch(
              initApiMethods({
                dataSource: currentDataSource,
                value: fetchedItems,
              }),
            );
          }
          // setOptions(mapList(fetchedItems));

          if (firstLoade) {
            dispatch(
              updateInitFieldsValue(
                formKey,
                fieldName,
                fetchedItems,
                firstLoade,
              ),
            );
          } else {
            dispatch(updateSelectListValues(formKey, fieldName, fetchedItems));
          }
        }
        // else if (item.sourceType === 'api' && ((item?.extraInformation?.loadAfter) && !firstLoade)) {
        else if (
          item.sourceType === 'api' &&
          item?.extraInformation?.loadAfter
        ) {
          const apiFunc = await apiMethods[item.dataSource];
          if (!apiFunc) throw new Error('API method not found!');

          let fetchedItems;
          const currentDataSource = item.dataSource;
          const cachedData = cachedApiResults[currentDataSource];
          const isAlwaysFetch = forceFetchList.includes(currentDataSource);
          if (isAlwaysFetch) {
            fetchedItems = await apiFunc({
              ...apiParams,
              stepFormValues: [
                {
                  refCompId: refComponentId,
                  formValue: formValue,
                },
              ],
            });
          } else if (cachedData) {
            fetchedItems = cachedData.value;
          } else {
            fetchedItems = await apiFunc({
              ...apiParams,
              stepFormValues: [
                {
                  refCompId: refComponentId,
                  formValue: formValue,
                },
              ],
            });
            dispatch(
              initApiMethods({
                dataSource: currentDataSource,
                value: fetchedItems,
              }),
            );
          }

          if (firstLoade) {
            dispatch(
              updateInitFieldsValue(
                formKey,
                fieldName,
                fetchedItems,
                firstLoade,
              ),
            );
          } else {
            dispatch(updateSelectListValues(formKey, fieldName, fetchedItems));
          }
        } else {
          // setOptions(mapList(item.listItems));
          dispatch(updateSelectListValues(formKey, fieldName, item?.listItems));
        }
      } catch (e) {
        // setOptions([]);
        dispatch(updateSelectListValues(formKey, fieldName, []));
      } finally {
        setLoading(false);
        setfirstLoade(false);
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
          dependencyType: item.dependencyType,
        } as any),
      );
    }
    if (item.roles?.length) {
      dispatch(
        applyRoles({
          listKey: 'key',
          formKey,
          roles: item.roles,
          triggerValue: value,
          allValues: value,
          inputRefs,
          setFieldValue,
          controlName: item.controlName,
        }) as any,
      );
    }

    if (item.affectedControls?.length) {
      dispatch(
        applyAffectedControls({
          formKey,
          triggerValue: value,
          inputRefs,
          setFieldValue,
          controlName: item.controlName,
          refComponentId,
          affectedControls: item.affectedControls,
        }) as any,
      );
    }

    //osama test !!!!!!!!!!!!
    // if (item?.extraInformation?.executeEvent && item?.extraInformation?.callEST) {
    // if (item?.extraInformation?.executeEvent) {
    //   dispatch(
    //     SequenceActionsWithOutDataSource({
    //       formKey,
    //       triggerValue: value,
    //       inputRefs,
    //       setFieldValue,
    //       controlName: item.controlName,
    //       refComponentId,
    //     }) as any,
    //   );
    // }
  }, [value]);

  function onClickFunction(value: any) {
    if (Attributes?.extraFunctions?.onClick[item.controlName]) {
      Attributes?.extraFunctions?.onClick[item.controlName](value);
    }
  }

  function onChangeFunction(value: any) {
    if (Attributes?.extraFunctions?.onChange?.[item.controlName]) {
      Attributes?.extraFunctions?.onChange?.[item.controlName](value);
    }
  }


  return (
    <View
      style={[
        styles.inputContainer,
        Attributes.mainContainer,
        item?.mainContainer,
      ]}
    >
      {item.label && (
        <CustomRowView>
          <TranslatedText
            AutoDirection={true}
            style={[
              styles.lable,
              cultureId === 1 ? {} : { fontFamily: Fonts.ternary },
              item?.labelStyle,
            ]}
          >
            {item?.label}
          </TranslatedText>
        </CustomRowView>
      )}

      {loading ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : (
        <DropDown
          placeholderTextColor={globalPlaceholderColor}
          value={value}
          iconColor={item.iconColor ? item.iconColor : globalIconColor}
          translateValues={item.translateValues ?? false}
          notRemovable={item.notRemovable}
          onSearch={item.onSearchFunctionDropDown}
          onScrollEndReached={item.onScrollEndReachedFunctionDropDown}
          onClickFunction={() => {
            setTimeout(() => {
              setFieldTouched(fieldName, true, true);
            }, 0);
            Attributes?.extraFunctions?.onClick[item.controlName] &&
              onClickFunction(value);
          }}
          dropDownMenuStyle={item.dropdownStylesForSelect}
          searchInputContainerStyle={item.inputStylesForSelect}
          searchLabel={item.searchLabel}
          useLocalSearch={item.searchable}
          defaultValue={item.defaultValue}
          placeHolder={item.placeHolder ?? null}
          listLabel={item.listValue}
          listValue={item.listKey}
          items={fieldState?.listItems}
          disabled={disabled}
          onSelect={async val => {
            if (value === val[item.listKey]) return;
            // setFieldValue(fieldName, val?.key);
            setFieldValue(fieldName, val[item.listKey]);
            setTimeout(() => {
              setFieldTouched(fieldName, true, true);
            }, 0);
            Attributes?.extraFunctions?.onChange?.[item.controlName] &&
              onChangeFunction(val?.key);
          }}
          textColoer={globalPlaceholderColor}
        />
      )}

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

export default DropDownField;
