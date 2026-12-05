// components/formFields/ButtonField.tsx
import React, { useEffect, useMemo, useRef } from 'react';
import { TextInput, View } from 'react-native';
import { createStyles } from '@/shared/forms/CustomerPortalFormBuilder/CustomerPortalFormBuilder.styles';
import { PrimaryButton } from '@/shared/ui';
import { actionHandlers } from '@/shared/forms/CustomerPortalFormBuilder/FormFieldHelpers';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/shared/store/root';
import { updateFieldValue } from '@/shared/forms/store/CustomerPortalFormBuilderActions';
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
  disabled?: boolean;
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
  inputRefs,
  disabled
}: ButtonFieldProps) => {
  const inputRef = useRef<TextInput>(null);

  const dispatch = useDispatch<AppDispatch>();

  const UserPropertiesId: any = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.userPropertiesId,
  );
  const StepperState: any = useSelector(
    (state: SystemReducerStatesType) =>
      state.DynamicStepper[Attributes.stepperKey],
  );

  const test: any = useSelector(
    (state: SystemReducerStatesType) =>
      state.CustomerPortalFormBuilder[formKey],
  );

  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  function onPress() {
     const handler = actionHandlers[item?.onPress];
    // const handler = actionHandlers[3];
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
        affectedControlKeys: item.extraInformation?.affectedControlKeys,
      };

      // onPress 2 opens a popup unless the button is configured as a direct submit.
      const isDirectSubmit =
        item?.onPress == 2 &&
        item.extraInformation?.targetComponentId == 0 &&
        !item.extraInformation?.subFormGroupKeys?.length;

      if (isDirectSubmit) {
        const customHandler: any = actionHandlers[6];
        customHandler?.(payload);
      } else {
        handler(payload);
      }
    } else {
      devLog(`No handler found for action: ${item?.onPress}`);
    }
  }

  useEffect(() => {
    if (fieldState?.field?.extraInformation?.subFormGroupKeys.length) {
      let arrayOfSubFormGroup =
        fieldState?.field?.extraInformation?.subFormGroupKeys?.map(
          (el: any) => {
            return { [el?.key]: el.value };
          },
        );
      dispatch(updateFieldValue(formKey, fieldName, arrayOfSubFormGroup));
    }
  }, []);


  return (
    <View
      key={key}
      style={[
        styles.inputContainer,
        Attributes.mainContainer,
        item?.mainContainer,
      ]}
    >
      <PrimaryButton
        style={[styles.button, GlobalStyles.globalButton1, item?.ButtonStyle]}
        onPress={onPress}
        name={item?.label}
        textStyle={item?.textStyle}
        disabled={disabled }
      />
    </View>
  );
};

export default ButtonField;
