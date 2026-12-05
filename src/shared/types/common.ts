import { StyleProp, ViewStyle } from "react-native";

export type Nullable<T> = T | null | undefined; 
export type NullableString= string | null   | undefined; 
export type FunctionType= () => any;
export type FunctionWithParamsType= (...params: any[]) => any;
export type ViewStyleType=StyleProp<ViewStyle>