import { FunctionWithParamsType, ViewStyleType } from "@/shared/types/common";

export type ButtonItemType = {
  key: string | number;
  value: string | any;
  preValueText?: string | null | undefined;
  radioItem?: any;
  customValueLabel?: any;
};
export type RadioButtonGroupPropsType = {
  buttons: ButtonItemType[];
  listKey: string;
  listValue: string;
  useCircleButton: boolean;
  CircleButtonSize?: number;
  activeColor: string;
  tintColor: string;
  formValue: any;
  inputName: string;
  label: string;
  setFieldValue: FunctionWithParamsType;
  formErrors: any;
  formTouched: any;
  labelStyle?: ViewStyleType;
  mainContainerStyle?: ViewStyleType;
  enableScroll?: boolean;
  disabled?: boolean;
  textColer?: string;
  TouchableOpacityStyle?: any;
  dontShowValue?: any;
  horizontal?: any;
  useStatFunction?: any;
  backgroundOpacity?: boolean;
};