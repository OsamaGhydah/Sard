// components/formFields/ButtonField.tsx
import React, { useEffect, useMemo, useRef } from 'react';
import { TextInput, View } from 'react-native';
import { createStyles } from '@/shared/forms/FormBuilder/FormBuilder.styles';
import { PrimaryButton } from '@/shared/ui';
import { actionHandlers } from '@/shared/forms/FormBuilder/FormFieldHelpers';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/shared/store/root';
import { updateFieldValue } from '@/shared/forms/store/FormBuilderActions';
import GlobalStyles from '@/shared/theme/globalStyles';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import useColors from '@/shared/hooks/useColors';
import { devLog } from '@/shared/utils/logger';

interface ButtonFieldProps {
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
  Attributes: any;
  formKey: any;
}

const ButtonField = ({
  item,
  key,
  Attributes,
  fieldName,
  fieldState,
  formKey,
  setFieldValue,
  value,
  inputRefs
}: ButtonFieldProps) => {

  const inputRef = useRef<TextInput>(null);

  const dispatch = useDispatch<AppDispatch>();

  const UserPropertiesId: any = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.userPropertiesId
  );
  const StepperState: any = useSelector(
    (state: SystemReducerStatesType) => state.DynamicStepper[formKey]
  );

  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);
  function onPress() {
    
    const handler = actionHandlers[item?.onPress];    
    if (handler) {
      Attributes.updateExtraInformationState('controlName', fieldName);

      let payload: any = {
        targetComponentId: item.extraInformation?.targetComponentId,
        integrationId: item.extraInformation?.integrationId,
        Attributes: Attributes,
        userPropertiesId: UserPropertiesId,
        isUpdat: false,
        formKey: formKey,
        controlName: fieldName,
        refComponentId: StepperState.currentStep.refComponentId,
        setFieldValue: setFieldValue,
        affectedControlKeys:item.extraInformation?.affectedControlKeys
      }
      if (item?.onPress == 2 && item.extraInformation?.targetComponentId == 0 && item.extraInformation?.subFormGroupKeys?.length == 0) {
        const customhandler: any = actionHandlers[6]
        customhandler(payload)
      } else {
        handler(payload);
      }

    } else {
      devLog(`No handler found for action: ${item?.onPress}`);
    }
  }


  useEffect(() => {
  const subKeys =
    fieldState?.field?.extraInformation?.subFormGroupKeys;

  if (Array.isArray(subKeys) && subKeys.length) {
    const subFormObject = subKeys?.reduce(
      (acc: Record<string, any>, el: any) => {
        if (el?.key !== undefined) {
          acc[el.key] = el.value;
        }
        return acc;
      },
      {},
    );

    dispatch(updateFieldValue(formKey, fieldName, subFormObject));
  }
}, []);

  

  return (
    <View key={key} style={[styles.inputContainer, Attributes.mainContainer, item?.mainContainer]}>
      <PrimaryButton
        style={[styles.button, GlobalStyles.globalButton1, item?.ButtonStyle]}
        onPress={onPress}
        name={item?.label}
        textStyle={[item?.textStyle]}
      />
    </View>
  );
};



export default ButtonField;
