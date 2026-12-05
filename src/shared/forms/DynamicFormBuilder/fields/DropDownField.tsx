import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import Fonts from '@/shared/theme/typography';
import { useDispatch } from 'react-redux';
import {
  applyDependencies,
  updateInitFieldsValue,
  updateSelectListValues,
} from '@/shared/forms/store/DynamicFormBuilderActions';
import { AppDispatch } from '@/shared/store/root';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { FieldLabel } from '@/shared/forms/DynamicFormBuilder/fields/FieldLabel';
import { CustomRowView, DropDown } from '@/shared/ui';
import { useApiParams } from '@/shared/hooks/useApiParams';
import { globalIconColor, globalPlaceholderColor } from '@/shared/theme/globalStyles';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.styles';
import { devLog } from '@/shared/utils/logger';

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

  const rawParams = useApiParams(item.apiParams);
  const apiParams = useMemo(() => rawParams, [JSON.stringify(rawParams)]);

  const [loading, setLoading] = useState(false);
  const [firstLoade, setfirstLoade] = useState(true);

  // Prevent duplicate/repeated fetch when list is short (onEndReached fires without real scroll)
  const isFetchingMoreRef = useRef(false);
  const hasNoMoreRef = useRef(false);
  const MIN_ITEMS_FOR_SCROLL_LOAD = 10; // Only trigger "load more" when list is long enough to scroll

  useEffect(() => {
    if ((fieldState?.listItems?.length ?? 0) === 0) {
      hasNoMoreRef.current = false;
    }
  }, [fieldState?.listItems?.length]);

  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  // ------------------ Fetch function آمن ------------------
  async function fetchFunction() {
    const func = Attributes?.extraFunctions?.fetchFunction?.[fieldName];
    if (typeof func === 'function') {
      try {
        return await func({ itemsLength: fieldState?.listItems?.length ?? 0 });
      } catch (e) {
        devLog(`Error in fetchFunction for field "${fieldName}":`, e);
        return [];
      }
    } else {
      devLog(`fetchFunction for field "${fieldName}" not found`);
      return [];
    }
  }

  // ------------------ Click function آمن ------------------
  function onClickFunction(val: any) {
    const func = Attributes?.extraFunctions?.onClick?.[item.controlName];
    if (typeof func === 'function') func(val);
  }

  // ------------------ Change function آمن ------------------
  function onChangeFunction(val: any) {
    const func = Attributes?.extraFunctions?.onChange?.[item.controlName];
    if (typeof func === 'function') func(val);
  }

  // ------------------ Load options ------------------
  useEffect(() => {
    const loadOptions = async () => {
      try {
        setLoading(true);
        if (item.sourceType === 'api' && firstLoade) {
          const fetchedItems = await fetchFunction();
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
          dispatch(updateSelectListValues(formKey, fieldName, item?.listItems));
        }
      } catch (e) {
        dispatch(updateSelectListValues(formKey, fieldName, []));
      } finally {
        setLoading(false);
        setfirstLoade(false);
      }
    };

    loadOptions();
  }, [item.sourceType, item.dataSource, apiParams, item.listValue]);

  // ------------------ Apply dependencies ------------------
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
          Attributes,
        } as any),
      );
    }
  }, [value]);

  return (
    <View
      style={[
        styles.inputContainer,
        Attributes?.mainContainer,
        item?.mainContainer,
      ]}
    >
      {item.label && (
        <CustomRowView>
          <FieldLabel
            AutoDirection={true}
            style={[
              styles.lable,
              cultureId === 1 ? {} : { fontFamily: Fonts.ternary },
              item?.labelStyle,
            ]}
            label={item.label}
          />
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
          onScrollEndReached={
            item.enablePagination &&
            Attributes?.extraFunctions?.fetchFunction?.[fieldName]
              ? async () => {
                  const currentLength = fieldState?.listItems?.length ?? 0;
                  if (
                    isFetchingMoreRef.current ||
                    hasNoMoreRef.current ||
                    currentLength < MIN_ITEMS_FOR_SCROLL_LOAD
                  ) {
                    return;
                  }
                  isFetchingMoreRef.current = true;
                  try {
                    const fetchedItems = await fetchFunction();
                    if (fetchedItems && fetchedItems.length > 0) {
                      dispatch(
                        updateSelectListValues(formKey, fieldName, [
                          ...(fieldState?.listItems || []),
                          ...fetchedItems,
                        ]),
                      );
                    } else {
                      hasNoMoreRef.current = true;
                    }
                  } finally {
                    isFetchingMoreRef.current = false;
                  }
                }
              : undefined
          }
          onClickFunction={() => {
            setTimeout(() => {
              setFieldTouched(fieldName, true, true);
            }, 0);
            onClickFunction(value);
          }}
          dropDownSelectorStyle={item?.hiddenField ? { display: 'none' } : {}}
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
            setFieldValue(fieldName, val?.key);
            setTimeout(() => {
              setFieldTouched(fieldName, true, true);
            }, 0);
            onChangeFunction(val);
          }}
          textColoer={Colors.darker}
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
