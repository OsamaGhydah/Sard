// components/formFields/TextInputField.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { AppDispatch } from '@/shared/store/root';
import { CustomRowView } from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.styles';
import DocumentPicker from '@/shared/forms/components/DocumentPicker/DocumentPicker';
import { applyDependencies } from '@/shared/forms/store/FormBuilderActions';

interface FileUploadFieldProps {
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
  setFieldTouched: any;
  Attributes: any;
}

const FileUploadField = ({
  item,
  value,
  error,
  touched,
  setFieldValue,
  fieldName,
  cultureId,
  refSetter,
  inputRefs,
  event,
  fieldState,
  key,
  formKey,
  setFieldTouched,
  Attributes
}: FileUploadFieldProps) => {

  const inputRef = useRef<TextInput>(null);
  const dispatch = useDispatch<AppDispatch>();

  const UserPropertiesId: any = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.userPropertiesId
  );
  const StepperState: any = useSelector(
    (state: SystemReducerStatesType) => state.DynamicStepper[formKey]
  );
  const formValue: any = useSelector(
    (state: SystemReducerStatesType) => state.FormBuilder[formKey].formValue
  );

  const [isLoading, setisLoading] = useState(false);

  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);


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
          Attributes
        } as any),
      );
    }

  }, [value]);

  function onChangeFunction(value: any) {
    if (Attributes?.extraFunctions?.onChange?.[item.controlName]) {
      Attributes?.extraFunctions?.onChange?.[item.controlName](value);
    }
  }



  return (
    <View key={key} style={[styles.inputContainer, Attributes.mainContainer, item?.mainContainer]}>

      {item.isLoading || isLoading ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) :




        <DocumentPicker
          disabled={fieldState.disabled}
          item={item}
          value={value}   
          setFieldValue={setFieldValue}
          title={item.modalTitle}
          buttonText={item.buttonText}
          onDownloadPress={(file: any) =>
            item.onDownloadPress
              ? item.onDownloadPress(file)
              : null
          }
          onEyeIconPress={(file: any) =>
            item.onEyeIconPress ? item.onEyeIconPress(file) : null
          }
          hideDownloadIcon={item.hideDownloadIcon}
          hideEyeIcon={item.hideEyeIcon}
          enableTakePhotos={item.enableTakePhotos}
          enableGallaryAccess={item.enableGallaryAccess}
          multiple={item.multiple}
          hideCancelIcon={item.hideCancelIcon}
          onCancelAttacment={(file: any) => item.onCancelAttacment ? item.onCancelAttacment(file) : null}
          onChangeFunction={onChangeFunction}
        />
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



export default FileUploadField;
