import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { useFormikContext } from 'formik';
import { shallowEqual, useSelector } from 'react-redux';
import { CustomRowView, CustomTextInput } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import {
  globalPlaceholderColor,
  insideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import { heightPercentage } from '@/shared/utils/dimensions';
import useColors from '@/shared/hooks/useColors';
import { createStyles as createFormStyles } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.styles';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';

interface PlateNumberRowProps {
  setFieldValue: (field: string, value: any) => void;
  formKey: string;
  Attributes?: any;
}

const PlateNumberRow = ({
  setFieldValue,
  formKey,
}: PlateNumberRowProps) => {
  const Colors = useColors();
  const formStyles = useMemo(() => createFormStyles(Colors), [Colors]);
  const { values, errors, touched, setFieldTouched } = useFormikContext<any>();

  const plateDistState = useSelector(
    (state: SystemReducerStatesType) =>
      state.FormBuilder[formKey]?.fields?.PLATE_DIST,
    shallowEqual,
  );
  const plateNumState = useSelector(
    (state: SystemReducerStatesType) =>
      state.FormBuilder[formKey]?.fields?.PLATE_NUM,
    shallowEqual,
  );

  const disabled =
    !!plateDistState?.disabled || !!plateNumState?.disabled;

  const plateDist = values?.PLATE_DIST ?? '';
  const plateNum = values?.PLATE_NUM ?? '';

  const distError =
    touched?.PLATE_DIST && errors?.PLATE_DIST
      ? String(errors.PLATE_DIST)
      : '';
  const numError =
    touched?.PLATE_NUM && errors?.PLATE_NUM
      ? String(errors.PLATE_NUM)
      : '';

  return (
    <View style={styles.wrapper}>
      <CustomRowView style={styles.labelsRow}>
        <View style={styles.distCol}>
          <TranslatedText AutoDirection={true} style={formStyles.lable}>
            Plate Dist
          </TranslatedText>
        </View>
        <View style={styles.separatorSpacer} />
        <View style={styles.numCol}>
          <TranslatedText AutoDirection={true} style={formStyles.lable}>
            Plate Number
          </TranslatedText>
        </View>
      </CustomRowView>

      <CustomRowView style={styles.inputsRow}>
        <View style={styles.distCol}>
          <CustomTextInput
            inputContainerStyle={[
              disabled
                ? formStyles.disabledContainerInputForText
                : formStyles.inputContainerForText,
              styles.inputContainer,
            ]}
            style={
              disabled
                ? formStyles.disabledInputForText
                : formStyles.inputForText
            }
            placeholderTextColor={globalPlaceholderColor}
            placeholder={translateKey('Plate Dist')}
            value={plateDist}
            editable={!disabled}
            keyboardType="numeric"
            onChangeText={(val: string) => {
              setFieldValue('PLATE_DIST', val);
              setTimeout(() => setFieldTouched('PLATE_DIST', true, true), 0);
            }}
            onBlur={() => setFieldTouched('PLATE_DIST', true)}
          />
          {!!distError && (
            <CustomRowView style={formStyles.alertView}>
              <TranslatedText
                AutoDirection={true}
                style={formStyles.alertTextForText}
              >
                {distError}
              </TranslatedText>
            </CustomRowView>
          )}
        </View>

        <View style={styles.separator}>
          <TranslatedText style={styles.separatorText}>-</TranslatedText>
        </View>

        <View style={styles.numCol}>
          <CustomTextInput
            inputContainerStyle={[
              disabled
                ? formStyles.disabledContainerInputForText
                : formStyles.inputContainerForText,
              styles.inputContainer,
            ]}
            style={
              disabled
                ? formStyles.disabledInputForText
                : formStyles.inputForText
            }
            placeholderTextColor={globalPlaceholderColor}
            placeholder={translateKey('Plate Number')}
            value={plateNum}
            editable={!disabled}
            onChangeText={(val: string) => {
              setFieldValue('PLATE_NUM', val);
              setTimeout(() => setFieldTouched('PLATE_NUM', true, true), 0);
            }}
            onBlur={() => setFieldTouched('PLATE_NUM', true)}
          />
          {!!numError && (
            <CustomRowView style={formStyles.alertView}>
              <TranslatedText
                AutoDirection={true}
                style={formStyles.alertTextForText}
              >
                {numError}
              </TranslatedText>
            </CustomRowView>
          )}
        </View>
      </CustomRowView>
    </View>
  );
};

export default PlateNumberRow;

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  labelsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  inputsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
  },
  distCol: {
    width: '28%',
  },
  numCol: {
    flex: 1,
  },
  separator: {
    width: '8%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: insideMargin * 1.5,
    height: heightPercentage(6),
  },
  separatorSpacer: {
    width: '8%',
  },
  separatorText: {
    fontSize: textSize * 1.4,
    color: '#98A2B3',
    fontWeight: '600',
  },
  inputContainer: {
    marginVertical: insideMargin,
    width: '100%',
  },
});
