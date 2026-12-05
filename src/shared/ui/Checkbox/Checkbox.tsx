import { TouchableOpacity } from 'react-native';
import React, { useState, useMemo } from 'react';
import Checkedbox from '@/assets/SVGs/Checkedbox';
import Uncheckedbox from '@/assets/SVGs/Uncheckedbox';
import { FunctionWithParamsType } from '@/shared/types/common';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { CustomRowView } from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/ui/Checkbox/Checkbox.styles';
import BrandIcon from '@/assets/SVGs/brand/BrandIcon';

type CheckboxProps = {
  checked?: boolean;
  title: string;
  onPress: FunctionWithParamsType;
  checkBoxSize?: number;
  checkBoxColor?: string;

  textSize?: number;
  textColor?: string;
  inputName: string;
  children?: string;
  // 'circle' uses the brand check-circle icons (round, like the login design).
  variant?: 'square' | 'circle';
  uncheckedColor?: string;
};

const Checkbox = (props: CheckboxProps) => {
  const [isChecked, setIsChecked] = useState(false);

  const pressHandler = () => {
    const value = isChecked;
    setIsChecked(!isChecked);
    props.onPress(!value, props.inputName);
  };

  useMemo(() => {
    setIsChecked(props.checked ? true : false);
  }, [props.checked]);

  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  return (
    <CustomRowView style={styles.container}>
      <TouchableOpacity onPress={pressHandler} style={styles.mainContainer}>
        {props.variant === 'circle' ? (
          <BrandIcon
            name={isChecked ? 'check_circle' : 'circle'}
            size={props.checkBoxSize ? props.checkBoxSize : 22}
            color={
              isChecked
                ? props.checkBoxColor ?? Colors.primary
                : props.uncheckedColor ?? props.checkBoxColor ?? Colors.primary
            }
          />
        ) : isChecked ? (
          <Checkedbox
            size={props.checkBoxSize ? props.checkBoxSize : 20}
            color={props.checkBoxColor ? props.checkBoxColor : Colors.primary}
            fill={true}
          />
        ) : (
          <Uncheckedbox
            size={props.checkBoxSize ? props.checkBoxSize : 20}
            color={props.checkBoxColor ? props.checkBoxColor : Colors.primary}
          />
        )}
      </TouchableOpacity>

      {props.children ? (
        props.children
      ) : (
        <TranslatedText
          style={[
            styles.title,
            {
              fontSize: props.textSize ? props.textSize : 20,
              color: props.textColor ? props.textColor : Colors.primary,
            },
          ]}
        >
          {props.title}
        </TranslatedText>
      )}
    </CustomRowView>
  );
};

export default Checkbox;
