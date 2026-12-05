import { View } from 'react-native';
import React, { useMemo } from 'react';
import { CultureId } from '@/shared/config/env';
import useSelectedLanguage from '@/shared/hooks/useLanguage';
import { createStyles } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.styles';
import { useDispatch } from 'react-redux';
import FieldWrapper from '@/shared/forms/DynamicFormBuilder/FieldWrapper';
import useColors from '@/shared/hooks/useColors';
import { FormProps } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.types';
import { CardTab } from '@/shared/forms/components/CardTab/CardTab';


export type testProps = {
  formikRef: any;
  setPhoneLength: any;
  inputRefs: any;
  formKey: any;
  refComponentId: any;
  allInputContainerStyle: any;
  fieldsDefinition: any;
  handleChange: any;
  values: any;
  errors: any;
  isValid: any;
  touched: any;
  setFieldValue: any;
  setFieldTouched: any;
  useRowForm: any;
  checkSubmit: boolean;
  Attributes: FormProps;
}


const FormFieldsSection = (props: testProps) => {
  const SelectedLanguage: any = useSelectedLanguage()



  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);



  const dispatch = useDispatch();


  const setFormFields = (
    item: any,
    event: any,
    values: any,
    errors: any,
    isValid: any,
    touched: any,
    setFieldValue: any,
    setFieldTouched: any,
    index: any,
  ) => {
    const fieldName: string = item.controlName;
    const type = item.type;


    const ref = JSON.stringify(errors);


    return (
      <FieldWrapper
        formikRef={props.formikRef}
        setFieldTouched={setFieldTouched}
        setPhoneLength={props.setPhoneLength}
        Attributes={props.Attributes}
        formKey={props.formKey}
        refComponentId={props.refComponentId}
        key={fieldName}
        fieldName={fieldName}
        type={type}
        item={item}
        value={values[fieldName]}
        error={errors[fieldName]}
        touched={touched[fieldName]}
        setFieldValue={setFieldValue}
        event={event}
        inputRefs={props.inputRefs}
        refSetter={(ref: any) => {
          props.inputRefs.current[fieldName] = ref;
        }}
        cultureId={CultureId}
      />

    );
  };


  const RowComponent = props.Attributes.rowComponent?.mainRowComponent?.component || CardTab;
  const rowProps = props.Attributes.rowComponent?.props || {};


  return (
    <View style={styles.mainContainer}>
      <View
        style={[
          styles.allInputContainer,
          props.allInputContainerStyle,
        ]}
      >
        {props.fieldsDefinition &&
          props.fieldsDefinition?.length &&

          props.useRowForm ?
          props.fieldsDefinition?.map((rowConfig: any, index: any) => {
            if (rowConfig?.formControls?.length) {
              return (
                <View key={rowConfig.key ?? index}>
                  <RowComponent
                    {...rowProps}
                    checkSubmit={props.checkSubmit}
                    hideBorder={true}
                    id={`${index}-${rowConfig.key}`}
                    title={rowConfig.name}
                    children={
                      <View>
                        {
                          rowConfig.
                            formControls.map((fieldConfig: any, index: any) => {
                              return setFormFields(
                                fieldConfig, // item
                                props.handleChange, // event
                                props.values,
                                props.errors,
                                props.isValid,
                                props.touched,
                                props.setFieldValue,
                                props.setFieldTouched,
                                index,
                              );
                            })}
                      </View>
                    }
                    rowConfig={rowConfig}
                    index={index}
                    props={props}
                  />
                </View>
              )
            }
          })
          :
          props.fieldsDefinition?.map((fieldConfig: any, index: any) => {
            return setFormFields(
              fieldConfig, // item
              props.handleChange, // event
              props.values,
              props.errors,
              props.isValid,
              props.touched,
              props.setFieldValue,
              props.setFieldTouched,
              index,
            );
          })
        }
      </View>

    </View>
  );
};

export default FormFieldsSection;
