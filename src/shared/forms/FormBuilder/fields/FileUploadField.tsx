// components/formFields/TextInputField.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, TextInput, View } from 'react-native';
import { applyRoles, runAllFieldDependencies } from '@/shared/forms/store/FormBuilderActions';
import { useDispatch, useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { AppDispatch } from '@/shared/store/root';
import { CustomRowView } from '@/shared/ui';
import { actionHandlers } from '@/shared/forms/FormBuilder/FormFieldHelpers';
import { globalPlaceholderColor } from '@/shared/theme/globalStyles';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/forms/FormBuilder/FormBuilder.styles';
import CustomDocumentPicker from '@/shared/forms/components/CustomDocumentPicker/CustomDocumentPicker';
import { devLog } from '@/shared/utils/logger';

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
        runAllFieldDependencies({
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

    if (item.useStateFunction) {
      item.useStateFunction(value);
    }
  }, [value])


  async function onSubmitAttchmentFunction(file: any) {
    setisLoading(true)
    const handler = actionHandlers[item?.submitAttchmentFunction];
    if (handler) {
      Attributes.updateExtraInformationState('controlName', fieldName);
      await handler({
        userPropertiesId: UserPropertiesId,
        item: item,
        files: file,
        refComponentId: StepperState.currentStep.refComponentId,
        formValue: formValue,
        controlName: fieldName
      });
      setisLoading(false)
    } else {
      devLog(`No handler found for action: ${item?.onPress}`);
      setisLoading(false)

    }
  }



  async function onCancelAttacment() {
    setisLoading(true)
    const handler = actionHandlers[item?.onCancelAttacment];
    if (handler) {
      Attributes.updateExtraInformationState('controlName', fieldName);
      await handler({
        userPropertiesId: UserPropertiesId,
        item: item,
        Attributes: Attributes,
      });
      setisLoading(false)

    } else {
      devLog(`No handler found for action: ${item?.onPress}`);
      setisLoading(false)

    }
  }
  


  return (
    <View key={key} style={[styles.inputContainer, Attributes.mainContainer, item?.mainContainer]}>

      {item.isLoading || isLoading ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) :

        <CustomDocumentPicker
          item={item}
          setFieldValue={setFieldValue}
          SecondaryButtonFunction={onSubmitAttchmentFunction}
          title={item.modalTitle}
          primaryButtonText={item.submitAttchmentText}
          SecondaryButtonText={item.openfileButtonText}
          fileParentResponse={fieldState.value}
          setFileResponse={item.setFileResponse}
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
          placeHolder={item.placeHolder}
          closeModalAfterAdd={item.closeModalAfterAdd}
          hidePrimaryBtn={item.hidePrimaryBtn}
          hideSecondaryBtn={item.hideSecondaryBtn}
          browseBtnText={item.browseBtnText}
          enableTakePhotos={false}
          enableGallaryAccess={false}
          multiple={item.multiple}
          hideCancelIcon={item.hideCancelIcon}
          onCancelAttacment={onCancelAttacment}
          placeholderTextColor={globalPlaceholderColor}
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
