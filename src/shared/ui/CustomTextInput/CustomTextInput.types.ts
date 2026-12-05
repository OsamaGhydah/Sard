import { TextInputProps } from "react-native";

export interface CustomTextInputProps extends TextInputProps {
  isRTL?: boolean;
  children?: any;
  inputContainerStyle?: any;
}